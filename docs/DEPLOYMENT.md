# ClientPing Deployment Guide

## Pre-Deployment Validation

Run these locally before deploying:

```bash
npx prisma validate
npx prisma generate
npx prisma migrate status
npm run typecheck
npm run lint
npm run build
```

Do not use `prisma migrate dev` in production.

## Required Environment Variables

Set these in Vercel and local production-like environments. Do not commit real values.
Production and staging values belong in Vercel environment settings, not in the repository.

Core:

- `DATABASE_URL`
- `DIRECT_URL`
- `AUTH_SECRET`
- `NEXT_PUBLIC_APP_URL`

Stripe:

- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `STRIPE_PRICE_ID`

WhatsApp:

- `WHATSAPP_GRAPH_API_VERSION`
- `WHATSAPP_VERIFY_TOKEN`
- `WHATSAPP_ACCESS_TOKEN`
- `WHATSAPP_PHONE_NUMBER_ID`

Jobs:

- `CRON_SECRET`

Use `.env.example` only as a placeholder template.

Production environment checklist:

- Core values are configured in Vercel for the target environment.
- Stripe values are configured with test-mode keys before the first provider smoke test.
- WhatsApp values are configured only after the Cloud API sender and approved templates are ready.
- `CRON_SECRET` is configured in Vercel and in the cron provider.
- `.env.example` contains placeholders only.
- `.env` and local env override files are ignored by git.
- No secret values are printed in logs, deployment output, documentation, or screenshots.

## Supabase Setup

1. Create a Supabase PostgreSQL project.
2. Copy the pooled runtime connection string into `DATABASE_URL`.
3. Copy the direct/session connection string into `DIRECT_URL`.
4. Confirm both URLs point to the same database and schema.
5. Do not expose database URLs in browser-accessible environment variables.

## Prisma Production Migration

After deploying environment variables, apply migrations with:

```bash
npx prisma migrate deploy
```

Then verify:

```bash
npx prisma migrate status
```

Rollback note: database migrations are forward-only in this project. For a bad deploy, first roll back the application deployment in Vercel. If a migration must be reverted, create a new corrective migration after reviewing the production data impact.

## Vercel Setup

1. Connect the repository to Vercel.
2. Set all required environment variables for Production and Preview as appropriate.
3. Set `NEXT_PUBLIC_APP_URL` to the deployed app URL, for example `https://clientping.example.com`.
4. Run `npx prisma migrate deploy` against production before accepting real users.
5. Deploy the app.
6. Check `/api/health` with `Authorization: Bearer CRON_SECRET`.

The health route returns safe booleans for environment presence and database connectivity. It does not expose secret values or business data.

Vercel readiness checks:

- `npm run build` passes locally before deploy.
- Production migrations use `npx prisma migrate deploy`, never `prisma migrate dev`.
- No production code depends on a hardcoded localhost URL.
- Public links are based on `NEXT_PUBLIC_APP_URL`.
- Stripe and WhatsApp webhook routes use App Router route handlers.
- The reminder cron endpoint can be called by Vercel Cron or an external cron provider with a bearer token.
- The health route is protected by `CRON_SECRET` and returns only readiness booleans.

## Internal Vercel Deployment Sequence

Before deploy:

1. Push the repo to GitHub.
2. Connect the GitHub repo to Vercel.
3. Add all required environment variables in Vercel.
4. Confirm `NEXT_PUBLIC_APP_URL` exactly matches the deployed URL, without a trailing slash.
5. Confirm no real secrets are committed to the repository.
6. Run local validation:

```bash
npx prisma validate
npx prisma generate
npx prisma migrate status
npm run typecheck
npm run lint
npm run build
```

Database:

1. Point `DATABASE_URL` and `DIRECT_URL` at the intended Supabase database.
2. Apply production migrations:

```bash
npx prisma migrate deploy
```

3. Confirm migration state:

```bash
npx prisma migrate status
```

After deploy:

1. Open the deployed URL from `NEXT_PUBLIC_APP_URL`.
2. Run the deployed smoke checklist below.
3. Keep the deployment internal until Stripe, WhatsApp, cron, visual/mobile, and security checks are complete.

## Stripe Setup

1. Create one recurring monthly price for EUR 29/month.
2. Put the price ID in `STRIPE_PRICE_ID`.
3. Put the secret key in `STRIPE_SECRET_KEY`.
4. Create a webhook endpoint:
   - `https://YOUR_APP_URL/api/stripe/webhook`
5. Subscribe the endpoint to:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_failed`
6. Put the webhook signing secret in `STRIPE_WEBHOOK_SECRET`.

Manual Stripe test checklist:

- Configure a Stripe test secret key in `STRIPE_SECRET_KEY`.
- Configure the EUR 29/month test price in `STRIPE_PRICE_ID`.
- Configure the Stripe webhook endpoint at `/api/stripe/webhook`.
- Configure `STRIPE_WEBHOOK_SECRET`.
- Test checkout opens from `/dashboard/billing`.
- Subscription is created with the correct price.
- Webhook updates `Business` billing fields.
- Billing page shows the current trial/subscription state after webhook processing.
- Billing portal opens for a business with a Stripe customer.
- Failed payment event updates billing timestamp safely.
- Repeat the checklist in live mode before accepting real payments.

Do not run real paid checkout without explicit approval.

## WhatsApp Cloud API Setup

Set:

- `WHATSAPP_GRAPH_API_VERSION`
- `WHATSAPP_VERIFY_TOKEN`
- `WHATSAPP_ACCESS_TOKEN`
- `WHATSAPP_PHONE_NUMBER_ID`

Create a WhatsApp webhook endpoint:

- `https://YOUR_APP_URL/api/whatsapp/webhook`

Webhook GET verification is implemented. Webhook POST accepts payloads safely but does not process delivery statuses or inbound messages yet.

Manual WhatsApp test checklist:

- WhatsApp Cloud API env vars are configured.
- Approved `BOOKING_CONFIRMATION` template exists.
- Approved `APPOINTMENT_REMINDER_24H` template exists.
- Approved `APPOINTMENT_REMINDER_2H` template exists.
- Approved `BOOKING_CANCELED` template exists if cancel messages will be enabled.
- Matching active `MessageTemplate` rows exist with `providerTemplateName`.
- A test booking creates `MessageLog` rows.
- Manual send confirmation works from `/dashboard/appointments`.
- A due message can be sent by the cron job.
- Missing template marks messages skipped or failed safely.
- Invalid phone values mark messages skipped or failed safely.
- Live production sender setup is verified before relying on reminders.

## Reminder Cron Setup

Endpoint:

```text
POST /api/jobs/whatsapp-reminders
Authorization: Bearer CRON_SECRET
```

Recommended cadence: every 5 or 10 minutes.

Behavior:

- Processes due `PENDING` message logs.
- Uses a small batch size of 10.
- Re-checks appointment status before sending.
- Skips canceled appointments.
- Requires active approved WhatsApp templates.
- Does not implement retries or an external queue yet.

Vercel Cron or an external cron provider can call this endpoint. The request must include the bearer token.

Cron smoke checklist:

- Missing `Authorization` returns `401`.
- Invalid bearer token returns `401`.
- Valid `Authorization: Bearer CRON_SECRET` processes due messages.
- Due messages are processed in a limited batch.
- Canceled appointments are skipped.
- Missing templates are skipped or failed safely.
- There is no retry system yet; failed sends require manual review.

## Google Calendar

Current MVP behavior:

- Public confirmation pages show "Add to Google Calendar".
- Public confirmation pages provide `.ics` downloads through a public token.
- Owner appointment cards show Google Calendar and `.ics` actions.

Manual Google Calendar checklist:

- Google Calendar link opens with the correct title and time.
- `.ics` file downloads and opens in a calendar app.
- Dashboard ICS is inaccessible when signed out.
- Cross-business dashboard ICS returns a safe denial.

Full Google OAuth sync is intentionally not built.

## Production Smoke Test

Run this after every production-like deploy before inviting users.

Use the deployed URL configured in `NEXT_PUBLIC_APP_URL` for every step.

Core:

- Landing page renders.
- Sign up creates an owner account.
- Sign in works for the owner.
- Sign out works and clears dashboard access.
- Business onboarding creates a business with booking slug, valid E.164 phone, and timezone.
- Signed-out dashboard routes redirect to sign-in.
- Authenticated dashboard renders.

Owner setup:

- Create staff.
- Staff phone accepts a supported country number.
- Create service.
- Assign staff to service.
- Set booking hours.
- Set staff availability.
- Preview availability slots.

Customer booking:

- Public booking page loads by booking slug.
- Invalid booking slug shows a safe not-found state.
- Inactive services and staff do not appear.
- Customer can create a valid booking with a supported country phone number.
- Appointment and client records are created.
- `MessageLog` rows are created for automatic confirmation/reminders.
- Booking confirmation shows business, service, staff, time, and customer name.
- Appointment time is correct in the business timezone.
- Confirmation page has Google Calendar and `.ics` links.
- Overlapping booking is rejected.
- Invalid phone numbers are rejected with safe copy.

Dashboard:

- Appointment appears in `/dashboard/appointments`.
- Message statuses appear.
- WhatsApp fallback opens with a `wa.me` phone number without `+`.
- Appointment status actions work.
- Canceled appointments do not block public booking slots.
- Client appears in `/dashboard/clients`.
- Billing page renders.
- Settings page renders.
- Settings business phone accepts and saves supported country numbers.

Integrations:

- Stripe checkout opens in test mode.
- Stripe webhook updates billing fields.
- WhatsApp fallback link opens.
- WhatsApp manual send works only when template/env is configured.
- Cron rejects missing or invalid `CRON_SECRET`.
- Cron processes due messages in a controlled test.
- Health route returns safe readiness data with the correct bearer token.
- Health route rejects missing or invalid bearer tokens.

Security:

- User A cannot see or modify user B data.
- Dashboard ICS is owner-only.
- Public confirmation uses `publicToken`, not appointment IDs.
- No stack traces or secret values are shown to users.

Visual/mobile:

- Check Chrome desktop and Safari desktop.
- Check a narrow/mobile viewport.
- Check `/`.
- Check `/sign-up`.
- Check `/sign-in`.
- Check `/onboarding/business`.
- Check `/dashboard`.
- Check `/dashboard/staff`.
- Check `/dashboard/services`.
- Check `/dashboard/availability`.
- Check `/dashboard/appointments`.
- Check `/dashboard/clients`.
- Check `/dashboard/settings`.
- Check `/dashboard/billing`.
- Check `/book/[businessSlug]`.
- Check the booking confirmation page.
- Fix only broken layout, overflowing text, unreadable buttons, unsafe error copy, or confusing shop-owner labels before launch.

## Secrets Rotation

Rotate secrets if they are exposed, copied into logs, shared outside the deployment system, or an operator leaves the project.

Rotation checklist:

- `AUTH_SECRET`: rotating invalidates existing sessions.
- `DATABASE_URL` / `DIRECT_URL`: update Vercel and redeploy.
- Stripe keys and webhook secret: update Stripe and Vercel together.
- WhatsApp access token and verify token: update Meta and Vercel together.
- `CRON_SECRET`: update Vercel and the cron provider together.

## Known Limitations

- Full visual/mobile QA is pending until a browser can be used for the final pass.
- Business timezone is modeled at the business level; staff-specific timezones are not supported.
- Live Stripe checkout has not been run unless explicitly completed during launch.
- Live WhatsApp API send has not been run unless approved templates and test recipients are configured.
- WhatsApp delivery tracking and retries are not built.
- WhatsApp webhook signature verification is not built.
- Full Google Calendar OAuth sync is not built.
- Appointment rescheduling is not built.
- Multi-location and team roles are not built.
