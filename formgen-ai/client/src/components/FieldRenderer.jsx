const base =
  'w-full rounded-md border bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600';

// Maps a schema field to an input. Only whitelisted types are rendered; values go in as React text, never as HTML.
export default function FieldRenderer({ field, value, error, onChange }) {
  const { id, type, placeholder, options = [], required } = field;
  const common = {
    id,
    name: id,
    'aria-invalid': !!error,
    'aria-describedby': error ? `${id}-err` : undefined,
    className: `${base} ${error ? 'border-red-500' : 'border-slate-300'}`,
  };

  let input;
  switch (type) {
    case 'textarea':
      input = <textarea {...common} rows={4} placeholder={placeholder} value={value ?? ''} onChange={(e) => onChange(id, e.target.value)} />;
      break;
    case 'select':
      input = (
        <select {...common} value={value ?? ''} onChange={(e) => onChange(id, e.target.value)}>
          <option value="">Select an option</option>
          {options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      );
      break;
    case 'checkbox':
      return (
        <div>
          <label htmlFor={id} className="flex items-start gap-2 text-sm font-medium">
            <input id={id} type="checkbox" checked={value === true} onChange={(e) => onChange(id, e.target.checked)} className="mt-0.5 h-4 w-4 accent-teal-700" />
            <span>{field.label}{required && <span className="text-red-600"> *</span>}</span>
          </label>
          {error && <p id={`${id}-err`} className="mt-1 text-sm text-red-600">{error}</p>}
        </div>
      );
    default: // text, email, tel, number, date
      input = <input {...common} type={type} placeholder={placeholder} value={value ?? ''} onChange={(e) => onChange(id, e.target.value)} />;
  }

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {field.label}{required && <span className="text-red-600"> *</span>}
      </label>
      {input}
      {error && <p id={`${id}-err`} className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
