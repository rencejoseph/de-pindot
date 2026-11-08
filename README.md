# de-pindot

## Word lists

English and Filipino vocabulary is stored in versioned JSON files:

- `backend/wordlists/en.json`
- `backend/wordlists/fil.json`

Each file contains a language code, a list version, and its words. The backend serves them from:

- `GET /api/words/en`
- `GET /api/words/fil`

The browser caches fetched lists in `localStorage` and falls back to a smaller built-in list if the API is unavailable. Bump the JSON `version` when publishing list changes so clients can refresh their cache.
These are project-maintained starter lists, not a complete dictionary or a third-party word corpus. Review Filipino spelling and usage when adding entries.

## Run locally

From the repository root, start the FastAPI server:

```powershell
backend\venv\Scripts\python -m uvicorn backend.main:app --reload
```

Open `index.html` in a browser. When opened as a local file, the app requests the word lists from `http://127.0.0.1:8000`. The page can still be used with the built-in fallback if the backend is offline.

## Deployment

Deploy the backend and word-list files together so the API can read `backend/wordlists`. If the frontend and API are on different origins, define `window.DEPINDOT_API_BASE_URL` before the application script to point to the API's base URL, and configure the backend's CORS allowlist for the frontend domain. When the frontend is served from the same origin as the API, no override is needed.