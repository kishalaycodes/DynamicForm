async function post(url, body) {
  let res;
  try {
    res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  } catch {
    throw new Error('Cannot reach the server. Is it running on port 3001?');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const generateForm = (prompt) => post('/api/generate-form', { prompt });
export const submitForm = (schema, answers) => post('/api/submit-form', { schema, answers });
