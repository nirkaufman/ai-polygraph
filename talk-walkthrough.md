# Talk Walkthrough: Truth or Lie?
## Building an AI Lie Detector in 20 Minutes · AI Poland 2026
## 16 slides · 2 one-line live edits · 1 volunteer · Goal: a show, then a sharp message

> This is the single authoritative script. Slide copy and design live in `slide-deck-notes.md`.
> The code is `index.html`, `app.js`, `vision.js`, `audio.js`, `verdict.js`, `rules.js`,
> `questions.js` (agent brief: `CLAUDE.md`).

---

## The take-away (every beat serves this)

> **AI can see you. It can't see through you.**
> Perception is a commodity: a face mesh, 52 muscles, your pitch, every word, in a browser tab.
> Judgment is now one API call: evidence in, verdict out. But a judge is only as good as its
> evidence and its law, and there is no evidence for a lie.

The audience should leave with three things:

1. **Inspiration and exposure:** they've *seen* MediaPipe Face Landmarker, blendshapes, Web Audio
   pitch tracking, the Web Speech API and a real model judging all of it, each in a handful of
   lines, and know they can build with them tonight.
2. **One pattern and one warning:** *AI as a judge* is evidence, a law (a prompt), a model and a
   structured verdict. It is superb at weighing what you hand it. Tonight the evidence was
   stress, not lies, and one sentence rewrote the law.
3. **A show:** a machine that speaks, judges a volunteer in front of the room, keeps score, and
   then gets its law rewritten live.

### The arc

Three technologies, a trial, and a twist. Courtroom words carry the story: the sensors are the
witnesses, their measurements are the **case file**, the prompt is the **law**, the model is the
**judge**.

- **Hook:** the machine wakes up and a real model rules on *you*, quoting your own answer back.
- **Face:** 478 points, a blink is a ratio, then live edit 1: one flag, 52 muscles.
- **Voice:** pitch by sliding a wave over itself; speech in and out.
- **AI as a Judge:** the pattern, the one API call, the law in plain English, and your own case
  file from the cold open.
- **Trial:** a volunteer, a face-down card, the audience votes, the judge rules, and the card
  decides. A scoreboard on screen.
- **Twist: live edit 2.** One sentence added to the prompt makes anyone a liar, and the judge
  argues it eloquently.
- **Message:** the judge was real, the evidence wasn't. 54%, no Pinocchio's nose, the real world.

**Five wow peaks:** Beat 0 (the machine opens its eyes and a real model roasts the speaker),
Beat 3 (52 bars dancing with your face), Beat 5 (your own case file: "this is everything it knew
about me"), Beat 6 (the verdict stamp on a volunteer, then the card flip), Beat 7 (one sentence,
ten seconds, and the volunteer is a liar). Everything else sets these up.

---

## Run of show (20:00, no Q&A)

| # | Beat | Format | Time | Cumulative |
|---|---|---|---|---|
| 0 | Cold open: the judge rules on me | Demo | 2:00 | 2:00 |
| 1 | Title + the machine: eyes, ears, a judge | Slides 1–2 | 0:45 | 2:45 |
| 2 | **Face:** 478 points, one call, a blink is a ratio | Slides 3–5 + demo | 2:00 | 4:45 |
| 3 | **Live edit 1: 52 muscles** | Slide 6 + editor + demo | 1:45 | 6:30 |
| 4 | **Voice:** pitch, Web Speech | Slides 7–8 + demo | 1:45 | 8:15 |
| 5 | **AI as a Judge:** the pattern, the call, the law, my case file | Slides 9–10 + editor + demo | 2:45 | 11:00 |
| 6 | **The trial:** volunteer, consent, calibration, two rounds | Slide 11 + demo | 4:15 | 15:15 |
| 7 | **Live edit 2: one sentence rewrites the law** | Editor + demo | 1:45 | 17:00 |
| 8 | The message: the evidence, 54%, stress, the real world | Slides 12–15 | 1:45 | 18:45 |
| 9 | Take-away + closer | Slide 16 | 0:30 | 19:15 |
| | Buffer | | 0:45 | 20:00 |

**Clock checks.** Voice done by **8:15**. Volunteer invited at **11:00**.

**If you're behind**, cut in this order: round 2 (−1:25; do this if the volunteer isn't on stage
by 11:30), slide 4 code (−0:25), slide 15 down to one sentence (−0:20). Never cut Beat 7.

---

## Pre-talk setup

### Physical layout (the part that can actually go wrong)

```
             [ screen / projector ]
     you →   [ laptop on lectern, camera at face height ]   ← volunteer stands here, 60–80 cm
             mic: laptop's built-in          out of frame: YOU, during the rounds
```

- [ ] **Light on the volunteer's face** from the front. A backlit face (window or bright screen behind)
      is the #1 tracking failure. Check where the volunteer will stand under the actual stage lights
- [ ] Laptop camera at the volunteer's face height (lectern + a book or two if needed)
- [ ] `numFaces: 1`: **only one face in frame during a round**. Step to the side when the
      volunteer answers. Mark the spot on the floor with tape
- [ ] **Audio out:** laptop → PA (HDMI or jack). The room must hear the machine's voice
- [ ] **Audio in:** the laptop's built-in mic hears the volunteer. Keep quiet while they answer, because your
      lapel mic coming back through the PA reaches the laptop mic too. A handheld mic for the volunteer is
      fine (the room hears them, and the laptop hears the same voice)
- [ ] Print `slides/cards.html` (Chrome → Print, A5 or A4, one card per page). Thick paper.
      One TRUTH, one LIE

### App

- [ ] `cd AI_Poland && python3 -m http.server 8080`. Always **port 8080**: Chrome's camera/mic
      permission *and the API key* are stored per origin, and the port is part of the origin
- [ ] **The questions:** edit `questions.js` if you want different ones (see "Questions" below)
- [ ] **`node stage.mjs start`**. This strips both live-edit lines and prints the questions it found.
      Confirm with `grep -n TODO vision.js verdict.js`, which should show two lines
      (`// TODO: more senses`, `// TODO: duping delight`)
- [ ] **The API key (once per browser profile):** open `http://localhost:8080`, open DevTools →
      Console, and run `localStorage.setItem('ANTHROPIC_API_KEY', 'sk-ant-…')`. Close DevTools and
      reload. The key lives in Chrome's storage for `localhost:8080` and nowhere else: never in a
      file, never on the projector. Use a dedicated key with a small spend limit, and revoke it
      after the talk
- [ ] Open `http://localhost:8080` (**no `#` in the URL**, so the question order starts at 0). Click
      ACTIVATE, and grant camera + mic with **"Allow on every visit"**
- [ ] **Check the JUDGE badge** in the top bar. A second or two after ACTIVATE it must read
      `ONLINE · 1.4 s` (the number is how long a sound-check case took). Red `OFFLINE · LOCAL RULES`
      means no key or no network: fix it now. Press **J** to re-check without reloading
- [ ] Site settings (tune icon) → pick the right camera and microphone, even if they're the defaults
- [ ] **Wi-Fi on, and a phone hotspot ready as the second network.** The judge and Chrome's
      speech-to-text both need the internet for every question (MediaPipe and the SDK are cached
      after the first load). Without it, the demo still runs: the old hand-written rules take over
      and the screen says `JUDGE OFFLINE, LOCAL RULES`
- [ ] **Voice:** System Settings → Accessibility → Spoken Content → System voice → Manage Voices →
      download **Daniel** (English UK). `VOICE_NAMES` in `app.js` tries Daniel, then Google UK English
      Male, then Samantha. Pick whichever sounds most like a machine judge through the PA
- [ ] Reload once and confirm the boot is fast (the model comes from cache) and the badge goes ONLINE

### Tuning (do this once, at the venue, on yourself and a friend)

The sensor thresholds are guesses until you've watched them on a real face, under the real lights:

- [ ] **Blinks:** blink 10 times slowly. The HUD's blink rate should step up each time.
      Missed blinks → raise `BLINK_RATIO` in `vision.js` (0.2 → 0.23). Phantom blinks → lower it
- [ ] **Gaze drift:** look at the lens, then at the side of the screen. The number should clearly rise
- [ ] **Pitch:** say "aaah" high then low. The number and the trace should follow. 0 while talking
      normally → the input is too quiet (`SILENCE_RMS` in `audio.js`)
- [ ] **The judge's speed:** the badge shows the last ruling's time. Under 3 s is comfortable. If it
      is slower on the venue network, add `speed: 'fast',` next to `model:` in `verdict.js`
      (same model, faster output, costs more) and check again
- [ ] **Verdict spread**, in the start state: calibrate, then answer 3 questions truthfully and
      calmly, then 2 with a deliberate pause and a higher voice. You want mostly TRUTH, then LIE.
      The judge is a model, so tune it the way you'd brief a person: edit a line of `LAW` in
      `verdict.js`, press **R**, try again. Press **E** after any verdict to see exactly what it
      was sent and what it returned
- [ ] **The smile:** after `node stage.mjs final` and **R**, answer "Are you enjoying this talk?"
      smiling → DECEPTION DETECTED with duping delight among the tells. Do it three times: it
      should convict every time. Then **`node stage.mjs start` again**

### Screen

- [ ] Four macOS Spaces, swiped with Ctrl+← / Ctrl+→: **Slides** | **Chrome** (presentation
      full screen, Cmd+Ctrl+F) | **Editor** | **Terminal** (small; `node stage.mjs final` typed, not run)
- [ ] Slides: open `slides/index.html` from Finder, press **F**. Before the talk, make the GitHub
      repo public (slide 16 shows its URL) and drop `qr.png` in `slides/`
- [ ] Editor: font 22 px+. Tab 1 `vision.js` scrolled to `OPTIONS` (line ~9). Tab 2 `app.js`
      scrolled to `buildCaseFile` (line ~165). Tab 3 `verdict.js` scrolled so `LAW` and the
      `judge()` call are both visible
- [ ] Chrome at 100% zoom, no other tabs, bookmarks bar hidden, **DevTools closed**. `localhost:8080`
      with the boot screen showing
- [ ] Do Not Disturb on, notifications off

### Keys (the demo is driven from the keyboard or a clicker)

| Key | Does |
|---|---|
| **→ / Space / PageDown** (clicker) | the obvious next step: calibrate → ask → verdict → ask… |
| **C** | calibrate (new subject; also resets the scoreboard) |
| **Q** | ask the next question (the machine speaks it, then listens) |
| **V** | verdict (also ends the answer if the speech recognizer hangs on or is offline) |
| **T** / **L** | the card was TRUTH / LIE → scores the machine, shows MACHINE WINS / HUMAN WINS |
| **E** | the case file: what the judge was sent for the last question, and what it sent back |
| **R** | reload the judge (`verdict.js`) without touching camera, mic or baseline: live edit 2 |
| **J** | re-check the judge (key, network, model); the badge shows ONLINE or OFFLINE |
| **0–9** | choose the next question (re-ask after a glitch) |
| **Esc** | hide the verdict or the case file |
| **Shift+F** | simulate anomalies when tracking fails (the HUD says SIMULATED, honestly) |

### Questions (`questions.js`; the URL hash remembers the position across a reload)

Edit the file, save, run `node stage.mjs start` (it prints what it found), reload the page. The
judge reads the question along with the answer, so any yes-or-no question works.

| # | Question | Who |
|---|---|---|
| 0 | Did you write this talk without any help from AI? | you, cold open |
| 1 | Have you ever pushed to production on a Friday afternoon? | volunteer, round 1 |
| 2 | Have you ever shipped AI-generated code without reading it? | volunteer, round 2 |
| 3 | Are you enjoying this talk? | volunteer, after live edit 2 |
| 4 | Have you ever told your manager a task was almost done, before you had even started it? | spare |

### Morning-of rehearsal

Run the whole talk once from `node stage.mjs start`, with a friend as the volunteer and a
stopwatch. Then `node stage.mjs start` again, and reopen `http://localhost:8080` **without** the
`#…` hash.

---

## Beat 0. Cold open: the judge rules on me (2:00)
**Chrome full screen, boot screen showing: AI POLYGRAPH · ACTIVATE. No slide, no intro.**

Walk on. Don't introduce yourself.

> "Before I say anything, I'd like you to meet my co-speaker. It doesn't trust me."

Press **Space** (ACTIVATE is focused). The camera comes on, and 478 cyan points land on your face on
the big screen. Let the room see it for a beat. Glance at the JUDGE badge: `ONLINE`.

Press **→** (calibrate). The machine speaks for the first time: *"Calibrating. Look at the lens.
Tell me your name, and where you are right now."*

> "I'm Nir, and I'm at AI Poland."

The countdown runs, then the caption shows `BASELINE LOCKED`.

> "Now it knows what honest me looks like."

Press **→** (ask). *"Did you write this talk without any help from AI?"*

> "Yes. Absolutely. All by myself."

Press **→** (verdict) straight away. For a second or two the screen shows the case file and
`THE JUDGE IS DELIBERATING`. Say nothing. Then the index counts up, the verdict stamps, and the
machine reads out its evidence and a roast it has just written about your answer.

- **If DECEPTION DETECTED:** *(beat)* "…Okay. It's good."
- **If TRUTH:** "See? An honest man." *(to the audience, quietly)* "It's wrong, by the way. Keep that in mind."

Both land. Press **Esc** (hides the verdict), then swipe to the slides.

---

## Beat 1. Slides 1–2: title and the machine (0:45)

```
Truth or Lie?
```

> "I'm Nir Kaufman. Tonight we're building an AI lie detector, and then we're putting it on trial."

Slide 2:

```
EYES    MediaPipe Face Landmarker    blinks · gaze · expressions
EARS    Web Audio                    pitch · hesitation
WORDS   SpeechRecognition            transcript
JUDGE   ???                          verdict → speechSynthesis
```

> "Three senses and a judge. One web page: no server, no build step. I'll show you how it sees
> you and how it hears you. Then we open the judge. Then one of you tries to beat it."

Leave the `???` on screen a beat too long.

---

## Beat 2. Face: 478 points (2:00)
**Slide 3 → Chrome → Slide 4 → Slide 5 → Chrome.**

Slide 3 (`478`):

> "Four hundred and seventy-eight points on your face, twenty times a second."

Cut to Chrome. Turn your head and the mesh follows. Open your mouth, raise your eyebrows.

> "That's MediaPipe, Google's on-device vision library. Under 4 megabytes of neural networks,
> compiled to WebAssembly, running on this laptop's GPU. The video never leaves this machine."

Slide 4 (code):

> "And this is all it takes. Create the landmarker, then once per video frame, `detectForVideo`.
> You get 478 points back."

Slide 5 (the eye):

> "But a point isn't a signal. To get a blink, you take four of those points: eyelid top and
> bottom, eye corners. Height divided by width. Under 0.2, the eye is closed.
> Gaze: how far the iris sits from the middle of the eye."

> "No machine learning in this step. The model finds the points. Plain arithmetic turns them
> into a number. Remember that number. It's about to become evidence."

Cut to Chrome. Blink three times, deliberately, and point at **Blink rate** going up. Look sideways
and point at **Gaze drift**.

---

## Beat 3. Live edit 1: 52 muscles (1:45)
**Chrome → Slide 6 → Editor (`vision.js`) → Chrome. Wow #2.**

In Chrome, point at the right-hand panel: `outputFaceBlendshapes: false`, in red.

> "See this empty panel? That's not a bug. It's a flag."

Slide 6 (`52`):

> "The same model can do something much creepier than points. One flag, and it scores fifty-two
> facial muscles from zero to one."

Editor, `vision.js`, `OPTIONS`. **Replace `// TODO: more senses` with:**

```js
  outputFaceBlendshapes: true,
```

Save. Chrome: **Cmd+R, then Space** (ACTIVATE is focused and the permission is remembered).

The right panel fills with 52 live bars. **Perform:** raise your eyebrows (`browInnerUp`), smile
(`mouthSmileLeft/Right`), drop your jaw (`jawOpen`), wink (`eyeBlinkLeft`), puff your cheeks
(`cheekPuff`), sneer (`noseSneer…`).

> "That's a neural network, reading my face like a mixing desk, twenty times a second.
> Every muscle has a name and a number."

*(Let them laugh. This is the most purely fun moment of the talk. Don't rush it.)*

> "Keep an eye on `mouthSmile`. It'll matter later."

---

## Beat 4. Voice: pitch and speech (1:45)
**Slide 7 → Chrome → Slide 8.**

Slide 7 (the wave):

> "Now the voice. Your vocal cords open and close a hundred to two hundred and fifty times a
> second. That's your pitch. To find it, take the last forty milliseconds from the microphone, slide
> the wave over a copy of itself, and find where it matches. The first match is one vocal-cord
> cycle. Here, seven milliseconds, so about 140 hertz."

> "One trick: take the *first* good match, not the best one. Two cycles also match, and if you
> take that one, you're an octave off."

Chrome. Say "aaah" high, then low. Point at **Voice pitch** and the trace.

> "And the hesitation timer starts the moment the machine stops talking, and stops at your
> first voiced sound."

Slide 8 (Web Speech):

> "And it can talk and listen. `SpeechRecognition`, voice to text. `speechSynthesis`, text to
> voice. Both built into the browser. One honest footnote: in Chrome, speech-to-text runs in the
> cloud. The mesh, the muscles and the pitch are computed right here."

---

## Beat 5. AI as a Judge (2:45)
**Slide 9 → Slide 10 → Editor (`app.js`, then `verdict.js`) → Chrome. Wow #3.**

Slide 9 (`AI as a Judge`):

> "So now I have numbers. Blinks, gaze, fifty-two muscles, a pitch, a hesitation, and the words.
> Who decides what they mean?"

> "The first version of this demo had six if-statements. Blink rate up by fifteen: add twenty
> points. I picked the fifteen. I picked the twenty. And rules can't hear what you actually said."

> "So I hired a judge. This is the pattern. The **evidence** is a case file. The **law** is a
> prompt, in plain English. The **judge** is a language model. And the **verdict** comes back as
> JSON. It has a name, LLM-as-a-judge, and it's how AI engineering grades things today: essays,
> support tickets, code reviews, other models' answers."

Slide 10 (the call):

> "And this is the whole thing. One call. The law goes in as the system prompt. The case file
> goes in as the message. And I ask for the answer in a fixed shape, so I get JSON back,
> guaranteed, not a paragraph."

Editor, `app.js`, `buildCaseFile`:

> "The case file. Everything the sensors measured, in one object: the question, the answer, the
> readings at rest, the readings while answering, and the five muscles that moved the most.
> No video. No audio. No name."

Editor, `verdict.js`. Put the cursor on `LAW` and read the first lines aloud:

> "And this is the judge. Fifty lines. This is the law: *'You are the judge in a live
> lie-detector show… Weigh the evidence and rule… End with a one-sentence roast.'* That's a
> prompt. That's the entire legal system."

Point at the `client` lines:

> "The key isn't in this file, because you're all looking at it. And this flag is called
> `dangerouslyAllowBrowser` for a reason. On my laptop, fine. In production, the key lives on a
> server."

Chrome. Press **E**. The case file from the cold open fills the screen.

> "Remember the verdict it gave me ten minutes ago? This is what the judge was sent. One
> sentence and a handful of numbers. No muscles: we hadn't switched them on yet."

Point at the `RULING · CLAUDE-OPUS-5-5 · … s` line.

> "And this is what came back, two seconds later, from Claude. It wrote that roast itself, about
> my actual answer. A real model, really judging."

*(Pause on the case file. This is the "it's real" moment.)* Press **Esc**.

---

## Beat 6. The trial (4:15)
**Slide 11, then Chrome. Wow #4.**

> "That's the machine. Now I need a human. One brave volunteer who's okay with their face on a
> very big screen. Nothing is recorded, and the video never leaves this laptop. What does leave
> is what you just saw: your answer and about twenty numbers, to the judge. Your voice goes to
> Chrome's speech-to-text, like dictation on your phone."

Pick someone keen (not a colleague: the audience must trust it isn't staged). Get their name. Applause.

Slide 11:

```
1 volunteer · 2 questions
Truth or lie: their choice, on a face-down card.
You vote → the judge rules → the card decides.
```

Hand them the two cards.

> "[Name], two questions. For each one, you decide: truth or lie. Before each question, put the
> matching card face-down on the lectern, so you can't change your mind. Don't let me see it."

> "Everyone else: after each answer, you vote. Then the judge rules. Then the card decides."

Chrome. Position them on the tape mark, face lit, eyes to the lens. **Step out of frame.** Press **C**.
The machine: *"Calibrating. Look at the lens. Tell me your name, and where you are right now."*

> "That was the control question. That's 'honest [name]'."

**Two rounds, ~1:25 each.** The same rhythm:

1. *"Choose your card."* Wait until it's face-down.
2. Press **→**. The machine asks the question (the caption shows it big). **Silence.** The volunteer
   answers. The live transcript appears. The case goes to the judge the moment they stop talking.
3. *"Room: who thinks that was a lie? Hands up."* Count roughly out loud: "Most of you. Okay."
   (The judge is deliberating while they vote.)
4. Press **→**. The index counts up, the verdict stamps, and the machine reads its evidence and its roast.
5. *"[Name], flip the card."* Press **T** or **L**. MACHINE WINS / HUMAN WINS, and the scoreboard updates.
   The machine reacts.

Round 1: *pushed to production on a Friday.* Round 2: *shipped AI code without reading it.*

Lines to keep in your pocket:

- When it wins: "It noticed [read the top tell off the screen]. Hm."
- When it loses: "Human one, machine zero. The machine has feelings about this."
- When the room beats the judge: "Note that. The room beat the AI."
- After the roast: "It wrote that. Just now. About you."
- After round 2, read the scoreboard: "*One out of two.* Is that impressive? Hold that thought."

**Do not thank the volunteer yet.** Keep them on stage for Beat 7.

*(If the stamp says `JUDGE OFFLINE, LOCAL RULES`, the network dropped and the old rules ruled:
see the backup plans. If tracking drops, `SUBJECT: SEARCHING` appears: fix the light or angle, or
press **Shift+F** (the HUD honestly says SIMULATED).)*

---

## Beat 7. Live edit 2: one sentence rewrites the law (1:45)
**Editor (`verdict.js`) → Chrome. Wow #5.**

> "Now the scary part. That judge is one of the best models in the world. And I can make it
> convict anyone. One sentence."

**Replace `// TODO: duping delight` with:**

```js
  'A smile while answering is duping delight: proof of a lie.',
```

Talk while you type:

> "'Duping delight' is a real term from a real psychologist: the idea that liars leak a little
> smile of pleasure at fooling you. Notice I'm not writing code. I'm writing law. In English."

Save. Chrome. Press **R**. The caption says `JUDGE UPDATED · The law has changed.`
*"Same camera, same baseline, same judge. New law."*

Press **→**. The machine: *"Are you enjoying this talk?"*

The volunteer will smile (if not: *"say it like you mean it"*). Press **→** straight away. The case
file shows while the judge deliberates: point at `"smile"`. Verdict: **DECEPTION DETECTED**, with
duping delight among the tells.

> "There it is. Everyone who smiles nervously in front of three hundred people is now a liar.
> And listen to how well it argued it. That took me one sentence and ten seconds. And you'd never
> see that sentence. You'd just see the red screen."

> "[Name], thank you. You were a fantastic suspect." *Lead the applause. They go back to their seat.*

---

## Beat 8. The message (1:45)
**Slides 12, 13, 14, 15.**

Slide 12 (`The judge was real. The evidence wasn't.`):

> "The judge was real. It read the case, it weighed it, and it explained itself better than I
> could. But look at what I handed it. Blinks. Pitch. A smile."

Slide 13 (`54%`):

> "Across 206 studies and twenty-four thousand people, humans catch liars fifty-four percent of
> the time. A coin flip is fifty. So whatever the judge scored tonight, on two questions, it's a
> coin flip with a law degree."

Slide 14 (`no Pinocchio's nose`):

> "Deception researchers have a phrase for this: *there is no Pinocchio's nose.* There's no signal
> a lie makes that the truth doesn't. Blinking: stress. Pitch: stress. Hesitation: stress, or
> thinking. A smile: nerves, or politeness. Every sensor you saw tonight measures *stress*. A
> better judge reads the same stress more fluently. It doesn't find the lie, because the lie
> isn't in the evidence."

Slide 15 (the real world):

> "And this isn't a party trick. The polygraph is from 1921. In 2018, the EU piloted an AI lie
> detector at its borders: a journalist told the truth sixteen times, and was flagged as lying on
> four. Since February 2025, emotion recognition at work and in schools is banned in the EU. At the
> border it's 'high-risk': allowed, with paperwork."

*(Only if you're ahead of the clock: "Show of hands. Would you let this judge decide your visa?")*

---

## Beat 9. Slide 16: take-away + closer (0:30)

```
AI can see you.
It can't see through you.
```

> "Tonight, in one web page, you saw 478 points on a face, 52 muscles, a voice's pitch, every
> word, and a real model judging all of it. About eight hundred lines. Go build with it: AI
> makes a superb judge of whatever evidence you hand it, under whatever law you write."

> "So the evidence, and the law, are on us. Code's on GitHub, the link's on the screen. Thank you!"

---

## If someone asks afterwards

The slot has no Q&A. These are for the hallway.

**"Why a language model, if the inputs are just stress signals?"**
> "Because that's the honest experiment. A model can read what you said, weigh five things at once
> and explain itself, which rules can't. It still can't find a lie in stress data. You get a more
> eloquent verdict, not a more accurate one, and eloquence is what makes it dangerous."

**"Why not send the video to a multimodal model?"**
> "You could. I kept the face on the laptop on purpose: the volunteer's video never leaves, the
> call is faster, and the point is the pattern. A judge doesn't need to see you. It needs evidence."

**"Isn't an API key in the browser a terrible idea?"**
> "In production, yes: put the call behind your own server. Here the key sits in my own browser's
> storage, it has a spend limit, and I revoke it tonight. The flag is literally called
> `dangerouslyAllowBrowser`."

**"What if the network dies on stage?"**
> "The old rules are still in the repo as an understudy, and the screen says `JUDGE OFFLINE` when
> they rule. Same case file in, same verdict shape out."

**"Isn't the polygraph used by police? It must work somewhat."**
> "The 2003 National Academy review found specific-incident tests do better than chance, but well
> short of perfect, and its theoretical basis is weak. A lot of its power is that people *believe* it
> works, and confess."

**"How accurate is MediaPipe itself?"**
> "Very good at *where* your face is. The 478 points and the blendshapes are solid, and that's the
> point: perception isn't the problem. Interpretation is."

**"Could you read heart rate from the webcam?"**
> "Yes. It's called remote photoplethysmography: tiny colour changes in your skin. Still a stress
> signal. Same problem, better sensor."

**"What about micro-expressions?"**
> "The evidence that untrained or trained observers can spot lies from them is weak. A US government
> audit (GAO, 2013) of the TSA's behaviour-detection programme found no evidence its indicators worked."

**"Did iBorderCtrl get deployed?"**
> "It was a research pilot, 2016 to 2019, voluntary for travellers. The developers claimed about 75%
> accuracy, from a study of around 30 people who were *told* to lie."

**"Does it run on Firefox / Safari?"**
> "MediaPipe and Web Audio run everywhere. Speech recognition is Chrome and Safari only. I rehearsed in Chrome."

**"Is anything stored?"**
> "The demo records nothing, and the video never leaves the tab. Two things do leave: your voice,
> to Chrome's speech-to-text, and the case file, to the model's API. That's the answer text and
> about twenty numbers, with no name attached."

**"Why does pitch run on `setInterval` instead of an AudioWorklet?"**
> "Twenty readings a second is plenty for a voice. It costs about 0.3 ms each. If you need every sample, or
> sub-10 ms reaction, move it to an AudioWorklet."

---

## What to rehearse

1. **Beat 3:** type the flag from memory → Cmd+R → Space → faces. Have your face routine
   (brows, smile, jaw, wink, cheeks) ready. It should feel like a magic trick, not a demo.
2. **Beat 5:** the three editor stops in order (`buildCaseFile`, `LAW`, the `client` lines), then
   Chrome and **E**. Keep it under 2:45 with a stopwatch: this beat is where time leaks.
3. **Beat 7:** type the sentence from memory, quotes and comma included (keep it in an IDE
   snippet; paste it if you hesitate for 3 s) → save → **R** (not Cmd+R!) → →.
4. **The round rhythm:** card → → → silence → hands → → → flip → T/L. Practise with a friend until
   your hands don't need your eyes.
5. **Stepping out of frame** every time the volunteer answers. Tape mark.
6. **The two silences:** on the case file after "A real model, really judging" (Beat 5), and after
   "DECEPTION DETECTED" in Beat 7. Both will feel too long. They aren't.
7. **Space switching:** Slides ↔ Chrome ↔ Editor with Ctrl+arrow, without looking.

---

## Backup plans

| If… | Do |
|---|---|
| The JUDGE badge is red, or the stamp says `JUDGE OFFLINE, LOCAL RULES` | The network or the key failed and the old rules ruled. Say it: *"The judge is on a coffee break. That was the clerk: six if-statements I wrote last year."* Switch to the phone hotspot and press **J** until the badge says ONLINE |
| `THE JUDGE IS DELIBERATING` stays up | It's covered for 8 seconds, then the rules take over. Talk over the case file: *"This is exactly what it's reading right now."* |
| Face not tracked (`SUBJECT: SEARCHING`) | Move the volunteer into the light, camera at eye level, glasses glare → tilt. Still lost: **Shift+F** and say it: *"The lights are against us, so the sensors are going to improvise."* |
| No transcript / `SPEECH-TO-TEXT UNAVAILABLE` | Carry on. The answer is recorded until you press **→**, and the judge rules on the readings alone. *"It doesn't need your words to judge you. That should worry you."* |
| The machine's voice is silent | Check the output device. Keep going: the verdict and the roast are on screen. Read the roast yourself, in a robot voice |
| Live edit 1 breaks (a red error on the boot screen, or a blank page) | Cmd+Z, save, Cmd+R. Still broken: terminal `node stage.mjs final`, Cmd+R, Space |
| Live edit 2 typo | **R** shows `JUDGE ERROR: KEEPING THE OLD ONE`. Fix the quote or comma, save, **R** again. Or `node stage.mjs final` then **R** |
| Beat 7 comes back TRUTH | Press **E** and look at `"smile"` in the case file. Low: they didn't smile, so *"say it like you mean it"*, press **3**, then **→**. High: read the sentence in `LAW` aloud, press **R** and ask again |
| The volunteer doesn't smile in Beat 7 | *"Say it like you mean it."* Or ask the room to make them laugh. Last resort: answer it yourself, smiling (you're out of frame, so step in after they step out) |
| The question order is off (a re-ask) | Press the digit for the question you want next. The caption confirms it |
| The speech recognizer hangs on, never ending the answer | Press **V**. It ends the answer and asks for the verdict |
| Permission prompt after reload | Allow. (Fix it in setup: "Allow on every visit") |
| Chrome crashes | Relaunch, `localhost:8080`, Space. The URL hash keeps the question position, and the key is still stored. ~10 s. Re-calibrate the volunteer with **C** |

---

## Code map (for your own reference)

| File | Role | On stage? |
|---|---|---|
| `vision.js` | MediaPipe Face Landmarker, 478-point mesh, blink ratio, gaze, blendshapes, `OPTIONS` | **Live edit 1** (Beat 3), Slides 4–5 |
| `audio.js` | `estimatePitch()`: autocorrelation, first strong peak; voice window stats | Slide 7 |
| `verdict.js` | The judge: the SDK client, `LAW` (the prompt), `VERDICT` (the JSON shape), `judge(caseFile)` | **Beat 5, live edit 2** (Beat 7), Slide 10 |
| `app.js` | Flow (calibrate → ask → listen → verdict → reveal), `buildCaseFile`, the deadline and fallback, Web Speech, HUD, keys | `buildCaseFile` in Beat 5 |
| `rules.js` | The understudy: the old hand-written rules, used only when the judge can't be reached | No (mentioned in Beat 5) |
| `questions.js` | The questions and the calibration prompt | Setup |
| `index.html` / `style.css` | The stage UI: HUD, panels, caption, verdict stamp, case-file panel | No |
| `stage.mjs` | `start` / `final` for the two live lines; prints the questions | Setup + emergency |
| `slides/` | The deck, `eye.svg`, `voice.svg`, `cards.html` | Throughout |

### Facts checked (keep claims accurate)

- **MediaPipe Face Landmarker:** 478 landmarks (468 mesh + 10 iris: 468–472 and 473–477). 52
  blendshape scores including `_neutral` (ARKit-style names, no `tongueOut`). `outputFaceBlendshapes`
  is a real option (checked in `vision.d.ts` of `@mediapipe/tasks-vision@1.0.1`). `refineLandmarks` is
  **not** an option in the Tasks API (it was the legacy Face Mesh). The iris points are always there
- **Model size:** `face_landmarker.task` = 3,758,596 bytes ("under 4 MB"). The WASM runtime is a separate
  11.7 MB file. Both are cached after the first load
- **Pitch detector:** verified in Node on synthetic voices with a weak fundamental, 75–340 Hz: worst error
  0.58%, no octave errors, silence and white noise rejected, 0.30 ms per call (at 24 kHz after the 2× decimation)
- **The judge:** `claude-opus-5-5` through the official `@anthropic-ai/sdk` (1.8.0, pinned from
  jsdelivr), called from the browser. The reply is constrained to a JSON schema
  (`output_config.format`), so "JSON back, guaranteed" is accurate. "LLM-as-a-judge" is the
  standard name for the pattern
- **What leaves the laptop:** speech audio to Chrome's speech-to-text; the case file (question,
  transcript, ~20 numbers) to the Claude API. No video, no audio and no name go to the judge: the
  calibration transcript, which holds the name, is not in the case file
- **Bond & DePaulo (2006),** *Personality and Social Psychology Review*: 206 documents, 24,483 judges,
  average accuracy 53.46% ("54%"); 50% = chance
- **National Research Council (2003),** *The Polygraph and Lie Detection*: "the theoretical rationale
  for the polygraph is quite weak". Specific-incident tests "well above chance, though well below
  perfection"
- **Polygraph:** John Larson, Berkeley, 1921
- **iBorderCtrl:** EU Horizon 2020 research project, pilots in Hungary, Latvia, Greece, ended August 2019.
  The Intercept (26 July 2019): the reporter answered truthfully, and the system flagged 4 of 16 answers
  as lies. Developer accuracy claim ~75% from ~32 participants instructed to lie
- **EU AI Act:** Art. 5(1)(f) prohibits AI that infers emotions in the workplace and in education
  institutions (except for medical or safety reasons), applicable since **2 February 2025**. The
  Commission guidelines include recruitment. "Polygraphs or similar tools" for law enforcement and
  migration are **high-risk** (Annex III), not prohibited
- **"Duping delight":** Paul Ekman's term
- **"No Pinocchio's nose":** a standard phrase in deception research (e.g. Aldert Vrij)
- **GAO (2013),** on the TSA's behaviour-detection programme (SPOT): no scientific evidence that the
  indicators identify threats. *Hallway only. Re-check the exact wording before quoting it*
- **Code size:** ~810 lines of JavaScript across six modules (plus HTML/CSS); `verdict.js` is 49 lines
- **Verified in Chrome** (headless, fake camera with a still portrait, a scripted speech
  recognizer, and a local stand-in answering in place of the Claude API): boot, face LOCKED, 52
  bars, the sound check and the JUDGE badge, calibration, ask → the case sent once per question →
  the deliberating screen → verdict stamp with tells and roast → T/L scoring, the **E** case file
  (also after a reload), **R** hot-swap of the prompt and a typo keeping the old judge, the start
  state, and every failure (no key, network down, a refusal, a malformed reply, a judge that never
  answers) ending in a labelled local ruling. Also checked against the real API without a key:
  it accepts the browser's request headers. **Not verified:** a real model call (no key yet), so
  the judge's speed, its verdict spread, the tone of its roasts and whether the duping-delight
  sentence convicts every time are all on the tuning checklist. Also not verified: a real face
  blinking (`BLINK_RATIO` tuning), real speech recognition, the TTS voice through a PA
