# ClientPing Decisions

## Product And Pricing

- Use one pricing plan only: EUR 29/month.
- Include a 14-day free trial.
- Do not add complex pricing tiers for the MVP.

## Product Scope

- Staff is a core feature.
- WhatsApp Cloud API is planned as a real integration.
- Google Calendar integration is planned.
- The UI must stay simple and practical for non-technical shop owners.
- Do not expose technical or admin complexity to shop owners.

## UX Direction

- Owner workflows should be direct and task-focused.
- Public booking should be fast, mobile-friendly, and low-friction.
- Advanced configuration should be avoided unless it directly supports the MVP promise.

## Architecture

- Phase 2 uses email/password authentication with server-side password hashing and signed HttpOnly session cookies.
- Phase 2 uses Prisma 7 with the PostgreSQL driver adapter for PostgreSQL/Supabase-ready database access.
- The initial database schema is limited to `User` and `Business`.
- Runtime database access uses `DATABASE_URL`; Prisma migration/CLI access uses `DIRECT_URL`.
- Phase 3 stores Stripe subscription state directly on `Business` instead of adding a separate subscription history model.
- Phase 5 stores weekly booking hours and staff availability as minutes from midnight.
- Phase 5 uses weekday integers where `0` is Monday and `6` is Sunday.
- Appointment start/end timestamps are stored as UTC `DateTime` values.
- Phase 11.6 adds `Business.timezone`; public booking date/slot selections are interpreted in the business timezone before UTC storage.
- The MVP default business timezone is `Europe/Istanbul` for the current Turkey-first launch context.
- Business owners can change timezone from onboarding and settings using a small supported timezone list.
- Phase 11.65 stores business, customer, and staff phone numbers in E.164 format where possible.
- Phase 11.65 uses `libphonenumber-js` for phone validation/normalization instead of custom regexes.
- MVP supported phone countries are Turkey, Poland, Germany, United Kingdom, and United States.
- Phase 6 prevents appointment overlaps in application code and adds a unique staff/start-time constraint, but does not add PostgreSQL exclusion constraints yet.
- Phase 8 does not store plaintext WhatsApp access tokens.
- Phase 8.5 uses an app-level WhatsApp Cloud API sender for the MVP through `WHATSAPP_ACCESS_TOKEN` and `WHATSAPP_PHONE_NUMBER_ID`.
- Per-business WhatsApp provider onboarding and encrypted token storage are post-MVP.
- WhatsApp API sends should use approved Meta templates; freeform `wa.me` links remain the owner-facing fallback.
- Phase 9 automatic WhatsApp messages require active approved Meta templates.
- Phase 9 dispatches automatic WhatsApp messages through a `CRON_SECRET`-protected job endpoint instead of an external queue provider.
- Phase 10 uses Google Calendar links and `.ics` downloads before full Google OAuth sync.
- Full Google Calendar OAuth sync, provider event IDs, staff calendar sync, and busy-time import are post-MVP.
- Phase 11 exposes a `CRON_SECRET`-protected health route with safe readiness booleans and database connectivity status for deployment checks.
