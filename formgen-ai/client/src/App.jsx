import { useState } from 'react';
import { generateForm } from './api.js';
import DynamicForm from './components/DynamicForm.jsx';

const EXAMPLES = [
  "I need a registration form for a doctors' conference with Name, Medical License Number, and Dietary Restrictions.",
  'I need a registration form for a Fintech conference with Name, Mobile Number, and their business pain points.',
  'Create a feedback form for a technology event with Name, Email, Rating and Suggestions.',
];

export default function App() {
  const [prompt, setPrompt] = useState('');
  const [schema, setSchema] = useState(null);
  const [formKey, setFormKey] = useState(0);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleGenerate() {
    setLoading(true);
    setError('');
    setResult(null);
    try {
      setSchema(await generateForm(prompt));
      setFormKey((k) => k + 1); // remount form so old answers don't carry over
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-3xl px-4 py-3 text-lg font-bold tracking-tight">FormGen <span className="text-teal-700">AI</span></div>
      </header>

      <main className="mx-auto max-w-3xl space-y-8 px-4 py-10">
        <section>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">FormGen AI</h1>
          <p className="mt-2 text-slate-600">Describe your requirements. Generate your form.</p>

          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={5}
            aria-label="Form requirements"
            placeholder="e.g. I need a registration form for a doctors' conference with Name, Medical License Number, and Dietary Restrictions."
            className="mt-5 w-full rounded-lg border border-slate-300 bg-white p-4 text-base shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
          <div className="mt-2 flex flex-wrap gap-2">
            {EXAMPLES.map((ex, i) => (
              <button key={i} type="button" onClick={() => setPrompt(ex)} className="rounded-full border border-slate-300 bg-white px-3 py-1 text-xs text-slate-600 hover:border-teal-600 hover:text-teal-800">
                Try example {i + 1}
              </button>
            ))}
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading || prompt.trim().length < 5}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-teal-700 px-6 py-3 text-base font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" aria-hidden />}
            {loading ? 'Generating form…' : 'Generate Form'}
          </button>
          {error && <p role="alert" className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        </section>

        {schema && (
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-semibold">{schema.formTitle}</h2>
            {schema.formDescription && <p className="mt-1 mb-6 text-slate-600">{schema.formDescription}</p>}
            <DynamicForm key={formKey} schema={schema} onSubmitted={setResult} />
          </section>
        )}

        {result && (
          <section className="rounded-xl border border-emerald-300 bg-emerald-50 p-6" aria-live="polite">
            <h2 className="text-xl font-semibold text-emerald-900">Submission received</h2>
            <p className="mt-1 text-sm text-emerald-800">Each answer is mapped to its field ID, keywords and metadata.</p>
            <pre className="mt-4 max-h-96 overflow-auto rounded-md bg-slate-900 p-4 text-xs leading-relaxed text-slate-100">{JSON.stringify({ submission: result.submission }, null, 2)}</pre>
          </section>
        )}
      </main>
    </div>
  );
}
