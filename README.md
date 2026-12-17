# GRP_UI
Cross-platform Government Resource Planning frontend for web, iOS and Android using React Native, Expo and TypeScript.

## Repository foundation
GRP_UI owns the frontend implementation. GRP_AIENGINE is the canonical owner of shared context and API contracts. Read `AGENTS.md`, shared context and the security/conventions documents before work.

## Local DEV-01 runtime

The application uses Expo Router, React Native, React Native Web and strict TypeScript. Authenticated, user-specific web routes use SPA output (`web.output: single`) so private screens render in the client rather than being statically prerendered. A future web host must provide history fallback for Expo routes; no host or deployment is configured here. From `GRP_AIENGINE`, `./start-local.ps1` starts the integrated local stack and `./stop-local.ps1` stops its processes while retaining the PostgreSQL volume. Install pinned packages with `npm ci`; regenerate the backend OpenAPI artifact with `uv run python scripts/export_openapi.py` from AIENGINE, then run `npm run api:generate` here. Set `EXPO_PUBLIC_API_URL` only to a reachable backend URL; the Android emulator defaults to `10.0.2.2` while web defaults to localhost. Build web with `EXPO_OFFLINE=1 npm run web:build`, check TypeScript with `npm run typecheck`, and run browser integration tests with `npm run e2e` against the running local backend. Playwright uses `127.0.0.1:8082` by default; set `GRP_WEB_HOST=localhost GRP_WEB_PORT=8081` to reuse the existing localhost Expo server.

`src/api/schema.ts` is generated from `GRP_AIENGINE/contracts/openapi.json` and must not be edited by hand. Runtime status is fetched from the backend. The UI never connects directly to PostgreSQL or enforces policy, authorization, SLA or government decisions. Use synthetic data. Verify synchronized context from the workspace root with `python GRP_AIENGINE/scripts/sync_context.py --check`.
