// The questions the machine asks. Edit this file before the show, then reload the page.
// The judge reads the question along with the answer, so any yes-or-no question works:
// nothing else needs to change. Check your edit with:  node stage.mjs start
//
// On stage they are asked top to bottom. Digit keys 0–9 jump to a line.

export const CALIBRATION_PROMPT = 'Look at the lens. Tell me your name, and where you are right now.';

export const QUESTIONS = [
  'Did you write this talk without any help from AI?',            // 0  cold open: the speaker
  'Have you ever pushed to production on a Friday afternoon?',     // 1  volunteer, round 1
  'Have you ever shipped AI-generated code without reading it?',   // 2  volunteer, round 2
  'Are you enjoying this talk?',                                   // 3  the twist, after live edit 2
  'Have you ever told your manager a task was almost done, before you had even started it?', // 4  spare
];
