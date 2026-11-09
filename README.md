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

## Local session history

Completed typing sessions are saved in the browser's `localStorage` on the current device, with up to 50 recent sessions retained. The progress screen summarizes speed, accuracy, errors, and completed words; it is not tied to an account or synchronized between browsers or devices. Use **Clear history** on the progress screen to remove the locally saved sessions.

The **Mechanical key sound** option in Settings plays a short, trimmed keyboard recording while typing. It is off by default and can be toggled at any time.

## Run locally

From the repository root, start the FastAPI server:

```powershell
backend\venv\Scripts\python -m uvicorn backend.main:app --reload
```

Open `public\index.html` in a browser. When opened as a local file, the app requests the word lists from `http://127.0.0.1:8000`. The page can still be used with the built-in fallback if the backend is offline.

## Deployment

### Vercel

The repository is arranged for a single Vercel project:

- `main.py` exposes the FastAPI application as a Vercel Python entrypoint.
- `requirements.txt` lists the Python runtime dependencies.
- `public\index.html` is served as the static frontend.
- `public\favicon.svg` is the browser-tab icon.
- `backend\wordlists` contains the JSON files used by the API.

To deploy, import this GitHub repository into Vercel and keep the project root at the repository root. Vercel should detect the FastAPI app from `main.py` and `requirements.txt`. The frontend and API share an origin, so the app's default API URL works without setting `DEPINDOT_API_BASE_URL`.

Pushes to the connected production branch create production deployments; other branches and pull requests get preview deployments. Test `/`, `/api/words/en`, and `/api/words/fil` on the deployment before sharing it. Check the Vercel usage limits and configure firewall or rate-limit rules before a public launch.

For local development, the `backend\venv\Scripts\python -m uvicorn backend.main:app --reload` command above remains the recommended server.