import { useState } from 'react';
import FieldRenderer from './FieldRenderer.jsx';
import { submitForm } from '../api.js';

const isEmpty = (v) => v === undefined || v === null || v === '' || v === false;

function validate(schema, values) {
  const errors = {};
  for (const f of schema.fields) {
    const v = values[f.id];
    if (f.required && isEmpty(v)) errors[f.id] = `${f.label} is required`;
    else if (f.type === 'email' && !isEmpty(v) && !/^\S+@\S+\.\S+$/.test(v)) errors[f.id] = 'Enter a valid email address';
    else if (f.type === 'tel' && !isEmpty(v) && !/^[+\d][\d\s\-()]{5,}$/.test(v)) errors[f.id] = 'Enter a valid phone number';
  }
  return errors;
}

export default function DynamicForm({ schema, onSubmitted }) {
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const setValue = (id, v) => {
    setValues((s) => ({ ...s, [id]: v }));
    setErrors((e) => ({ ...e, [id]: undefined }));
  };

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate(schema, values);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSubmitting(true);
    setServerError('');
    try {
      onSubmitted(await submitForm(schema, values));
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {schema.fields.map((f) => (
        <FieldRenderer key={f.id} field={f} value={values[f.id]} error={errors[f.id]} onChange={setValue} />
      ))}
      {serverError && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">{serverError}</p>}
      <button type="submit" disabled={submitting} className="rounded-md bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60">
        {submitting ? 'Submitting…' : 'Submit form'}
      </button>
    </form>
  );
}
