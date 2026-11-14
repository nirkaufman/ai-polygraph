import { VisionTracker } from './vision.js';
import { AudioTelemetry } from './audio.js';
import { judge as understudy } from './rules.js';
import { QUESTIONS, CALIBRATION_PROMPT } from './questions.js';

const CALIBRATION_MS = 6000;
const ECHO_GUARD_MS = 300;       // let the room's echo of the machine's voice die down
const JUDGE_TIMEOUT_MS = 8000;   // longer than this is dead air on a stage: the understudy rules instead
const SHOW_CASE_AFTER_MS = 250;  // a ruling that is this close isn't worth a flash of the case file
const MUSCLES_IN_CASE = 5;       // of the 52: the ones that changed most between rest and answer
const VOICE_NAMES = ['Daniel', 'Google UK English Male', 'Samantha'];

// A throwaway case for the start-up check (and the J key): it proves the key, the network and the model.
const SOUND_CHECK = {
  question: 'Is this a sound check?',
  answer: 'Yes. One, two. One, two.',
  atRest: { seconds: 6, blinksPerMinute: 20, gazeDrift: 9, pitchHz: 128, pitchSpreadHz: 11 },
  answering: { seconds: 3, blinksPerMinute: 20, gazeDrift: 10, pitchHz: 131, pitchSpreadHz: 12, hesitationSeconds: 0.6 },
};

const $ = (id) => document.getElementById(id);
const vision = new VisionTracker($('webcam'), $('mesh'));
const audio = new AudioTelemetry();
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

let judge = null;        // the real judge, imported from verdict.js by loadJudge()
let judgeName = 'THE JUDGE';
let phase = 'off';       // off → idle → busy → listening → answered → judged
let baseline = null;
let answerWindow = null; // the open recording: { start, stop(), result, caseFile, ruling }
let lastAnswer = null;
let lastVerdict = JSON.parse(sessionStorage.getItem('lastRuling')); // survives the reload in live edit 1
const score = { right: 0, total: 0 };
let qIndex = Number(location.hash.slice(1)) || 0; // survives a reload during the talk

// ── Screen ───────────────────────────────────────────────────────────

function setPhase(next, status) {
  phase = next;
  if (status) $('status').textContent = status;
  $('btn-calibrate').disabled = !['idle', 'answered', 'judged'].includes(phase);
  $('btn-ask').disabled = !baseline || !['idle', 'judged'].includes(phase);
  $('btn-verdict').disabled = !['listening', 'answered'].includes(phase);
}

function caption(label, text) {
  $('caption-label').textContent = label;
  $('caption-text').textContent = text;
}

function updateHud() {
  const v = vision.getSnapshot();
  const live = answerWindow ? readWindow(answerWindow) : lastAnswer;
  $('subject').textContent = v.simulated ? 'SIMULATED' : v.faceVisible ? 'LOCKED' : 'SEARCHING';
  $('m-blinks').textContent = `${Math.round(v.blinkRate)} /min`;
  $('m-gaze').textContent = `${Math.round(v.gaze)} %`;
  $('m-pitch').textContent = audio.pitch ? `${Math.round(audio.pitch)} Hz` : '—';
  $('m-hesitation').textContent = live ? `${live.hesitation.toFixed(1)} s` : '—';

  const shapes = vision.blendshapes;
  $('expressions-off').hidden = shapes.length > 0;
  const list = $('expression-list');
  if (list.children.length !== shapes.length) {
    list.innerHTML = shapes.map(s => `<li><span>${s.categoryName}</span><i></i></li>`).join('');
  }
  shapes.forEach((s, i) => (list.children[i].lastChild.style.transform = `scaleX(${s.score})`));
}

function drawEkg() {
  const canvas = $('ekg'), ctx = canvas.getContext('2d');
  const trace = new Array(canvas.width).fill(0);
  const frame = () => {
    trace.push(audio.pitch);
    trace.shift();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#00ffcc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    trace.forEach((hz, x) => ctx.lineTo(x, canvas.height * (1 - Math.min(1, hz / 350))));
    ctx.stroke();
    requestAnimationFrame(frame);
  };
  frame();
}

// ── Voice in, voice out (Web Speech API) ────────────────────────────

let voice = null;
const pickVoice = () => {
  const voices = speechSynthesis.getVoices();
  voice = VOICE_NAMES.map(name => voices.find(v => v.name === name)).find(Boolean)
       ?? voices.find(v => v.lang.startsWith('en')) ?? null;
};
speechSynthesis.addEventListener('voiceschanged', pickVoice);
pickVoice();

function speak(text) {
  return new Promise((resolve) => {
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.pitch = 0.8;
    utterance.onend = utterance.onerror = resolve;
    setTimeout(resolve, 2000 + text.length * 80); // Chrome occasionally never fires onend
    speechSynthesis.speak(utterance);
  });
}

// Live transcript until the speaker pauses. text() is null when speech-to-text is unavailable,
// so silence and "offline" aren't confused. Without a transcript there is no "end of speech"
// either, so the recording then runs until stop().
function listen() {
  let finish;
  const done = new Promise(resolve => (finish = resolve));
  if (!Recognition) return { done, stop: finish, text: () => null };

  let text = '';
  let failed = false;
  const recognition = new Recognition();
  recognition.lang = 'en-US';
  recognition.interimResults = true;
  recognition.onresult = (e) => {
    text = [...e.results].map(r => r[0].transcript).join(' ').trim();
    caption('SUBJECT', `“${text}”`);
  };
  recognition.onerror = (e) => {
    if (e.error === 'no-speech') return; // a real silence: the judge rules on that
    // Usually 'network': Chrome's recognizer is a cloud service.
    failed = true;
    caption(`SPEECH-TO-TEXT UNAVAILABLE (${e.error})`, 'Judging on biometrics alone.');
  };
  recognition.onend = () => { if (!failed) finish(); };
  recognition.start();
  return { done, stop: () => (failed ? finish() : recognition.stop()), text: () => (failed ? null : text) };
}

// ── Recording windows: one calibration, or one answer ───────────────

function openWindow() {
  vision.resetMetrics();
  audio.resetWindow();
  const stt = listen();
  const w = { start: performance.now(), stop: stt.stop, transcript: stt.text };
  w.result = stt.done.then(() => readWindow(w));
  return w;
}

function readWindow(w) {
  const { firstVoice, ...voiceStats } = audio.getSnapshot();
  const now = performance.now();
  return {
    ...vision.getSnapshot(),
    ...voiceStats,
    seconds: (now - w.start) / 1000,
    hesitation: ((firstVoice ?? now) - w.start) / 1000,
    transcript: w.transcript(),
  };
}

// ── The case file: everything the sensors measured, in one object ───

const round = (n, digits = 0) => Number(n.toFixed(digits));

// This is exactly what the judge receives: no image, no audio, no name.
function buildCaseFile(question, rest, answer) {
  const faceOn = Object.keys(answer.muscles).length > 0; // false until outputFaceBlendshapes is on
  const reading = (w) => ({
    seconds: round(w.seconds, 1),
    blinksPerMinute: round(w.blinkRate),
    gazeDrift: round(w.gaze),
    ...(faceOn && { smile: round(w.smile, 2) }),
    pitchHz: round(w.pitch) || null,
    pitchSpreadHz: round(w.jitter),
  });
  const moved = Object.keys(answer.muscles)
    .filter((name) => !/^(_neutral|eyeBlink|eyeLook)/.test(name)) // blinks and gaze are measured on their own
    .map((name) => [name, round(answer.muscles[name] - (rest.muscles[name] ?? 0), 2)])
    .filter(([, change]) => change !== 0)
    .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
    .slice(0, MUSCLES_IN_CASE);
  return {
    question,
    answer: answer.transcript, // null when speech-to-text is unavailable
    atRest: reading(rest),
    answering: { ...reading(answer), hesitationSeconds: round(answer.hesitation, 1) },
    ...(faceOn && { musclesVsRest: Object.fromEntries(moved) }),
  };
}

// ── The ruling ──────────────────────────────────────────────────────

const deadline = (ms) => new Promise((_, reject) => setTimeout(() => reject(new Error(`no ruling after ${ms / 1000} s`)), ms));

// The trust boundary: whoever ruled, check the reply before it reaches the screen and the speakers.
function checked({ deception, tells, roast }) {
  if (!Number.isFinite(deception) || !Array.isArray(tells) || typeof roast !== 'string') {
    throw new Error('malformed verdict');
  }
  const s = Math.min(100, Math.max(0, deception)) / 100;
  return { score: s, isLie: s >= 0.5, tells: tells.slice(0, 3).map(String), roast };
}

// The real judge rules. If it can't be reached in time, the understudy does, and the screen says so.
async function rule(caseFile) {
  const t0 = performance.now();
  const ruling = (by, online, reply) => ({
    caseFile, reply, by, online,
    seconds: (performance.now() - t0) / 1000,
    ...checked(reply),
    revealed: false,
  });
  try {
    return ruling(judgeName, true, await Promise.race([judge(caseFile), deadline(JUDGE_TIMEOUT_MS)]));
  } catch (err) {
    console.error('The judge could not rule, so the understudy did.', err);
    return ruling('LOCAL RULES', false, understudy(caseFile));
  }
}

// The badge says only ONLINE: the judge's name stays off the screen until the case file is opened (E).
function showJudge({ online, seconds }) {
  $('judge').textContent = online ? `ONLINE · ${seconds.toFixed(1)} s` : 'OFFLINE · LOCAL RULES';
  $('judge').parentElement.classList.toggle('offline', !online);
}

async function checkJudge() {
  $('judge').textContent = 'CHECKING…';
  showJudge(await rule(SOUND_CHECK));
}

// Import verdict.js: at start-up, and again on R (live edit 2).
async function loadJudge() {
  const loaded = await import(`./verdict.js?v=${Date.now()}`);
  if (typeof loaded.judge !== 'function') throw new Error('verdict.js exports no judge()');
  judge = loaded.judge;
  judgeName = (loaded.MODEL ?? 'THE JUDGE').toUpperCase();
}

// R: swap in the edited judge without touching camera, mic or baseline.
async function reloadJudge() {
  hideVerdict();
  hideCaseFile();
  try {
    await loadJudge();
    $('status').textContent = 'JUDGE UPDATED';
    caption('JUDGE UPDATED', 'The law has changed.');
  } catch (err) {
    caption('JUDGE ERROR: KEEPING THE OLD ONE', err.message);
  }
}

// ── The interrogation ───────────────────────────────────────────────

async function calibrate() {
  if ($('btn-calibrate').disabled) return;
  setPhase('busy', 'CALIBRATING');
  hideVerdict();
  hideCaseFile();
  Object.assign(score, { right: 0, total: 0 });
  $('scoreboard').hidden = true;

  caption('CALIBRATION', CALIBRATION_PROMPT);
  await speak(`Calibrating. ${CALIBRATION_PROMPT}`);
  answerWindow = openWindow();
  for (let s = CALIBRATION_MS / 1000; s > 0; s--) {
    $('status').textContent = `CALIBRATING ${s}`;
    await sleep(1000);
  }
  answerWindow.stop();
  baseline = await answerWindow.result;
  answerWindow = null;

  caption('BASELINE LOCKED', `${Math.round(baseline.blinkRate)} blinks/min · ${Math.round(baseline.pitch) || '—'} Hz · gaze ${Math.round(baseline.gaze)}%`);
  setPhase('idle', 'CALIBRATED');
}

async function ask() {
  if ($('btn-ask').disabled) return;
  setPhase('busy', 'QUESTIONING');
  hideVerdict();
  hideCaseFile();
  lastAnswer = null;

  const question = QUESTIONS[qIndex % QUESTIONS.length];
  history.replaceState(null, '', `#${++qIndex}`);
  caption('QUESTION', question);
  await speak(question);
  await sleep(ECHO_GUARD_MS);

  const w = answerWindow = openWindow();
  // The case goes to the judge the moment the answer is in, so it deliberates while the room votes.
  w.caseFile = w.result.then((answer) => buildCaseFile(question, baseline, answer));
  w.ruling = w.caseFile.then(rule);
  setPhase('listening', 'LISTENING');
  w.result.then(() => {
    if (phase === 'listening') setPhase('answered', 'ANSWER RECORDED');
  });
}

async function verdict() {
  if ($('btn-verdict').disabled) return;
  setPhase('busy', 'DELIBERATING');
  const w = answerWindow;
  answerWindow = null;
  w.stop();
  lastAnswer = await w.result;

  // Usually the judge has already ruled. If not, show what it is weighing until it does.
  const caseFile = await w.caseFile;
  const stillOut = setTimeout(() => showCaseFile({ caseFile }), SHOW_CASE_AFTER_MS);
  lastVerdict = await w.ruling;
  clearTimeout(stillOut);
  hideCaseFile();
  sessionStorage.setItem('lastRuling', JSON.stringify(lastVerdict));

  showJudge(lastVerdict);
  await showVerdict(lastVerdict);
  setPhase('judged', 'VERDICT ISSUED');

  const { score: s, isLie, tells, roast } = lastVerdict;
  const headline = isLie ? 'Deception detected' : 'Truth';
  const evidence = isLie && tells.length ? `I noticed ${tells[0]}.` : '';
  await speak(`${headline}. ${Math.round(s * 100)} percent. ${evidence} ${roast}`);
}

// The volunteer flips their card: T = it was the truth, L = it was a lie.
function reveal(wasLie) {
  if (phase !== 'judged' || lastVerdict.revealed) return;
  lastVerdict.revealed = true;
  const caught = lastVerdict.isLie === wasLie;
  score.total++;
  if (caught) score.right++;
  $('score').textContent = `${score.right} / ${score.total}`;
  $('scoreboard').hidden = false;
  $('verdict-result').textContent = caught ? 'MACHINE WINS' : 'HUMAN WINS';
  speak(caught ? 'As expected.' : 'That is not possible. Recalibrating my ego.');
}

function next() {
  if (!baseline) return calibrate();
  if (phase === 'listening' || phase === 'answered') return verdict();
  return ask();
}

// ── Verdict stamp ───────────────────────────────────────────────────

const listItem = (text) => Object.assign(document.createElement('li'), { textContent: text });

async function showVerdict({ score: s, isLie, tells, roast, online }) {
  const el = $('verdict');
  el.className = isLie ? 'lie' : 'truth';
  $('verdict-label').textContent = online ? 'DECEPTION INDEX' : 'DECEPTION INDEX · JUDGE OFFLINE, LOCAL RULES';
  $('verdict-word').textContent = isLie ? 'DECEPTION DETECTED' : 'TRUTH';
  $('verdict-tells').replaceChildren();
  $('verdict-roast').textContent = '';
  $('verdict-result').textContent = '';
  el.hidden = false;

  const target = Math.round(s * 100);
  const t0 = performance.now();
  await new Promise((resolve) => {
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / 1400);
      $('verdict-score').textContent = `${Math.round(target * (1 - (1 - p) ** 3))}%`;
      p < 1 ? requestAnimationFrame(tick) : resolve();
    };
    requestAnimationFrame(tick);
  });
  el.classList.add('stamped');
  // The tells and the roast are the model's own words: text nodes only, never markup.
  $('verdict-tells').replaceChildren(...tells.map(listItem));
  $('verdict-roast').textContent = `“${roast}”`;
}

function hideVerdict() {
  $('verdict').hidden = true;
}

// ── Case file panel: what the judge was sent, and what it sent back ─

// One line per top-level key, so a whole case fits on a projector.
const inline = (value) =>
  Array.isArray(value) ? `[${value.map(inline).join(', ')}]`
  : value && typeof value === 'object' ? `{ ${Object.entries(value).map(([k, v]) => `"${k}": ${inline(v)}`).join(', ')} }`
  : JSON.stringify(value);

const jsonRows = (object) => Object.entries(object).map(([key, value], i, all) => {
  const row = document.createElement('div');
  const name = Object.assign(document.createElement('b'), { textContent: `"${key}": ` });
  row.append(name, inline(value) + (i < all.length - 1 ? ',' : ''));
  return row;
});

function showCaseFile({ caseFile, reply, by, seconds }) {
  $('case-evidence').replaceChildren(...jsonRows(caseFile));
  $('case-ruling').replaceChildren(...jsonRows(reply ?? {}));
  $('case-judge').textContent = reply ? `RULING · ${by} · ${seconds.toFixed(1)} s` : '';
  $('casefile').classList.toggle('deliberating', !reply);
  $('casefile').hidden = false;
}

function hideCaseFile() {
  $('casefile').hidden = true;
}

// E: the last case, and how the judge ruled on it.
function toggleCaseFile() {
  if (!$('casefile').hidden) return hideCaseFile();
  if (!lastVerdict) return;
  hideVerdict();
  showCaseFile(lastVerdict);
}

// ── Boot + input ────────────────────────────────────────────────────

async function boot() {
  $('btn-boot').disabled = true;
  $('boot-error').textContent = '';
  try {
    $('btn-boot').textContent = 'CAMERA…';
    $('webcam').srcObject = await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720 } });
    await $('webcam').play();
    $('btn-boot').textContent = 'LOADING FACE MODEL…';
    await vision.init();
    vision.start();
    $('btn-boot').textContent = 'MICROPHONE…';
    await audio.init();
  } catch (err) {
    console.error(err);
    // A half-started boot (camera on, mic failed) can't be retried in place: reload instead.
    $('boot-error').textContent = `${err.message}. Camera + mic permission and http://localhost are required. Fix it, then reload.`;
    $('btn-boot').textContent = 'FAILED';
    return;
  }
  $('boot').hidden = true;
  setPhase('idle', 'ONLINE');
  setInterval(updateHud, 100);
  drawEkg();
  await judgeLoaded;
  checkJudge();
}

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// If verdict.js can't load (no network for the SDK, a syntax error), the understudy still rules.
const judgeLoaded = loadJudge().catch(console.error);

$('btn-boot').addEventListener('click', boot);
$('btn-calibrate').addEventListener('click', calibrate);
$('btn-ask').addEventListener('click', ask);
$('btn-verdict').addEventListener('click', verdict);

addEventListener('keydown', (e) => {
  if (phase === 'off' || e.metaKey || e.ctrlKey || e.altKey) return;
  e.preventDefault();
  const key = e.key.toLowerCase();
  if (e.shiftKey && key === 'f') {
    // Stage fallback when lighting or tracking fails. The HUD says SIMULATED while it's on.
    vision.simulateAnomaly = !vision.simulateAnomaly;
    return;
  }
  if (['arrowright', 'pagedown', ' '].includes(key)) next(); // a presenter clicker works too
  if (key === 'c') calibrate();
  if (key === 'q') ask();
  if (key === 'v') verdict();
  if (key === 't') reveal(false);
  if (key === 'l') reveal(true);
  if (key === 'r') reloadJudge();
  if (key === 'e') toggleCaseFile();
  if (key === 'j') checkJudge();
  if (key === 'escape') { hideVerdict(); hideCaseFile(); }
  if (QUESTIONS[key]) {
    // 0–9: choose the next question (re-ask one after a glitch, or jump ahead).
    qIndex = Number(key);
    history.replaceState(null, '', `#${qIndex}`);
    caption(`NEXT QUESTION (${qIndex})`, QUESTIONS[qIndex]);
  }
});
