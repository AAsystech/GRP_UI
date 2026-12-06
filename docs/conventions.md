# GRP_UI conventions

Use approved localized copy and design tokens, preserve accessible navigation/contrast/input semantics, and consider web/mobile adaptive behavior. Keep API contracts generated from AIENGINE's canonical OpenAPI contract. Do not duplicate SLA, eligibility, priority, or authorization rules in the UI. Generated shared context and `src/api/schema.ts` are read-only generated outputs. DEV-01 uses pinned Expo/React Native packages, `npm ci`, `npm run typecheck`, `npm run web:build`, and `npm run e2e`; see the README for the synthetic local workflow.
