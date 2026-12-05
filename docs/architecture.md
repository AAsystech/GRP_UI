# GRP_UI architecture and ownership

GRP_UI owns the cross-platform client experience, navigation, design system, accessibility, localization presentation and client-side tests. GRP_AIENGINE owns canonical shared engineering context, business requirements and API contracts. GRP_DB owns database schema and migration lifecycle.

The approved technical direction proposes Expo/React Native/TypeScript for web, iOS and Android; this repository is documentation-only until a separate implementation task. No framework versions, packages, build commands or platform release process are validated here. The client must call approved backend APIs and must not connect directly to the database or independently enforce business authorization, SLA or decision rules.

Generated context at `docs/shared/context/` is synchronized from GRP_AIENGINE. Never edit it directly. See shared architecture and security docs before future work.
