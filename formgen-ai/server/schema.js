// Validates + sanitizes any schema (LLM output is never trusted).
export const ALLOWED_TYPES = ['text', 'email', 'tel', 'number', 'textarea', 'select', 'checkbox', 'date'];
const MAX_FIELDS = 30;

const clean = (v, max = 200) =>
  String(v ?? '').replace(/<[^>]*>/g, '').replace(/[<>]/g, '').trim().slice(0, max);

const toId = (v) =>
  clean(v, 60).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');

export function validateSchema(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('Schema must be a JSON object');
  if (!Array.isArray(raw.fields) || raw.fields.length === 0) throw new Error('Schema must contain a non-empty "fields" array');

  const seen = new Set();
  const fields = raw.fields.slice(0, MAX_FIELDS).map((f, i) => {
    if (!f || typeof f !== 'object') throw new Error(`Field #${i + 1} is not an object`);
    const type = clean(f.type, 20).toLowerCase();
    if (!ALLOWED_TYPES.includes(type)) throw new Error(`Field #${i + 1} has unsupported type "${type}"`);

    const label = clean(f.label) || `Field ${i + 1}`;
    let id = toId(f.id) || toId(label) || `field_${i + 1}`;
    while (seen.has(id)) id += '_2';
    seen.add(id);

    const field = {
      id,
      label,
      type,
      placeholder: clean(f.placeholder),
      required: f.required === true,
      keywords: (Array.isArray(f.keywords) ? f.keywords : []).map((k) => toId(k)).filter(Boolean).slice(0, 8),
      metadata: {},
    };
    if (!field.keywords.length) field.keywords = [id];

    if (f.metadata && typeof f.metadata === 'object' && !Array.isArray(f.metadata)) {
      for (const [k, v] of Object.entries(f.metadata).slice(0, 10)) {
        if (['string', 'number', 'boolean'].includes(typeof v)) field.metadata[clean(k, 40)] = typeof v === 'string' ? clean(v) : v;
      }
    }
    if (type === 'select') {
      field.options = (Array.isArray(f.options) ? f.options : []).map((o) => clean(o, 80)).filter(Boolean).slice(0, 20);
      if (field.options.length < 2) throw new Error(`Select field "${label}" needs at least 2 options`);
    }
    return field;
  });

  return {
    formTitle: clean(raw.formTitle) || 'Untitled Form',
    formDescription: clean(raw.formDescription, 400),
    fields,
  };
}
