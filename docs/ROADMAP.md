# ClientPing Roadmap

## Phase 1: Simple UI Shell

- Create the initial app shell.
- Add simple navigation for core owner areas.
- Establish practical, non-technical UI tone.
- No real data integration required yet.

## Phase 2: Auth + Business Onboarding

- Add authentication.
- Protect owner dashboard routes.
- Create business onboarding flow.
- Store basic business profile data.

## Phase 3: Stripe Subscription Foundation

- Add Stripe customer and subscription foundation.
- Support 14-day free trial.
- Support the single EUR 29/month plan.
- Add webhook handling for subscription state.

## Phase 4: Staff + Services

- Add staff management.
- Add services with duration, price, and active status.
- Keep forms simple and fast.

## Phase 5: Booking Hours + Availability

- Add weekly booking hours.
- Add staff availability.
- Prevent bookings outside available times.
- Respect business timezone.

## Phase 6: Public Booking Page

- Add public business booking page.
- Let customers choose service, staff, date, and time.
- Capture customer name and phone number.
- Confirm booking submission clearly.

## Phase 7: Appointments + Clients

- Add appointment records.
- Add client records.
- Show upcoming appointments in the owner dashboard.
- Support basic appointment status changes.

## Phase 8: WhatsApp Cloud API Foundation

- Add WhatsApp Cloud API integration module.
- Configure message sending foundation.
- Track outbound message attempts.
- Prepare confirmation and reminder templates.

## Phase 9: Automatic Confirmations/Reminders

- Send WhatsApp booking confirmations.
- Send scheduled WhatsApp reminders.
- Track reminder status.
- Handle failed message attempts gracefully.

## Phase 10: Google Calendar Foundation

- Add Google Calendar links.
- Add `.ics` calendar downloads.
- Protect dashboard calendar downloads.
- Use public confirmation tokens for customer calendar downloads.
- Keep full Google OAuth sync for post-MVP.

## Phase 11: Deployment + Launch Polish

- Prepare production deployment configuration.
- Verify environment variable requirements.
- Run final build, lint, and typecheck.
- Polish empty states, loading states, and error states.
- Review security basics before launch.
- Document provider setup, cron, smoke tests, rollback, and known limitations.
- Run production-like deployment smoke test and launch blocker audit before public launch.
- Prepare internal Vercel deployment and deployed URL smoke checklist.
