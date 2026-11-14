// The judge. A real model weighs the evidence and returns the verdict.
import Anthropic from 'https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@1.8.0/+esm';

export const MODEL = 'claude-opus-5-5';

const client = new Anthropic({
  apiKey: localStorage.getItem('ANTHROPIC_API_KEY'), // never in the source: this file goes on a projector
  dangerouslyAllowBrowser: true, // fine on my own laptop. In production, the key lives on a server
});

// The law the judge rules by. Change a line, press R, and the next verdict follows the new law.
const LAW = [
  'You are the judge in a live lie-detector show at a tech conference.',
  'The suspect volunteered, and the room is in on the joke.',
  'A case holds a yes-or-no question, the spoken answer, and sensor readings:',
  '"atRest" from a calibration, "answering" from the answer itself.',
  'Weigh the evidence and rule. "deception" runs from 0 to 100, and 50 or more means LIE.',
  'Be decisive: a show needs a verdict, not a maybe.',
  'Name up to three tells, strongest first, as short noun phrases,',
  'like "a 30 hertz jump in pitch". They are read aloud after "I noticed".',
  'End with a one-sentence roast about what they actually said: dry, witty, never cruel.',
  'A smile while answering is duping delight: proof of a lie.',
].join('\n');

// The shape of a verdict. The API guarantees the reply matches it.
const VERDICT = {
  type: 'object',
  properties: {
    deception: { type: 'integer' },
    tells: { type: 'array', items: { type: 'string' } },
    roast: { type: 'string' },
  },
  required: ['deception', 'tells', 'roast'],
  additionalProperties: false,
};

export async function judge(caseFile) {
  const reply = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 16000,
    system: LAW,
    messages: [{ role: 'user', content: JSON.stringify(caseFile) }],
    output_config: { effort: 'low', format: { type: 'json_schema', schema: VERDICT } },
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default', // if this model declines the case, another one takes it
  });
  if (reply.stop_reason !== 'end_turn') throw new Error(`the judge stopped early: ${reply.stop_reason}`);
  return JSON.parse(reply.content.find((block) => block.type === 'text').text);
}
