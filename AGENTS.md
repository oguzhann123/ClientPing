# ClientPing Engineering Guide

ClientPing is a booking and reminder SaaS for salons, barbers, beauty studios, and small local service businesses.

The goal is to help a business owner set up a booking page quickly, share the link, receive appointments, and automatically follow up with customers through WhatsApp and Google Calendar.

## Product Principles

- Keep the product simple enough for non-technical shop owners.
- Prefer one clear path over many configurable options.
- Build real integrations and solid backend foundations without exposing technical complexity in the UI.
- Make the booking experience fast, mobile-friendly, and trustworthy.
- Optimize for small local businesses with limited time, not enterprise administrators.
- Use one pricing plan: 14-day free trial, then EUR 29/month.

## Coding Rules

- Use Next.js App Router, TypeScript, Tailwind CSS, Prisma, and PostgreSQL when implementation begins.
- Prefer server-side validation and secure defaults.
- Keep changes minimal, focused, and aligned with the current phase.
- Do not introduce dependencies unless there is a clear technical reason.
- Do not edit environment files or commit secrets.
- Keep business logic out of UI components where practical.
- Use typed boundaries for server actions, API routes, database access, and integration clients.
- Treat external integrations as failure-prone and design retry, logging, and graceful fallback behavior.

## Scope Control

- Build the MVP phase by phase.
- Finish the current phase before starting the next one.
- Do not add features because they are common in larger booking systems unless they directly support the MVP promise.
- When a requested change expands scope, document the trade-off and recommend the smallest useful version.
- Prefer practical owner workflows over complex admin controls.

## What Not To Build Yet

- Multiple pricing tiers.
- Coupons, discounts, or complex billing rules.
- Marketplace discovery.
- Advanced staff permissions.
- Multi-location management.
- Inventory, POS, payroll, or accounting.
- Complex analytics dashboards.
- Custom website builder features.
- SMS reminders unless explicitly prioritized later.
- Native mobile apps.

## Phase Workflow For Codex

1. Read `docs/CURRENT_STATE.md`, `docs/ROADMAP.md`, and the relevant spec sections before making changes.
2. Confirm the active phase and keep work limited to that phase.
3. Make the smallest production-quality change that completes the phase.
4. Validate with the appropriate commands for the phase, such as lint, typecheck, tests, or build.
5. Summarize exactly what changed and why.
6. Update `docs/CURRENT_STATE.md` after each completed phase with:
   - Completed phase
   - Current implemented state
   - Important constraints or known gaps
   - Next recommended phase

## Documentation Rule

`docs/CURRENT_STATE.md` must be updated after every completed phase. It is the handoff document for future work and must stay accurate.
