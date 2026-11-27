import { validateSchema } from './schema.js';

const isEmpty = (v) => v === undefined || v === null || v === '' || v === false;

// Deterministic mapping: schema field -> value + keywords + metadata. No LLM involved.
export function mapSubmission(rawSchema, answers) {
  const schema = validateSchema(rawSchema);
  if (!answers || typeof answers !== 'object' || Array.isArray(answers)) throw new Error('"answers" must be an object');

  const missing = schema.fields.filter((f) => f.required && isEmpty(answers[f.id])).map((f) => f.label);
  if (missing.length) {
    const err = new Error(`Missing required fields: ${missing.join(', ')}`);
    err.status = 400;
    throw err;
  }

  const submission = schema.fields
    .filter((f) => !isEmpty(answers[f.id]) || f.type === 'checkbox')
    .map((f) => ({
      field_id: f.id,
      value: f.type === 'checkbox' ? answers[f.id] === true : f.type === 'number' ? Number(answers[f.id]) : String(answers[f.id]),
      keywords: f.keywords,
      metadata: f.metadata,
    }));

  return { formTitle: schema.formTitle, submittedAt: new Date().toISOString(), submission };
}
