# FormGen AI
Describe a form in plain English -> LLM returns a JSON schema -> React renders it -> submission is mapped to keywords + metadata.

## Run
```bash
# terminal 1
cd server && cp .env.example .env     # then put your GROQ_API_KEY in .env
npm install && npm start              # http://localhost:3001

# terminal 2
cd client && npm install && npm run dev   # http://localhost:5173
```
Offline logic tests: `cd server && npm test`
