# ClientPing Architecture

## Stack

- Framework: Next.js App Router.
- Language: TypeScript.
- Styling: Tailwind CSS.
- Database ORM: Prisma.
- Database: PostgreSQL.
- Authentication: Auth suitable for Next.js App Router, with secure session handling.
- Billing: Stripe subscriptions.
- Messaging: WhatsApp Cloud API.
- Calendar: Google Calendar integration.

## Architecture Goals

- Keep the owner-facing UI simple while maintaining production-grade backend boundaries.
- Use typed server-side workflows for business-critical operations.
- Keep integration code isolated from UI components.
- Design data ownership around businesses, staff, services, clients, and appointments.
- Prefer clear, maintainable modules over premature abstraction.

## Data Model Overview

Initial core entities:

- User: Authenticated account owner or future staff user.
- Business: Shop profile, booking slug, contact details, timezone, and subscription state.
- StaffMember: Staff profile attached to a business.
- Service: Bookable service with name, duration, price, and active status.
- AvailabilityRule: Weekly booking hours and staff availability.
- Appointment: Booked time, service, staff member, client, status, and reminder state.
- Client: Customer name, phone number, and appointment history.
- Subscription: Stripe customer, subscription, trial, and billing status.
- WhatsAppMessage: Outbound message tracking, delivery state, and related appointment.
- CalendarConnection: Google account connection and calendar sync metadata.
- CalendarEvent: Mapping between appointments and Google Calendar events.

## Server Actions And API Boundaries

Use server actions for authenticated product workflows where they fit the App Router model:

- Business onboarding.
- Staff creation and updates.
- Service creation and updates.
- Availability management.
- Appointment management from the owner dashboard.

Use API routes or route handlers for external and public boundaries:

- Stripe webhooks.
- WhatsApp Cloud API webhooks.
- Google OAuth callbacks.
- Public booking submission.
- Scheduled reminder execution if triggered by an external scheduler.

Shared rules:

- Validate inputs server-side.
- Authorize access by business ownership or membership.
- Keep database writes in server-side code only.
- Return simple, user-safe errors to the UI.
- Log operational detail server-side without exposing secrets.

## Auth

Authentication must protect all owner dashboard routes. Public booking pages should not require customer accounts.

Auth requirements:

- Secure session cookies.
- Server-side authorization checks.
- Business-scoped access control.
- No secret exposure to client components.
- Future path for staff accounts without requiring advanced permissions in the MVP.

## Stripe Subscription

Billing uses one subscription plan:

- 14-day free trial.
- EUR 29/month after trial.
- No tier switching in the MVP.

Stripe responsibilities:

- Create or connect a Stripe customer for each business.
- Start trial subscription during onboarding or billing setup.
- Store subscription status locally.
- Use webhooks as the source of truth for billing state changes.
- Gate production usage based on active trial or active subscription.

## WhatsApp Cloud API

WhatsApp is planned as a real integration, not a mock-only feature.

Responsibilities:

- Send appointment confirmations.
- Send appointment reminders.
- Track outbound message attempts.
- Handle provider failures gracefully.
- Avoid exposing API setup complexity to shop owners during normal use.

The implementation should isolate WhatsApp provider code behind a service module so message templates and provider behavior do not leak into UI components.

## Google Calendar Integration

Google Calendar is planned as a real integration.

Responsibilities:

- Connect a business owner Google account.
- Create calendar events for appointments.
- Update or cancel calendar events when appointments change.
- Store calendar event IDs for synchronization.
- Handle revoked access and expired tokens safely.

OAuth tokens must be stored securely and never exposed to the client.

## Security Basics

- Validate all incoming data.
- Authorize every business-scoped read and write.
- Store secrets only in environment configuration.
- Never expose Stripe, WhatsApp, Google, database, or auth secrets to the browser.
- Verify webhooks from Stripe and other providers.
- Use least-privilege OAuth scopes where possible.
- Avoid logging personal data unnecessarily.
- Treat phone numbers and customer appointment details as sensitive data.
- Apply rate limiting or abuse protection to public booking endpoints before launch.
