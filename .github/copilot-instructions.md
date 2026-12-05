# GitHub Copilot repository instructions

Read root `AGENTS.md` and generated `docs/shared/context/AGENTS.md` plus the relevant shared architecture/security/requirements and approved spec before work. This file provides the local UI ownership adapter; Copilot surfaces differ in instruction support and precedence.

GRP_UI owns client experience, accessibility and design system. AIENGINE owns system context/contracts; DB owns schema/migrations. Do not invent policy or duplicate server authorization/SLA logic. Use synthetic data; protect private client state. Do not edit generated shared context. GRP-001 excludes Expo/React Native initialization, dependency installation, active CI/CD, infrastructure, production/secrets access, and commits/pushes/merges. Human approvals and actual verification evidence are mandatory.
