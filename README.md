# GRP_UI
Cross-platform Government Resource Planning frontend for web, iOS and Android using React Native, Expo and TypeScript.

## Repository foundation
GRP_UI owns the user experience, accessibility and design system. GRP_AIENGINE owns shared business/system context and API contracts; GRP_DB owns schema and migrations. Read `AGENTS.md` and generated `docs/shared/context/` before work. The technical direction proposes Expo/React Native, but no UI runtime, package dependencies, build commands or release process are initialized or validated here. Use approved specs and synthetic data only. Shared mirror changes originate in AIENGINE; from the workspace root use `python GRP_AIENGINE/scripts/sync_context.py --check` to verify them.
