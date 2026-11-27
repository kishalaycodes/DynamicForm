import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { generateSchema } from './llm.js';
import { mapSubmission } from './mapper.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '200kb' }));

app.post('/api/generate-form', async (req, res) => {
  const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
  if (prompt.length < 5) return res.status(400).json({ error: 'Please describe the form you need.' });
  if (prompt.length > 2000) return res.status(400).json({ error: 'Description is too long (max 2000 characters).' });
  try {
    res.json(await generateSchema(prompt));
  } catch (e) {
    console.error('[generate-form]', e.message); // message only, never keys
    res.status(e.status || 500).json({ error: e.message });
  }
});

app.post('/api/submit-form', (req, res) => {
  try {
    res.json(mapSubmission(req.body?.schema, req.body?.answers));
  } catch (e) {
    res.status(e.status || 400).json({ error: e.message });
  }
});

const port = process.env.PORT || 3001;
app.listen(port, () => console.log(`FormGen server on http://localhost:${port}`));
