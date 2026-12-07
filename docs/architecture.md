# GRP_UI architecture and ownership

GRP_UI owns the cross-platform client experience, navigation, design system, accessibility, localization presentation and client-side tests. GRP_AIENGINE owns canonical shared engineering context, business requirements and API contracts. GRP_DB owns database schema and migration lifecycle.

GRP-004 / DEV-01 implements Expo SDK 58.1.1, Expo Router 58.0.34, React Native 0.88.1, React Native Web 0.21.4, and TypeScript 5.7.2. Local web build, Android bundle export, TypeScript checking, and browser integration passed. An Android device/emulator was unavailable, so native device execution remains unverified. These local checks do not establish release readiness or government/security approval. The client calls AIENGINE's generated typed API contract and must not connect directly to PostgreSQL or independently enforce business authorization, SLA or decision rules.

Generated context at `docs/shared/context/` is synchronized from GRP_AIENGINE. Never edit it directly. See shared architecture and security docs before future work.
