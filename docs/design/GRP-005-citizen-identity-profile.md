# GRP-005 UI planning

Status: draft, implementation pending approval. Canonical scope: `../../../GRP_AIENGINE/docs/specs/GRP-005-citizen-identity-profile/spec.md`; technical flow: `../../../GRP_AIENGINE/docs/specs/GRP-005-citizen-identity-profile/plan.md`.

Use the existing Expo/React Native runtime and generated backend contract. Provide unified email/phone entry with configurable country selection (+91, +1 initially), code request/verification/resend, accessible states and non-enumerating errors. After verified login, complete or edit persisted profile and residence; manage verified contacts with fresh existing-account proof plus new-contact verification. Sign-out revokes server session. No client-trusted verified flag, no privileged MSG91 credentials or browser localStorage bearer tokens. Use platform-protected storage and reviewed mobile session flow.

English and Telugu cover app text, errors, accessibility labels and provider communications; verify actual web and mobile journeys, screen reader, keyboard, focus, language changes and failure paths. Real MSG91 communications and actual device execution remain pending. Do not replace existing GRP-004 preview or claim it creates grievances.
