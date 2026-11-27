import { validateSchema, ALLOWED_TYPES } from './schema.js';

export const SYSTEM_PROMPT = `You are a form-schema generator. Convert the user's natural-language description of a form into ONE valid JSON object. Output JSON only: no markdown, no commentary.

Required shape:
{
  "formTitle": string,
  "formDescription": string,
  "fields": [
    {
      "id": snake_case string, unique,
      "label": string,
      "type": one of ${ALLOWED_TYPES.join(' | ')},
      "placeholder": string,
      "required": boolean,
      "options": [strings]   // ONLY for type "select", at least 2 items
      "keywords": [2-4 snake_case strings describing what the field captures],
      "metadata": { "category": one of personal_information | contact_information | professional_information | preferences | feedback | business_information | other }
    }
  ]
}

Rules:
- Create exactly the fields the user asks for, plus nothing unrelated. If the user gives no fields, infer 3-6 sensible ones.
- Choose types sensibly: email for emails, tel for phone/mobile numbers, number for numeric values, date for dates, textarea for long free text (suggestions, pain points, comments), select for a fixed set of choices (ratings, dietary restrictions, etc.; always provide options), checkbox for yes/no consent.
- A "rating" field is a select with options "1","2","3","4","5".
- Mark identifying/essential fields required: true; optional/free-text fields required: false.
- Never output HTML, scripts or any type outside the allowed list.`;

function provider() {
  if (process.env.GROQ_API_KEY) return 'groq';
  if (process.env.ANTHROPIC_API_KEY) return 'anthropic';
  return null;
}

async function callGroq(prompt) {
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, { role: 'user', content: prompt }],
    }),
  });
  if (!res.ok) throw new Error(`Groq API error ${res.status}`);
  return (await res.json()).choices?.[0]?.message?.content ?? '';
}

async function callAnthropic(prompt) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6',
      max_tokens: 2000,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  if (!res.ok) throw new Error(`Anthropic API error ${res.status}`);
  return (await res.json()).content?.find((b) => b.type === 'text')?.text ?? '';
}

export function extractJson(text) {
  const stripped = text.replace(/```(?:json)?/gi, '').trim();
  const start = stripped.indexOf('{');
  const end = stripped.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('LLM did not return JSON');
  return JSON.parse(stripped.slice(start, end + 1));
}

export async function generateSchema(prompt) {
  const p = provider();
  if (!p) {
    const err = new Error('No LLM configured. Set GROQ_API_KEY (or ANTHROPIC_API_KEY) in server/.env and restart the server.');
    err.status = 503;
    throw err;
  }
  const call = p === 'groq' ? callGroq : callAnthropic;
  let lastErr;
  for (let attempt = 0; attempt < 2; attempt++) { // one retry on malformed output
    try {
      return validateSchema(extractJson(await call(prompt)));
    } catch (e) {
      lastErr = e;
      if (/API error/.test(e.message)) break; // don't retry provider failures
    }
  }
  const err = new Error(`Could not generate a valid form: ${lastErr.message}. Try rephrasing your description.`);
  err.status = /API error/.test(lastErr.message) ? 502 : 422;
  throw err;
}
