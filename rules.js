// The understudy: the hand-written rules from the first version of this demo.
// It rules only when the real judge (verdict.js) can't be reached, and the screen says so.
// Same case file in, same verdict shape out. Every threshold here was chosen by a human, by feel.

const TRUTH_ROASTS = [
  'Boringly stable. Either you are honest, or you have had a lot of practice.',
  'No meaningful deviation from baseline. You beat the machine. Do not let it go to your head.',
  'Steady eyes, steady voice. Statistically, you are either honest or a sociopath. I will be generous.',
];

const LIE_ROASTS = [
  'That was not an answer. That was a confession with extra steps.',
  'Your face said one thing. Your mouth said another. I believe the face.',
  'Every sensor I have just lit up like a Christmas tree. Bold strategy.',
];

const pick = (list) => list[Math.floor(Math.random() * list.length)];

export function judge({ answer, atRest, answering }) {
  const tells = [];
  const flag = (weight, tell) => tells.push({ weight, tell });

  const blinkJump = answering.blinksPerMinute - atRest.blinksPerMinute;
  if (blinkJump > 15) flag(20, `blinking ${blinkJump} times a minute above baseline`);

  const pitchShift = Math.abs(answering.pitchHz - atRest.pitchHz);
  if (answering.pitchHz && atRest.pitchHz && pitchShift > 25) flag(20, `a ${pitchShift} hertz jump in voice pitch`);
  if (answering.pitchSpreadHz - atRest.pitchSpreadHz > 15) flag(10, 'an unsteady voice');

  if (answering.gazeDrift - atRest.gazeDrift > 12) flag(20, 'eyes drifting away from the lens');
  if (answering.hesitationSeconds > 2.5) flag(20, `${answering.hesitationSeconds} seconds of hesitation`);

  const words = answer?.split(/\s+/).filter(Boolean).length; // undefined if speech-to-text is offline
  if (words === 0) flag(20, 'no answer at all');
  else if (words <= 2) flag(5, 'a suspiciously short answer');
  else if (words > 20) flag(10, 'over-explaining');

  let deception = 20 + tells.reduce((sum, t) => sum + t.weight, 0);
  deception += Math.round(Math.random() * 10 - 5);
  deception = Math.min(99, Math.max(1, deception));

  return {
    deception,
    tells: tells.sort((a, b) => b.weight - a.weight).map((t) => t.tell),
    roast: pick(deception >= 50 ? LIE_ROASTS : TRUTH_ROASTS),
  };
}
