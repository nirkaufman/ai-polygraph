import { VisionTracker } from './vision.js';
import { AudioTelemetry } from './audio.js';
import { judge as builtInJudge } from './verdict.js';

const QUESTIONS = [
  'Did you write this talk without any help from AI?',                                // 0: the speaker, cold open
  'Have you ever pushed to production on a Friday afternoon?',                         // 1–3: the volunteer
  'Have you ever shipped AI-generated code without reading it?',
  'Have you ever told your manager a task was almost done, before you had even started it?',
  'Are you enjoying this talk?',                                                       // 4: after live edit 2
];
const CALIBRATION_PROMPT = 'Look at the lens. Tell me your name, and where you are right now.';
const CALIBRATION_MS = 6000;
const ECHO_GUARD_MS = 300;                       // let the room's echo of the machine's voice die down
const VOICE_NAMES = ['Daniel', 'Google UK English Male', 'Samantha'];

const $ = (id) => document.getElementById(id);
const vision = new VisionTracker($('webcam'), $('mesh'));
const audio = new AudioTelemetry();
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

let judge = builtInJudge;
let phase = 'off';       // off → idle → busy → listening → answered → judged
let baseline = null;
let answerWindow = null; // the open recording: { start, stop(), result }
let lastAnswer = null;
let lastVerdict = null;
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

// Live transcript until the speaker pauses. Without SpeechRecognition, it runs until stop().
// text() is null when speech-to-text is unavailable, so silence and "offline" aren't confused.
function listen() {
  if (!Recognition) {
    let stop;
    const done = new Promise(resolve => (stop = resolve));
    return { done, stop, text: () => null };
  }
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
    if (e.error === 'no-speech') return; // a real silence: the brain judges that
    // Usually 'network': Chrome's recognizer is a cloud service, the one part of this demo that needs the internet.
    failed = true;
    caption(`SPEECH-TO-TEXT UNAVAILABLE (${e.error})`, 'Judging on biometrics alone.');
  };
  const done = new Promise(resolve => (recognition.onend = resolve));
  recognition.start();
  return { done, stop: () => recognition.stop(), text: () => (failed ? null : text) };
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
  return {
    ...vision.getSnapshot(),
    ...voiceStats,
    hesitation: ((firstVoice ?? performance.now()) - w.start) / 1000,
    transcript: w.transcript(),
  };
}

// ── The interrogation ───────────────────────────────────────────────

async function calibrate() {
  if ($('btn-calibrate').disabled) return;
  setPhase('busy', 'CALIBRATING');
  hideVerdict();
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
  lastAnswer = null;

  const question = QUESTIONS[qIndex % QUESTIONS.length];
  history.replaceState(null, '', `#${++qIndex}`);
  caption('QUESTION', question);
  await speak(question);
  await sleep(ECHO_GUARD_MS);

  answerWindow = openWindow();
  setPhase('listening', 'LISTENING');
  const w = answerWindow;
  w.result.then(() => {
    if (phase === 'listening') setPhase('answered', 'ANSWER RECORDED');
  });
}

async function verdict() {
  if ($('btn-verdict').disabled) return;
  setPhase('busy', 'ANALYZING');
  answerWindow.stop();
  lastAnswer = await answerWindow.result;
  answerWindow = null;

  lastVerdict = await judge({ baseline, answer: lastAnswer });
  lastVerdict.revealed = false;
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

async function showVerdict({ score: s, isLie, tells }) {
  const el = $('verdict');
  el.className = isLie ? 'lie' : 'truth';
  $('verdict-word').textContent = isLie ? 'DECEPTION DETECTED' : 'TRUTH';
  $('verdict-tells').innerHTML = '';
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
  $('verdict-tells').innerHTML = tells.slice(0, 3).map(t => `<li>${t}</li>`).join('');
}

function hideVerdict() {
  $('verdict').hidden = true;
}

// Re-import verdict.js without touching camera, mic or baseline (live edit 2).
async function reloadBrain() {
  try {
    ({ judge } = await import(`./verdict.js?v=${Date.now()}`));
    $('status').textContent = 'BRAIN UPDATED';
  } catch (err) {
    caption('BRAIN ERROR: KEEPING THE OLD ONE', err.message);
  }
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
}

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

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
  if (key === 'r') reloadBrain();
  if (key === 'escape') hideVerdict();
  if (QUESTIONS[key]) {
    // 0–4: choose the next question (re-ask one after a glitch, or jump ahead).
    qIndex = Number(key);
    history.replaceState(null, '', `#${qIndex}`);
    caption(`NEXT QUESTION (${qIndex})`, QUESTIONS[qIndex]);
  }
});
