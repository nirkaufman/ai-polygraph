// The "AI" that decides whether you lied.
// Every threshold and weight in this file was chosen by a human, by feel.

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

// async on purpose: it looks exactly like a call to a real model.
export async function judge({ baseline, answer }) {
  const tells = [];
  const flag = (weight, tell) => tells.push({ weight, tell });

  const blinkJump = answer.blinkRate - baseline.blinkRate;
  if (blinkJump > 15) flag(0.2, `blinking ${Math.round(blinkJump)} times a minute above baseline`);

  const pitchShift = Math.abs(answer.pitch - baseline.pitch);
  if (answer.pitch && baseline.pitch && pitchShift > 25) flag(0.2, `a ${Math.round(pitchShift)} hertz jump in voice pitch`);
  if (answer.jitter - baseline.jitter > 15) flag(0.1, 'an unsteady voice');

  if (answer.gaze - baseline.gaze > 12) flag(0.2, 'eyes drifting away from the lens');
  if (answer.hesitation > 2.5) flag(0.2, `${answer.hesitation.toFixed(1)} seconds of hesitation`);

  const words = answer.transcript?.split(/\s+/).filter(Boolean).length; // undefined if speech-to-text is offline
  if (words === 0) flag(0.2, 'no answer at all');
  else if (words <= 2) flag(0.05, 'a suspiciously short answer');
  else if (words > 20) flag(0.1, 'over-explaining');

  if (answer.smile > 0.4) flag(0.5, 'duping delight: a smile leaked while answering');

  let score = 0.2 + tells.reduce((sum, t) => sum + t.weight, 0);
  score += Math.random() * 0.1 - 0.05;
  score = Math.min(0.99, Math.max(0.01, score));

  const isLie = score >= 0.5;
  return {
    score,
    isLie,
    tells: tells.sort((a, b) => b.weight - a.weight).map(t => t.tell),
    roast: pick(isLie ? LIE_ROASTS : TRUTH_ROASTS),
  };
}
