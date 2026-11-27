// Offline tests for validation + mapping (no LLM involved).
import assert from 'node:assert/strict';
import { validateSchema } from './schema.js';
import { mapSubmission } from './mapper.js';
import { extractJson } from './llm.js';

const schema = {
  formTitle: 'Doctors Conference Registration', formDescription: 'x',
  fields: [
    { id: 'name', label: 'Full Name', type: 'text', required: true, keywords: ['name', 'full_name', 'attendee'], metadata: { category: 'personal_information' } },
    { id: 'medical_license', label: 'Medical License Number', type: 'text', required: true, keywords: ['medical_license', 'doctor_registration'], metadata: { category: 'professional_information' } },
    { id: 'dietary_restrictions', label: 'Dietary Restrictions', type: 'select', options: ['None', 'Vegetarian'], required: false, keywords: ['dietary_restrictions'], metadata: { category: 'preferences' } },
  ],
};
const out = mapSubmission(schema, { name: 'Rahul Sharma', medical_license: 'WB12345', dietary_restrictions: 'Vegetarian' });
assert.equal(out.submission.length, 3);
assert.deepEqual(out.submission[0], { field_id: 'name', value: 'Rahul Sharma', keywords: ['name', 'full_name', 'attendee'], metadata: { category: 'personal_information' } });
assert.throws(() => mapSubmission(schema, { name: 'x' }), /Missing required fields: Medical License Number/);
assert.throws(() => validateSchema({ fields: [{ label: 'a', type: 'script' }] }), /unsupported type/);
assert.throws(() => validateSchema({ fields: [{ label: 'a', type: 'select', options: ['one'] }] }), /at least 2 options/);
const xss = validateSchema({ formTitle: '<script>alert(1)</script>Hi', fields: [{ label: '<b>A</b>', type: 'text' }, { label: 'A', type: 'text', id: 'a' }] });
assert.ok(!xss.formTitle.includes('<'));
assert.equal(new Set(xss.fields.map((f) => f.id)).size, 2);
assert.deepEqual(extractJson('```json\n{"a":1}\n```'), { a: 1 });
console.log('All server tests passed');
