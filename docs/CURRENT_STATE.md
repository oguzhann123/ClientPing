# ClientPing Current State

## Status

- Phase 1 completed: Simple UI shell.
- Phase 1 stabilization completed.
- Phase 2 completed: Auth + business onboarding.
- Phase 2.5 completed: Database migration and auth/onboarding smoke test.
- Phase 3 completed: Stripe subscription foundation.
- Phase 3.5 completed: Stripe foundation audit and consistency fix.
- Phase 4 completed: Staff + services.
- Phase 5 completed: Booking hours + availability.
- Phase 6 completed: Public booking page.
- Phase 7 completed: Appointments + clients dashboard.
- Phase 8 completed: WhatsApp foundation.
- Phase 8.5 completed: WhatsApp send strategy audit and manual send foundation.
- Phase 9 completed: Automatic WhatsApp confirmations and reminders foundation.
- Phase 9.5 completed: Full MVP smoke QA before Phase 10.
- Phase 9.5 rerun completed after Phase 9 automatic WhatsApp reminders.
- Phase 10 completed: Google Calendar links and ICS foundation.
- Phase 10.5 completed: Calendar/public-token QA and pre-deployment safety check.
- Phase 11 completed: Deployment and launch polish.
- Phase 11.5 completed: Production-like deployment smoke test and launch blocker audit.
- Phase 11.6 completed: Business timezone correctness fix before public launch.
- Phase 11.65 completed: Phone number UX and validation fix before deployment.
- Phase 11.7 completed: Internal Vercel deployment preparation and staging smoke checklist.

## Implemented

- Initial Next.js App Router scaffold.
- Static landing page at `/`.
- Static dashboard shell at `/dashboard`.
- Static dashboard section pages for appointments, clients, staff, services, booking page, settings, and billing.
- Shared UI components and local mock data.
- Email/password sign up, sign in, and sign out.
- Password hashing with per-user salts using `crypto.scrypt`.
- Signed HttpOnly session cookies with SameSite protection, production Secure flag, and session expiration.
- Protected dashboard routes.
- Business onboarding at `/onboarding/business`.
- Server-side Zod validation for auth and business onboarding.
- Prisma 7 with PostgreSQL/Supabase-ready configuration.
- Runtime database access uses `DATABASE_URL`.
- Prisma migration/CLI access uses `DIRECT_URL`.
- Stripe checkout foundation for the single Pro plan.
- Stripe customer portal foundation.
- Stripe webhook endpoint for subscription status updates.
- Billing access helper for future trial/subscription gating.
- Stripe foundation audit fixes for app URL validation, duplicate checkout prevention, and safer webhook business matching.
- Staff management for authenticated business owners.
- Service management with duration, price, status, and staff assignments.
- Weekly business booking hours.
- Weekly staff availability.
- Simple slot preview foundation for future public booking.
- Public customer booking flow at `/book/[businessSlug]`.
- Minimal client and appointment creation for confirmed public bookings.
- Dashboard appointment management for authenticated business owners.
- Read-only clients dashboard for authenticated business owners.
- WhatsApp manual fallback links for appointments.
- WhatsApp Cloud API configuration foundation.
- WhatsApp message template foundation.
- WhatsApp webhook verification foundation.
- WhatsApp app-level sender strategy for MVP.
- Manual WhatsApp confirmation send action guarded by app-level env and an active provider template.
- Automatic WhatsApp confirmation and reminder scheduling through `MessageLog`.
- `CRON_SECRET`-protected WhatsApp reminder dispatcher endpoint.
- Google Calendar add-to-calendar links and `.ics` downloads for public confirmations and owner appointments.
- `CRON_SECRET`-protected health route at `/api/health` for deployment readiness checks.
- Business timezone modeling with owner selection during onboarding and settings.
- Public booking stores customer-selected business-local slots as UTC appointment timestamps.
- Shared phone number validation and normalization using `libphonenumber-js`.
- Phone inputs with MVP country-code selector for business, customer, and staff phone fields.

## Database

- Initial Prisma models added:
  - `User`
  - `Business`
- Initial migration created and applied:
  - `prisma/migrations/20260604121847_init/migration.sql`
- Billing foundation migration created and applied:
  - `prisma/migrations/20260604123500_billing_foundation/migration.sql`
- Staff/services migration created and applied:
  - `prisma/migrations/20260604232730_staff_services/migration.sql`
- Booking hours/availability migration created and applied:
  - `prisma/migrations/20260604234719_booking_hours_availability/migration.sql`
- Public booking migration created and applied:
  - `prisma/migrations/20260605145821_public_booking/migration.sql`
- WhatsApp foundation migration created and applied:
  - `prisma/migrations/20260605161840_whatsapp_foundation/migration.sql`
- WhatsApp reminders migration created and applied:
  - `prisma/migrations/20260605204013_whatsapp_reminders/migration.sql`
- Migration creates:
  - `User`
  - `Business`
  - unique email constraint
  - unique booking slug constraint
  - unique business owner constraint
  - owner foreign key with cascade delete
- Billing migration adds to `Business`:
  - `stripeCustomerId`
  - `stripeSubscriptionId`
  - `stripePriceId`
  - `subscriptionStatus`
  - `currentPeriodEndsAt`
  - `cancelAtPeriodEnd`
  - `billingUpdatedAt`
  - unique Stripe customer and subscription indexes
- Phase 4 models added:
  - `Staff`
  - `Service`
  - `StaffService`
- `Staff` belongs to `Business` and supports name, optional title, optional phone, optional email, active status, and timestamps.
- `Service` belongs to `Business` and supports name, optional description, duration, optional price in cents, EUR currency, active status, and timestamps.
- `StaffService` connects staff to services with a unique staff/service assignment.
- Phase 5 models added:
  - `BusinessBookingHour`
  - `StaffAvailability`
- `BusinessBookingHour` belongs to `Business`, uses weekday integers `0` through `6`, stores times as minutes from midnight, and has a unique business/weekday record.
- `StaffAvailability` belongs to `Business` and `Staff`, uses weekday integers `0` through `6`, stores times as minutes from midnight, and has a unique staff/weekday record.
- Phase 6 models added:
  - `Client`
  - `Appointment`
  - `AppointmentStatus`
- `Client` belongs to `Business` and stores customer name, phone, optional email, and timestamps.
- `Appointment` belongs to `Business`, `Client`, `Staff`, and `Service`; stores start/end timestamps, status, optional customer note, and timestamps.
- Appointment statuses are `CONFIRMED`, `CANCELED`, `COMPLETED`, and `NO_SHOW`.
- Phase 6 only creates `CONFIRMED` appointments.
- Appointment indexes include business, business/start time, staff/start time, and a unique staff/start-time constraint.
- Phase 8 WhatsApp fields added to `Business`:
  - `whatsappPhoneNumberId`
  - `whatsappBusinessAccountId`
  - `whatsappAccessTokenEncrypted`
  - `whatsappConfiguredAt`
  - `whatsappEnabled`
- Phase 8 models added:
  - `MessageTemplate`
  - `MessageTemplateType`
- Phase 9 model added:
  - `MessageLog`
- Phase 9 enum added:
  - `MessageStatus`
- Phase 11.6 field added to `Business`:
  - `timezone`
- `MessageTemplateType` values are:
  - `BOOKING_CONFIRMATION`
  - `APPOINTMENT_REMINDER_24H`
  - `APPOINTMENT_REMINDER_2H`
  - `BOOKING_CANCELED`
- `MessageLog` tracks scheduled automatic WhatsApp messages with:
  - `businessId`
  - `appointmentId`
  - optional `clientId`
  - message type
  - message status
  - scheduled/sent/failed/skipped timestamps
  - optional provider message ID and safe provider error fields
- `MessageLog` has indexes for business, appointment, and due pending-message lookup.
- `MessageLog` has a unique `appointmentId` + `type` constraint to prevent duplicate scheduling.
- `MessageStatus` values are:
  - `PENDING`
  - `SENDING`
  - `SENT`
  - `FAILED`
  - `SKIPPED`
- `Business.timezone` defaults to `Europe/Istanbul` for the current Turkey-first MVP launch context.
- Business timezone supports the current small safe list:
  - `Europe/Istanbul`
  - `Europe/Warsaw`
  - `Europe/London`
  - `Europe/Berlin`
  - `UTC`

## Environment

Required local environment variables:

- `DATABASE_URL`
- `DIRECT_URL`
- `AUTH_SECRET`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `STRIPE_PRICE_ID`
- `NEXT_PUBLIC_APP_URL`
- `WHATSAPP_GRAPH_API_VERSION`
- `WHATSAPP_VERIFY_TOKEN`
- `WHATSAPP_ACCESS_TOKEN`
- `WHATSAPP_PHONE_NUMBER_ID`
- `CRON_SECRET`

Phase 11 environment readiness:

- `.env.example` is complete and uses placeholder-only values.
- Centralized readiness helper added in `lib/env/readiness.ts`.
- `/api/health` returns safe environment-presence booleans and database connectivity status.
- `/api/health` requires `Authorization: Bearer CRON_SECRET`.
- Provider-specific routes still fail safely when required env is missing.
- Static and marketing pages do not require provider env to render.

Phase 9/cron environment status:

- `CRON_SECRET` is documented in `.env.example`.
- The local Phase 9 smoke test used a temporary process-level `CRON_SECRET` and did not print the value.
- The job endpoint rejects missing or invalid authorization.

`.env.example` contains placeholders only. Real secrets must stay in local env files and must not be committed.

Phase 3.5 env audit confirmed these variables are consistently documented and referenced. The local `.env` used during the audit had `DATABASE_URL`, `DIRECT_URL`, and `AUTH_SECRET` configured; Stripe runtime variables still need real local values before testing live Checkout, Portal, or webhooks.

## Validation

- `npx prisma validate` passes.
- `npx prisma generate` passes.
- `npx prisma migrate dev --name init` created and applied the initial migration.
- `npx prisma migrate deploy` applied the billing foundation migration.
- `npx prisma migrate status` reports the database schema is up to date.
- `npm run typecheck` passes.
- `npm run lint` passes.
- `npm run build` passes.

Phase 3.5 validation passed:

- `npx prisma validate`
- `npx prisma generate`
- `npx prisma migrate status`
- `npm run typecheck`
- `npm run lint`
- `npm run build`

Phase 4 validation passed:

- `npx prisma validate`
- `npx prisma generate`
- `npx prisma migrate dev --name staff_services`
- `npx prisma migrate status`
- `npm run typecheck`
- `npm run lint`
- `npm run build`

Phase 5 validation passed:

- `npx prisma validate`
- `npx prisma generate`
- `npx prisma migrate dev --name booking_hours_availability`
- `npx prisma migrate status`
- `npm run typecheck`
- `npm run lint`
- `npm run build`

Phase 6 validation passed:

- `npx prisma validate`
- `npx prisma generate`
- `npx prisma migrate dev --name public_booking`
- `npx prisma migrate status`
- `npm run typecheck`
- `npm run lint`
- `npm run build`

Phase 7 validation passed:

- `npx prisma validate`
- `npx prisma generate`
- `npx prisma migrate status`
- `npm run typecheck`
- `npm run lint`
- `npm run build`

Phase 8 validation passed:

- `npx prisma validate`
- `npx prisma generate`
- `npx prisma migrate dev --name whatsapp_foundation`
- `npx prisma migrate status`
- `npm run typecheck`
- `npm run lint`
- `npm run build`

Phase 8.5 validation passed:

- `npx prisma validate`
- `npx prisma generate`
- `npx prisma migrate status`
- `npm run typecheck`
- `npm run lint`
- `npm run build`

Phase 9 validation passed:

- `npx prisma validate`
- `npx prisma generate`
- `npx prisma migrate dev --name whatsapp_reminders`
- `npx prisma migrate status`
- `npm run typecheck`
- `npm run lint`
- `npm run build`

Phase 9.5 validation passed:

- `npx prisma validate`
- `npx prisma generate`
- `npx prisma migrate status`
- `npm run typecheck`
- `npm run lint`
- `npm run build`

## Smoke Test

Auth/onboarding smoke test passed against the configured Supabase database.

Verified:

- User can sign up.
- Duplicate email is rejected safely.
- User can sign in.
- Wrong password is rejected safely.
- Authenticated user without a business is redirected to `/onboarding/business`.
- Business onboarding accepts valid business name, normalized booking slug, and phone number.
- Duplicate booking slug is rejected safely.
- Invalid booking slug is rejected safely.
- After onboarding, user can access `/dashboard`.
- Sign out works.
- Signed-out user cannot access `/dashboard`.

Phase 4 database smoke test passed against the configured Supabase database.

Verified:

- Staff can be created.
- Service can be created.
- Staff can be assigned to a service.
- Staff can be updated.
- Service can be updated.
- Staff can be deactivated.
- Service can be deactivated.
- Cross-business staff and service updates are blocked by business-scoped ownership checks.

Browser click-through smoke testing was not completed because the in-app browser connector was unavailable in this environment.

Phase 5 database and slot-helper smoke tests passed.

Verified:

- Business weekly booking hours can be saved.
- Staff weekly availability can be saved.
- Cross-business booking hour updates are blocked by business-scoped ownership checks.
- Cross-business staff availability updates are blocked by business-scoped ownership checks.
- Slot preview produces times inside both the business hour window and staff availability window.
- Closed business days produce no slots.
- Unavailable staff days produce no slots.
- Services longer than the available window produce no slots.

Phase 6 database, route, and booking-rule smoke tests passed.

Verified:

- Public booking page loads by business slug.
- Invalid booking slug returns a safe not-found state.
- Inactive services are hidden.
- Inactive staff are hidden.
- Only staff assigned to the selected service appear.
- Valid booking creates `Client` and `Appointment` records.
- Duplicate/overlapping booking for the same staff/time is rejected by the availability check.
- Invalid staff/service relationship is rejected.
- Closed business day produces no slots.
- Unavailable staff day produces no slots.
- Services longer than the available window produce no slots.
- Monday=`0` and Sunday=`6` project weekday convention is used.

Phase 7 database and route-protection smoke tests passed.

Verified:

- `/dashboard/appointments` redirects signed-out users to `/sign-in`.
- `/dashboard/clients` redirects signed-out users to `/sign-in`.
- Appointment lists are scoped to the authenticated business.
- Appointment cancel action updates only appointments owned by the authenticated business.
- Appointment complete action updates only appointments owned by the authenticated business.
- Appointment no-show action updates only appointments owned by the authenticated business.
- Cross-business appointment update attempts are blocked by business-scoped ownership checks.
- Client list is scoped to the authenticated business.
- Client appointment counts are computed from that business's appointments.
- Dashboard overview reads real appointment data.
- Public booking data model still loads after the dashboard changes.

Phase 8 utility, database, route, and webhook smoke tests passed.

Verified:

- WhatsApp phone normalization accepts formatted phone numbers and rejects invalid phone values.
- `wa.me` links are generated safely with prefilled confirmation text.
- Appointment page still requires authentication.
- Appointment page shows `Open WhatsApp` for appointments with valid phone numbers.
- Invalid or missing phone values produce no `wa.me` link.
- Settings page renders the WhatsApp section.
- Public booking page still loads after WhatsApp changes.
- WhatsApp webhook GET verification returns the challenge for the configured verify token.
- WhatsApp webhook GET verification rejects an invalid verify token.
- WhatsApp Business fields and `MessageTemplate` records can be stored.
- No automatic reminder was sent.

Phase 8.5 route, UI, and ownership smoke tests passed.

Verified:

- `/dashboard/appointments` redirects signed-out users to `/sign-in`.
- Appointment page still shows the manual `Open WhatsApp` fallback when a phone number is valid.
- Invalid customer phone values show the safe `WhatsApp unavailable` state.
- Without an active approved confirmation template, the appointment page shows `API send not ready` instead of a send button.
- Settings page renders WhatsApp status using app-level sender configuration.
- Public booking page still loads after the manual send foundation changes.
- Manual send ownership lookup is scoped by appointment ID and authenticated business ID.
- Cross-business appointment lookup for manual send returns no record.
- No automatic confirmation or reminder was sent.

Phase 9 database, public booking, dispatcher, and route smoke tests passed.

Verified:

- Public booking still creates an appointment.
- Public booking creates `BOOKING_CONFIRMATION`, `APPOINTMENT_REMINDER_24H`, and `APPOINTMENT_REMINDER_2H` `MessageLog` rows for a future appointment.
- Confirmed appointments remove the booked public slot.
- Duplicate booking attempts for the same staff/time do not create another appointment or message-log set.
- Dispatcher rejects missing `CRON_SECRET` authorization.
- Dispatcher rejects invalid `CRON_SECRET` authorization.
- Dispatcher processes due pending messages with valid authorization.
- Dispatcher marks canceled-appointment messages as `SKIPPED`.
- Dispatcher marks missing-template messages as `SKIPPED`.
- Future scheduled confirmation/reminder logs remain `PENDING`.
- Appointments page still requires authentication.
- Appointments page still shows manual `Open WhatsApp` fallback.
- Appointments page shows compact automatic message statuses.
- Settings page shows template readiness.

Live WhatsApp API success was not tested because there was no controlled approved Meta template/test recipient for a real send in this smoke run.

Phase 9.5 HTTP/database MVP smoke QA passed for the implemented feature set.

Verified with temporary QA tenants and cleaned-up database records:

- Landing page, sign-up page, and sign-in page render.
- Signed-out dashboard routes redirect to `/sign-in`.
- Authenticated dashboard, staff, services, availability, appointments, clients, billing, settings, and booking-page routes render.
- User A dashboard data does not expose User B booking slug or business data.
- Staff page shows active and inactive staff scoped to the authenticated business.
- Services page shows active and inactive services scoped to the authenticated business.
- Service assignment appears for assigned staff and does not expose another business's staff/services.
- Availability preview returns Monday slots and returns no slots for closed or unavailable days.
- Public booking page loads without login.
- Invalid public booking slug shows the safe not-found state.
- Public booking hides inactive services and inactive staff.
- Public booking `Any available` labels slots with the assigned staff name.
- Existing confirmed appointments remove booked slots from the public booking options.
- Closed business days and unavailable staff days show no bookable slots.
- Appointment dashboard shows client, service, staff, status, note, WhatsApp fallback, and invalid-phone safe state.
- Clients dashboard shows clients created from bookings and does not expose another business's clients.
- Billing page renders the Pro EUR 29/month plan and start-subscription action without rendering errors.
- Settings page renders WhatsApp status.

Manual browser click-through and visual/mobile QA could not be completed because the in-app browser connector was unavailable in this environment. HTTP route rendering and database-backed smoke checks were used instead.

Phase 9.5 rerun after automatic WhatsApp reminders passed for the implemented MVP flow.

Verified with temporary QA tenants and cleaned-up database records:

- Required environment variables were checked with boolean-only output.
- `CRON_SECRET` is missing from the local `.env`/shell, so cron tests used a temporary process-level value.
- Landing, sign-up, and sign-in pages render.
- Signed-out dashboard routes redirect to `/sign-in`.
- Authenticated dashboard, staff, services, availability, appointments, clients, settings, and billing pages render.
- Staff, services, and availability data are scoped to the authenticated business.
- Public booking loads without login.
- Invalid public booking slugs show the safe not-found state.
- Inactive staff and inactive services are hidden from public booking.
- Closed days and unavailable staff days show no public slots.
- Public booking creates `Appointment` and `Client` records.
- Booking confirmation page shows the correct business, service, staff, date/time, and customer name.
- Empty customer name is rejected safely.
- Invalid customer phone is rejected safely.
- Past time is rejected safely.
- Overlapping/exact duplicate staff/time booking is rejected safely.
- Future booking creates `BOOKING_CONFIRMATION`, `APPOINTMENT_REMINDER_24H`, and `APPOINTMENT_REMINDER_2H` message logs.
- Near booking skips the past 24-hour reminder and creates only applicable message logs.
- Message logs start as `PENDING` for future scheduled messages.
- Duplicate booking did not create duplicate appointment/message-log rows.
- Cron endpoint rejects missing and invalid authorization.
- Cron endpoint accepts valid temporary `CRON_SECRET` authorization.
- Cron endpoint processes due pending logs in a small batch.
- Canceled appointment message is marked `SKIPPED`.
- Missing template message is marked `SKIPPED`.
- Invalid phone message is marked `SKIPPED`.
- Missing WhatsApp sender env marks a due valid-template message `FAILED` with a safe error message and no stack trace.
- Appointments page shows compact message statuses.
- Manual `Open WhatsApp` fallback remains visible.
- Cancel, reconfirm, complete, and no-show appointment actions work.
- Cross-business appointment update via another user's dashboard was not available and the target appointment remained unchanged.
- Confirmed/completed/non-canceled appointments continue to block public booking slots.
- Canceled appointments do not block public booking slots.
- Clients dashboard shows booking-created clients, supports search by name and phone, and remains business-scoped.
- Settings page shows WhatsApp API status and template readiness for confirmation, 24h reminder, 2h reminder, and canceled booking.
- Billing page renders the Pro EUR 29/month plan and safe start-subscription state.
- Dashboard overview renders real booking, staff, services, and availability summary data.

Live WhatsApp API success was not tested because there was no controlled approved Meta template/test recipient. Live Stripe checkout was not run.

## Security Notes

- Passwords are never stored in plain text.
- Password verification uses timing-safe comparison.
- Session cookies are signed, HttpOnly, SameSite `lax`, and Secure in production.
- Session expiration is enforced during session decode.
- Invalid sessions are treated as signed-out sessions.
- Dashboard business access is tied to the authenticated session user.
- The app does not accept `userId` or `businessId` from client forms for dashboard or onboarding ownership.
- Checkout and billing portal actions require the authenticated owner session and do not trust client-provided business IDs.
- Stripe webhook verifies the Stripe signature before processing events.
- Staff and service actions require the authenticated owner session.
- Staff, service, and assignment writes are scoped to the authenticated user's business.
- Staff/service actions do not trust client-provided `businessId` or `userId`.
- Hidden `staffId` and `serviceId` form values are verified against the authenticated business before writes.
- Booking hour and staff availability actions require the authenticated owner session.
- Staff availability updates verify the staff member belongs to the authenticated user's business.
- Slot preview only uses active staff and active services from the authenticated business.
- Public booking does not require customer authentication.
- Public booking validates the business slug, active service, active staff, service/staff assignment, date, slot, customer name, customer phone, and optional note on the server.
- Public booking does not trust hidden `serviceId`, `staffId`, slot, or date values without re-checking business ownership and availability.
- Public booking rejects past times and overlapping non-canceled appointments.
- Appointment dashboard actions require the authenticated owner session.
- Appointment status actions verify the appointment belongs to the authenticated user's business before updating.
- Clients dashboard reads only clients for the authenticated user's business.
- WhatsApp appointment links are generated from business-scoped appointment reads.
- WhatsApp Cloud API utility returns safe errors and does not expose provider stack traces.
- Manual WhatsApp confirmation action requires the authenticated owner session.
- Manual WhatsApp confirmation action verifies the appointment belongs to the authenticated user's business.
- Manual WhatsApp confirmation action rebuilds the message server-side and does not trust client-provided business, client, service, staff, or message content.
- Manual WhatsApp confirmation action requires a valid customer phone number, app-level sender env, and an active `BOOKING_CONFIRMATION` provider template.
- Automatic WhatsApp dispatch requires `Authorization: Bearer CRON_SECRET`.
- Automatic WhatsApp dispatch locks due rows by moving `PENDING` messages to `SENDING` before sending.
- Automatic WhatsApp dispatch rechecks appointment status, client phone, active template, provider template name, and app-level sender config at send time.
- Automatic WhatsApp dispatch stores safe provider status fields only and does not store message bodies.
- WhatsApp webhook POST currently accepts valid JSON but does not process inbound messages or statuses.
- WhatsApp webhook signature verification is not implemented yet and remains required before production webhook processing.

## Stripe Billing

- Plan: Pro — EUR 29/month.
- Trial: 14 days, using the existing business trial end date when checkout starts during the trial.
- Checkout action creates or reuses a Stripe customer for the authenticated business owner.
- Checkout action uses `STRIPE_PRICE_ID`, subscription mode, and success/cancel URLs based on `NEXT_PUBLIC_APP_URL`.
- Checkout action avoids creating another Checkout session for businesses that already have an active or trialing Stripe subscription.
- Checkout metadata includes `userId` and `businessId`.
- Billing portal action opens only when the business already has a Stripe customer.
- Billing portal return URL is based on `NEXT_PUBLIC_APP_URL`.
- Webhook endpoint added at `/api/stripe/webhook`.
- Webhook processing uses the raw request body and rejects missing or invalid Stripe signatures.
- Webhook business updates are matched through metadata, Stripe customer ID, or Stripe subscription ID without overwriting unrelated businesses when IDs conflict.
- Webhook events handled:
  - `checkout.session.completed`
  - `customer.subscription.created`
  - `customer.subscription.updated`
  - `customer.subscription.deleted`
  - `invoice.payment_failed`
- Billing UI at `/dashboard/billing` shows:
  - current plan
  - trial/subscription status
  - trial end date
  - current period end date when available
  - checkout button
  - billing portal button when a Stripe customer exists

## Staff And Services

- `/dashboard/staff` now lists real staff for the authenticated business.
- Staff owners can add, edit, reactivate, and deactivate staff.
- Staff entries show active/inactive state and assigned services.
- `/dashboard/services` now lists real services for the authenticated business.
- Service owners can add, edit, reactivate, and deactivate services.
- Services show duration, price, status, and assigned staff.
- Staff can be assigned to or removed from services.
- Prices are shown to owners in EUR and stored as cents.
- Dashboard overview now shows active staff and active services counts.

## Booking Hours And Availability

- `/dashboard/availability` added to the owner dashboard and sidebar.
- Business owners can save weekly booking hours for Monday through Sunday.
- Staff availability can be edited per active staff member.
- Weekday convention is `0` = Monday through `6` = Sunday.
- Times are stored as minutes from midnight.
- Validation enforces valid weekdays, valid minute ranges, and start time before end time when open or available.
- Slot preview lets owners choose active service, active staff member, and weekday.
- Slot preview returns possible start times only; existing appointments are not considered because appointment records do not exist yet.
- Dashboard overview now shows whether booking hours are set and how many active staff have availability saved.

## Public Booking

- `/book/[businessSlug]` added for customers.
- Public booking loads businesses by booking slug.
- Missing slugs show a clean not-found state instead of exposing technical errors.
- Customers can choose an active service, choose assigned staff or `Any available`, choose a date, choose a slot, and enter name, phone, and an optional note.
- Available slots are generated from business booking hours, staff availability, service duration, and existing non-canceled appointments.
- `Any available` shows slots with the concrete staff member attached to each slot.
- `/book/[businessSlug]/confirmed` shows a simple booking confirmation with business, service, staff, time, and customer name.
- Dashboard overview now shows upcoming confirmed public booking count.

## Appointments And Clients

- `/dashboard/appointments` now lists real appointments for the authenticated business.
- Appointment list shows client name, phone, service, staff, date/time, status, and customer note.
- Appointment filters added:
  - upcoming
  - past
  - canceled
  - all
- Appointment status actions added:
  - cancel
  - mark completed
  - mark no-show
  - reconfirm canceled appointments
- Status transitions are intentionally small:
  - `CONFIRMED` can become `CANCELED`, `COMPLETED`, or `NO_SHOW`.
  - `CANCELED` can become `CONFIRMED`.
  - `COMPLETED` and `NO_SHOW` are treated as final in the dashboard.
- `/dashboard/clients` now lists real clients for the authenticated business.
- Clients dashboard shows name, phone, email, total appointments, last appointment date, and next appointment date.
- Clients dashboard supports simple search by name or phone.
- Dashboard overview now shows real today's appointments, recent bookings, upcoming count, and no-show count.

## WhatsApp Foundation

- Appointment cards now show `Open WhatsApp` when the client phone number can be normalized.
- `Open WhatsApp` uses a `wa.me` link with prefilled booking confirmation text.
- Invalid or missing client phone numbers show a safe unavailable state instead of a broken link.
- MVP sender strategy uses app-level WhatsApp Cloud API env vars:
  - `WHATSAPP_ACCESS_TOKEN`
  - `WHATSAPP_PHONE_NUMBER_ID`
  - `WHATSAPP_GRAPH_API_VERSION`
  - `WHATSAPP_VERIFY_TOKEN`
- Shops do not paste Meta tokens into the product during the MVP.
- Per-business WhatsApp onboarding and encrypted provider token storage are post-MVP.
- Manual API confirmation sending exists only when app-level sender env is configured and the business has an active `BOOKING_CONFIRMATION` template with a provider template name.
- Manual API confirmation sending uses a server-built template payload.
- If API env or template setup is missing, the UI keeps the manual `wa.me` fallback available.
- Phase 8.5 confirmed WhatsApp app-level env presence with boolean-only checks and did not print secret values.
- Live manual API sending was not executed because there was no controlled WhatsApp test recipient and approved template in the smoke test.
- Automatic scheduling creates message logs after public booking:
  - immediate booking confirmation
  - 24-hour reminder when the scheduled time is in the future
  - 2-hour reminder when the scheduled time is in the future
- Automatic scheduling skips canceled appointments and does not schedule reminders in the past.
- Automatic scheduling is idempotent through the unique appointment/type constraint.
- Public booking does not fail if automatic message scheduling fails.
- Automatic dispatch runs through `/api/jobs/whatsapp-reminders`.
- The job endpoint processes due `PENDING` messages in small batches.
- The job endpoint sets messages to `SENDING` before dispatch to reduce duplicate sends.
- The job endpoint marks messages `SENT`, `FAILED`, or `SKIPPED`.
- Automatic sends require active approved Meta templates with `providerTemplateName`.
- Automatic sends do not use freeform WhatsApp text.
- Booking confirmation page now notes that the business may contact the customer on WhatsApp.
- Settings page includes a simple WhatsApp section:
  - manual fallback status
  - app-level API configured/not configured status
  - business WhatsApp phone display
  - post-MVP business provider setup display
- WhatsApp utility layer added:
  - environment parsing
  - Cloud API client scaffold
  - phone normalization
  - `wa.me` link builder
  - booking confirmation message builder
  - template payload builder
- WhatsApp webhook endpoint added at `/api/whatsapp/webhook`.
- Webhook GET verification supports Meta challenge validation using `WHATSAPP_VERIFY_TOKEN`.
- Webhook POST accepts JSON safely but intentionally does not process payloads yet.
- Cloud API manual confirmation sending is available from the UI only when env and approved-template configuration are present.
- Access token storage is represented by `whatsappAccessTokenEncrypted`, but encryption is not implemented yet and plaintext tokens are not stored.
- Reminder templates are represented by `MessageTemplateType`, but Meta template approval is not assumed.
- `MessageLog` prevents duplicate automatic message scheduling and stores dispatch state.

## Conflict Prevention

- Booking creation checks for overlapping non-canceled appointments before creating a new appointment.
- The overlap check uses `existing.startsAt < new.endsAt AND existing.endsAt > new.startsAt`.
- The appointment table has a unique staff/start-time constraint to prevent exact duplicate start times.
- Full race-condition prevention for arbitrary overlapping intervals is not complete yet because PostgreSQL exclusion constraints were not added in Phase 6.

## Date And Time Notes

- Public booking uses the project weekday convention where Monday is `0` and Sunday is `6`.
- JavaScript `Date.getDay()` is not used directly for project weekday conversion.
- Appointment start/end timestamps are stored as UTC `DateTime` values.
- As of Phase 11.6, public booking selected date/slot values are interpreted in the business timezone before UTC storage.
- As of Phase 11.6, dashboard appointment displays, public confirmation displays, client date summaries, and WhatsApp message text use the business timezone.

## Stripe Testing Notes

- Stripe webhook signature verification is implemented.
- Live webhook delivery was not tested because Stripe CLI was not available in this environment.
- Live Checkout and Billing Portal redirects were not tested because local Stripe runtime env values were not configured during the Phase 3.5 audit.
- Phase 9.5 did not run real paid checkout. Billing page rendering was verified only.

## Phase 9.5 QA Notes

- No code fixes were required during Phase 9.5.
- One transient dev-server 404 occurred on the first `/dashboard/settings` request; the route returned 200 on rerun and no code change was needed.
- The first production build attempt failed while the dev server was still running with stale `.next` chunks for `/dashboard/settings`; after stopping the dev server, `npm run build` passed cleanly.
- Phase 9 later filled the previously identified reminder gap with message logs, scheduling, and a cron-protected dispatcher.
- Phase 9.5 rerun after Phase 9 found no confirmed app-code bugs requiring fixes.
- Browser visual/mobile QA remains pending because the in-app browser connector was unavailable.
- Local `CRON_SECRET` remains missing and should be added to real deployment/runtime env before scheduling external cron.
- Live WhatsApp send remains manually untested without an approved template/test recipient.
- Live Stripe checkout remains manually untested because no paid checkout was approved.
- The implemented MVP flow is ready for Phase 10 Google Calendar integration with the known live-provider test gaps documented.

## Phase 10 Google Calendar Foundation

- Phase 10 is complete.
- Added calendar helpers for:
  - Google Calendar event links.
  - `.ics` calendar content.
  - shared calendar appointment formatting.
- Public booking confirmations now show:
  - "Add to Google Calendar"
  - "Download .ics"
- Dashboard appointment cards now show:
  - "Add to Google Calendar"
  - "Download .ics"
- Added protected dashboard ICS route:
  - `/api/calendar/appointment/[appointmentId]/ics`
  - requires authenticated business owner access
  - verifies the appointment belongs to the authenticated business
- Added public confirmation ICS route:
  - `/api/calendar/public/[publicToken]/ics`
  - uses the public confirmation token instead of internal appointment IDs
  - returns safe not-found responses for invalid tokens
- Added `Appointment.publicToken` as a nullable unique field for customer confirmation and public ICS access.
- New public bookings generate hex-only public tokens.
- Existing underscore-containing tokens are percent-encoded in generated public `.ics` links.
- Public booking creation redirects to `/book/[businessSlug]/confirmed?token=...` instead of exposing appointment IDs.
- Settings page now shows a simple Google Calendar section:
  - calendar links available
  - OAuth sync not connected yet
- Google Calendar links and ICS files include:
  - business name
  - service name
  - staff name
  - appointment start/end time
  - customer name
  - optional customer note
- No Google OAuth tokens, Calendar API credentials, or provider secrets were added.

## Phase 10 Migration Status

- Migration `20260606000000_calendar_foundation` was created and applied.
- The migration adds nullable unique `Appointment.publicToken`.
- `npx prisma migrate dev --name calendar_foundation` was blocked by Prisma's non-interactive guard, so the SQL migration was created explicitly and applied with `npx prisma migrate deploy`.
- `npx prisma migrate status` reports the database schema is up to date.

## Phase 10 Validation And Smoke Test

- `npx prisma validate`: passed.
- `npx prisma generate`: passed.
- `npx prisma migrate status`: passed.
- `npm run typecheck`: passed.
- `npm run lint`: passed.
- `npm run build`: passed.
- HTTP/database smoke test passed for:
  - landing page render
  - public booking page render
  - token-based public confirmation page render
  - Google Calendar URL containing the expected title, start/end time, and details
  - public ICS download using an encoded confirmation token
  - dashboard ICS download for the authenticated owner
  - signed-out dashboard ICS redirect to sign-in
  - cross-business dashboard ICS blocked with safe 404
  - dashboard appointments page showing calendar actions and existing WhatsApp fallback
  - settings page showing Google Calendar and WhatsApp sections
  - cron job endpoint still rejecting missing authorization
- In-app browser visual QA was attempted, but the browser connector was unavailable in this session. Visual/mobile QA remains pending.

## Phase 10 Date And Time Notes

- Calendar links and ICS files use the stored UTC appointment start/end timestamps.
- `Date.getDay()` was not introduced in Phase 10.
- Phase 11.6 later added `Business.timezone`; calendar helpers now include business timezone context while preserving UTC event instants.
- Future full Google Calendar sync must define business/staff timezone behavior before creating provider events.

## Phase 10.5 Calendar/Public-Token QA

- Phase 10.5 QA is complete.
- No code fixes were required.
- Files reviewed:
  - `prisma/schema.prisma`
  - `prisma/migrations/20260606000000_calendar_foundation/migration.sql`
  - `lib/calendar/format.ts`
  - `lib/calendar/google-links.ts`
  - `lib/calendar/ics.ts`
  - `lib/calendar/appointment.ts`
  - `app/book/[businessSlug]/actions.ts`
  - `app/book/[businessSlug]/confirmed/page.tsx`
  - `app/api/calendar/public/[publicToken]/ics/route.ts`
  - `app/api/calendar/appointment/[appointmentId]/ics/route.ts`
  - `app/dashboard/appointments/page.tsx`
  - `app/dashboard/settings/page.tsx`
  - `docs/CURRENT_STATE.md`
  - `docs/DECISIONS.md`
- Public token security result:
  - New public bookings create `Appointment.publicToken`.
  - Public tokens are generated with `crypto.randomBytes(24).toString("hex")`.
  - Public tokens are 48-character random hex values.
  - Public tokens are not derived from appointment ID, business slug, phone, timestamp, or customer data.
  - `Appointment.publicToken` has a unique database index.
  - Public confirmation pages use `token` and do not expose internal appointment IDs.
  - Public ICS downloads use only `publicToken`.
  - Invalid public tokens return safe 404 responses.
  - Missing confirmation tokens show a safe "Booking confirmation not found" state.
  - Historical appointments without `publicToken` are not public-confirmation accessible and do not leak through the public ICS route.
- Calendar and ICS result:
  - Google Calendar links contain expected appointment title, UTC start/end, and details.
  - Public ICS includes expected `DTSTART`, `DTEND`, `SUMMARY`, and `DESCRIPTION`.
  - Dashboard owner ICS includes expected appointment details.
  - Dashboard ICS requires a signed-in user.
  - Cross-business dashboard ICS returns safe 404.
  - Signed-out dashboard ICS redirects to sign-in.
- Regression smoke result:
  - Real public booking over HTTP created an appointment.
  - Real public booking created a client.
  - Real public booking scheduled `BOOKING_CONFIRMATION`, `APPOINTMENT_REMINDER_24H`, and `APPOINTMENT_REMINDER_2H` `MessageLog` rows.
  - Appointment dashboard still shows message status and calendar actions.
  - Clients, billing, staff, services, availability, and settings pages render for an authenticated owner.
  - WhatsApp cron endpoint still rejects missing authorization with 401.
- Date/time result:
  - Calendar helpers use stored UTC `startsAt` and `endsAt`.
  - No `Date.getDay()` weekday-convention bug was introduced.
  - Phase 11.6 later added business timezone modeling for public booking conversion and display formatting.
- Visual/mobile QA:
  - In-app browser connector remained unavailable (`iab` unavailable).
  - Full visual/mobile QA remains pending and should be part of launch polish.
- Recommendation:
  - Phase 10.5 found no blocker for Phase 11.
  - Proceed to Phase 11 deployment and launch polish, with visual/mobile QA and live provider checks still pending.

## Intentionally Unbuilt

- Full Google Calendar OAuth sync.
- Two-way calendar sync.
- Google Calendar busy-time import.
- Staff calendar OAuth.
- Appointment creation from the dashboard.
- Appointment rescheduling.
- Full appointment editing.
- Manual client creation.
- Client editing.
- Advanced CRM features.
- Business closures.
- Staff time off.
- WhatsApp retry system.
- WhatsApp delivery logs.
- WhatsApp inbound message handling.
- WhatsApp webhook signature verification.
- Admin dashboard.
- Role/team management.
- Invoices, payment logs, usage records, and complex billing history.

Phase 3 intentionally did not add hard app-wide billing lockout yet. The access helper exists for future gating.

Phase 3.5 did not start Phase 4.

Phase 4 did not add appointment creation, public booking, availability, booking hours, WhatsApp, Google Calendar, reminders, clients CRUD, admin dashboards, or role/team management.

Phase 5 did not add appointment creation, public booking, client records, WhatsApp, Google Calendar, reminders, payment changes, admin dashboards, or role/team management.

Phase 6 did not add appointment dashboard management, clients CRUD, WhatsApp, Google Calendar, reminders, payments, admin dashboards, or role/team management.

Phase 7 did not add WhatsApp, Google Calendar, reminders, payments, appointment rescheduling, dashboard appointment creation, manual client creation, advanced CRM, admin dashboards, or role/team management.

Phase 8 did not add automatic reminders, background jobs, cron, Google Calendar, email, appointment rescheduling, payments, advanced automation settings, admin dashboards, or role/team management.

Phase 8.5 did not add automatic 24-hour or 2-hour reminders, background jobs, cron, Google Calendar, email, appointment rescheduling, payments, delivery logs, inbound WhatsApp processing, admin dashboards, or role/team management.

Phase 9.5 did not add Google Calendar, new product features, automatic reminders, background jobs, cron, appointment rescheduling, payments, admin dashboards, role/team management, or redesign work.

Phase 9 did not add Google Calendar, email, appointment rescheduling, payments, advanced CRM, chatbot behavior, role/team management, admin dashboards, retry queues, delivery tracking, or inbound WhatsApp processing.

Phase 9.5 rerun did not add Google Calendar, new product features, redesign work, payment expansion, chatbot/inbound WhatsApp behavior, admin dashboards, role/team management, or advanced CRM.

Phase 10 did not add full Google OAuth sync, two-way calendar sync, busy-time import, staff calendar OAuth, rescheduling, email, payments, advanced CRM, chatbot/inbound WhatsApp behavior, admin dashboards, or role/team management.

Phase 10.5 did not add Google OAuth sync, busy-time import, rescheduling, email, payments, new product features, redesign work, admin dashboards, or role/team management.

Phase 11 did not add new product features, Google OAuth sync, busy-time import, rescheduling, email, payments, advanced CRM, chatbot/inbound WhatsApp behavior, role/team management, admin dashboards, or a large redesign.

Phase 11.5 did not add new product features, redesign work, post-MVP work, Google OAuth sync, rescheduling, advanced CRM, role/team management, or admin dashboards.

Phase 11.6 did not add new product features, redesign work, Google OAuth sync, rescheduling, advanced CRM, role/team management, admin dashboards, complex multi-timezone scheduling, or staff-specific timezones.

Phase 11.65 did not add new product features, redesign work, WhatsApp provider strategy changes, booking flow scope changes, Google OAuth sync, rescheduling, advanced CRM, role/team management, or admin dashboards.

Phase 11.7 did not add new product features, redesign work, Google OAuth sync, rescheduling, advanced CRM, role/team management, admin dashboards, or post-MVP scope.

## Phase 11 Deployment And Launch Polish

- Added `docs/DEPLOYMENT.md`.
- Deployment documentation covers:
  - Supabase setup
  - `DATABASE_URL` and `DIRECT_URL`
  - Vercel environment variables
  - production migration command
  - Stripe setup and webhooks
  - WhatsApp setup and webhook verification
  - reminder cron setup
  - production smoke tests
  - rollback notes
  - secrets rotation
  - known limitations
- Added centralized environment readiness helper.
- Added protected health route:
  - `GET /api/health`
  - requires `Authorization: Bearer CRON_SECRET`
  - returns safe booleans only
  - checks database connectivity
- Updated owner-facing copy to avoid over-promising full Google Calendar sync.
- Updated settings copy to avoid exposing provider/admin complexity to shop owners.
- Updated `.env.example` placeholders for Stripe and WhatsApp values.
- Reviewed Vercel readiness:
  - App Router build passes.
  - Stripe webhook uses raw request text and verifies Stripe signature.
  - WhatsApp webhook GET verification works with `WHATSAPP_VERIFY_TOKEN`.
  - WhatsApp POST remains limited and safe.
  - Cron endpoint requires bearer auth.
  - `NEXT_PUBLIC_APP_URL` is used for Stripe checkout and billing portal return URLs.
- Security review result:
  - Dashboard routes use `requireBusiness`.
  - Session cookie is HttpOnly, SameSite Lax, Secure in production, and signed.
  - Staff, services, availability, appointments, clients, billing, and dashboard ICS are business-scoped.
  - Public booking requires no login and shows only active staff/services.
  - Public confirmation uses `publicToken`.
  - Stripe webhook verifies signatures.
  - Cron endpoint requires `CRON_SECRET`.
  - `.env` files are ignored and `.env.example` contains placeholders only.
- Visual/mobile QA:
  - Browser connector remained unavailable.
  - Visual/mobile QA is still pending and is a launch follow-up.
- Provider manual tests:
  - Stripe live checkout remains pending unless explicitly approved.
  - WhatsApp live send remains pending until approved templates/test recipient are configured.
  - Google Calendar manual link/ICS behavior was previously HTTP/database tested; full OAuth is intentionally not built.
- Phase 11 validation passed:
  - `npx prisma validate`
  - `npx prisma generate`
  - `npx prisma migrate status`
  - `npm run typecheck`
  - `npm run lint`
  - `npm run build`
- Phase 11 smoke test passed:
  - required env vars were checked with booleans only
  - `/api/health` rejects missing authorization
  - `/api/health` returns ready with a valid bearer token
  - database readiness returned true
  - landing, sign-up, and sign-in render
  - signed-out dashboard redirects to `/sign-in`
  - authenticated dashboard, staff, services, availability, appointments, clients, billing, and settings pages render
  - public booking page renders
  - invalid booking slug shows a safe public state
  - WhatsApp reminder cron endpoint rejects missing authorization

## Phase 11.5 Production-Like Deployment Smoke Test And Launch Blocker Audit

- Reviewed production deployment readiness files:
  - `.env.example`
  - `.gitignore`
  - `docs/DEPLOYMENT.md`
  - `package.json`
  - `next.config.ts`
  - `prisma.config.ts`
  - `app/api/health/route.ts`
  - `app/api/stripe/webhook/route.ts`
  - `app/api/whatsapp/webhook/route.ts`
  - `app/api/jobs/whatsapp-reminders/route.ts`
  - calendar ICS routes
  - public booking confirmation route
  - dashboard appointments and settings pages
- Environment audit:
  - `.env.example` contains placeholder-only values for all required Core, Stripe, WhatsApp, and Jobs variables.
  - `.env`, `.env.local`, and `.env.*.local` are gitignored.
  - Local `.env` was checked with boolean-only output and all required variables were present.
  - Production and staging values must be configured in Vercel environment settings, not committed.
- Deployment documentation updates:
  - Added a production environment checklist.
  - Added Vercel readiness checks.
  - Expanded the post-deploy production smoke test.
  - Expanded Stripe, WhatsApp, cron, and visual/mobile checklists.
- Vercel readiness result:
  - `package.json` has validation/build scripts.
  - `next.config.ts` has no deployment-blocking custom configuration.
  - Prisma CLI uses `DIRECT_URL` through `prisma.config.ts`.
  - Production migration command remains `npx prisma migrate deploy`.
  - No production migration flow should use `prisma migrate dev`.
  - Public links and provider return URLs are driven by `NEXT_PUBLIC_APP_URL`.
  - Stripe webhook route uses App Router, raw request text, and Stripe signature verification.
  - WhatsApp webhook GET verification is implemented; POST remains intentionally limited.
  - Reminder cron route requires `Authorization: Bearer CRON_SECRET` and uses a limited batch size.
  - Health route requires `Authorization: Bearer CRON_SECRET` and returns safe readiness booleans only.
- Provider checklist status:
  - Stripe checkout/webhook verification remains pending until test-mode Stripe env and webhook forwarding are exercised.
  - WhatsApp live send remains pending until approved Meta templates, provider template names, and a controlled test recipient are ready.
  - Google Calendar links and ICS were previously tested; full Google OAuth sync remains intentionally unbuilt.
- Cron status:
  - Endpoint is documented as `POST /api/jobs/whatsapp-reminders`.
  - Missing or invalid bearer tokens must return `401`.
  - Valid bearer token processes due messages in a limited batch.
  - No retry system exists yet.
- Visual/mobile QA:
  - Browser connector remained unavailable.
  - Full desktop/mobile visual QA remains pending and must be completed before public launch.
- Phase 11.5 validation passed:
  - `npx prisma validate`
  - `npx prisma generate`
  - `npx prisma migrate status`
  - `npm run typecheck`
  - `npm run lint`
  - `npm run build`
- Phase 11.5 HTTP smoke test passed:
  - landing page returned `200`
  - sign-up page returned `200`
  - sign-in page returned `200`
  - signed-out `/dashboard` returned `307` to `/sign-in`
  - invalid public booking slug returned a safe `200` page
  - `/api/health` without authorization returned `401`
  - `/api/health` with valid bearer authorization returned `200`
  - `/api/jobs/whatsapp-reminders` without authorization returned `401`
  - `/api/jobs/whatsapp-reminders` with invalid authorization returned `401`
- Remaining launch blockers:
  - Complete visual/mobile QA.
  - Configure production/staging env vars in Vercel.
  - Configure `CRON_SECRET` in the cron provider.
  - Run Stripe test checkout and webhook verification.
  - Run WhatsApp approved-template send verification.
  - Implement WhatsApp webhook signature verification before processing webhook POST payloads in production.
- Safe for internal testing:
  - Internal production-like deployment.
  - Owner onboarding, staff/services, availability, public booking, appointment/client dashboards, message-log scheduling, calendar links, and billing UI smoke testing.
- Required before public launch:
  - Provider live/test verification.
  - Cron configuration verification.
  - Visual/mobile pass.
- Recommendation:
  - Proceed with internal deployment and production-like smoke testing.
  - Do not public launch until the remaining launch blockers above are cleared.

## Phase 11.6 Business Timezone Correctness Fix

- Added minimal business timezone support:
  - `Business.timezone` field with default `Europe/Istanbul`
  - timezone selection during business onboarding
  - timezone selection in dashboard settings
- Timezone strategy:
  - Appointment `startsAt` and `endsAt` remain stored as UTC `DateTime` values.
  - Customer-selected public booking dates and slot minutes are interpreted in the business timezone before UTC storage.
  - Dashboard appointment displays, public confirmation displays, client date summaries, and WhatsApp message text use the business timezone.
  - Google Calendar links and `.ics` files keep UTC event instants and include the business timezone context.
  - Reminder scheduling remains based on stored UTC `startsAt`, so 24h and 2h reminders stay correct after business-local booking conversion.
- Migration created and applied:
  - `prisma/migrations/20260606171936_business_timezone/migration.sql`
- Smoke test result:
  - Istanbul 09:00 business-local conversion maps to `06:00Z` UTC storage.
  - Runtime database check found 9 businesses with non-empty timezone values and 0 businesses missing timezone.
  - Landing, sign-up, and sign-in routes render.
  - Signed-out onboarding and dashboard routes redirect to `/sign-in`.
  - Invalid public booking slug renders a safe state.
  - Invalid public confirmation token renders a safe state.
  - Health route works with valid bearer authorization.
- Phase 11.6 validation passed:
  - `npx prisma validate`
  - `npx prisma generate`
  - `npx prisma migrate status`
  - `npm run typecheck`
  - `npm run lint`
  - `npm run build`
- Known limitations:
  - Timezone list is intentionally small for MVP.
  - Staff-specific timezones are not supported.
  - Existing appointments are not rewritten; they remain UTC instants and will display according to the business timezone.
- Launch blocker status:
  - The missing business timezone model blocker is fixed for the MVP.
  - Remaining blockers are visual/mobile QA, production env/cron setup, Stripe test verification, WhatsApp approved-template send verification, and WhatsApp webhook signature verification.

## Phase 11.65 Phone Number UX And Validation Fix

- Installed package:
  - `libphonenumber-js`
- Added shared phone helpers:
  - supported MVP country list
  - invisible Unicode direction mark cleanup
  - non-breaking/unicode space normalization
  - E.164 normalization
  - display formatting
  - `wa.me` phone formatting
- Supported MVP phone countries:
  - Turkey `+90`
  - Poland `+48`
  - Germany `+49`
  - United Kingdom `+44`
  - United States `+1`
- Storage strategy:
  - Business phone, customer phone, and staff phone are normalized to E.164 where forms save or create records.
  - Example: Turkey `501 609 09 53` stores as `+905016090953`.
  - Existing stored phone values are not bulk migrated or deleted.
  - Existing E.164 values continue to work.
- Forms updated:
  - business onboarding
  - dashboard settings business phone
  - public booking customer phone
  - staff create/edit phone
- WhatsApp behavior:
  - `wa.me` links use normalized digits without the plus sign, for example `https://wa.me/905016090953`.
  - WhatsApp Cloud API send and reminder dispatcher paths validate client phones through the shared E.164 normalizer.
- Validation copy:
  - Invalid phones now use: "Enter a valid phone number for the selected country."
- Smoke test result:
  - Turkey international input `+90 501 609 09 53` normalizes to `+905016090953`.
  - Turkey selected with local input `501 609 09 53` normalizes to `+905016090953`.
  - Poland selected with local input `501 123 456` normalizes to `+48501123456`.
  - Germany selected with local input `170 000 0000` normalizes to `+491700000000`.
  - Letters and too-short numbers are rejected.
  - `wa.me` formatting strips the plus sign to `905016090953`.
- Phase 11.65 validation passed:
  - `npx prisma validate`
  - `npx prisma generate`
  - `npx prisma migrate status`
  - `npm run typecheck`
  - `npm run lint`
  - `npm run build`
- Known limitations:
  - Supported country list is intentionally small for MVP.
  - Existing display-formatted database values are normalized when users edit/save them; no risky bulk phone migration was run.

## Phase 11.7 Internal Vercel Deployment Preparation

- Final local validation passed:
  - `npx prisma validate`
  - `npx prisma generate`
  - `npx prisma migrate status`
  - `npm run typecheck`
  - `npm run lint`
  - `npm run build`
- Git/secrets safety result:
  - `.env` is ignored.
  - `.env.local` is ignored.
  - `.env.*.local` is ignored.
  - `.env.example` contains placeholders only.
  - Secret-pattern scan found 0 obvious provider/database secret-like files outside the real `.env`.
  - All 9 migration SQL files are present.
  - This workspace is not currently a git repository, so tracked/committed status could not be verified locally.
- Phone regression result:
  - Turkey local input `501 609 09 53` normalizes to `+905016090953`.
  - Turkey international input `+90 501 609 09 53` normalizes to `+905016090953`.
  - Poland local input `501 123 456` normalizes to `+48501123456`.
  - Germany local input `170 000 0000` normalizes to `+491700000000`.
  - Letters and too-short numbers are rejected.
  - `wa.me` formatting uses `905016090953`.
  - WhatsApp API/cron validation keeps E.164 `+905016090953`.
- Vercel environment checklist result:
  - `docs/DEPLOYMENT.md` lists all required Core, Stripe, WhatsApp, and Jobs variables.
  - No timezone environment variable is required.
- Deployment checklist updated:
  - push repo to GitHub
  - connect repo to Vercel
  - add env vars in Vercel
  - set `NEXT_PUBLIC_APP_URL` to the deployed URL
  - run `npx prisma migrate deploy`
  - verify `npx prisma migrate status`
  - open deployed URL and run deployed smoke tests
- Deployed smoke checklist updated:
  - core auth/onboarding
  - business setup
  - public booking
  - dashboard behavior
  - health and reminder cron auth
  - security ownership checks
  - Chrome/Safari desktop and mobile/narrow viewport QA
- Remaining public launch blockers:
  - Visual/mobile QA.
  - Production/staging env setup in Vercel.
  - Cron provider configuration.
  - Stripe test checkout/webhook verification.
  - WhatsApp approved-template live send verification.
  - WhatsApp webhook signature verification before processing production POST payloads.
- Recommendation:
  - Ready for internal Vercel deployment.
  - Not ready for public launch until the remaining blockers are cleared.

## Next Step

- Deploy internally to Vercel staging, then run the deployed smoke checklist in `docs/DEPLOYMENT.md`.

## Notes

This file must be updated after every completed phase.
