# ClientPing Product Spec

## Overview

ClientPing is a simple booking and reminder SaaS for salons, barbers, beauty studios, and small local service businesses.

The core promise is that a business owner can set up a booking page quickly, share the link, receive appointments, and automatically follow up with customers through WhatsApp and Google Calendar.

## Target Customers

- Independent salon owners.
- Barbers and barber shops.
- Beauty studios.
- Nail technicians, lash technicians, brow studios, and similar appointment-based businesses.
- Small local service businesses that need bookings without enterprise scheduling complexity.

These users are often time-constrained and may not be technical. The product should feel practical, obvious, and fast.

## Core User Journeys

### Business Owner Flow

1. Create an account.
2. Start a 14-day free trial.
3. Enter basic business details.
4. Add staff members.
5. Add services, prices, and durations.
6. Set booking hours and availability.
7. Share a public booking link.
8. Receive appointment requests or bookings.
9. Send confirmations and reminders through WhatsApp.
10. Sync appointments to Google Calendar.
11. Continue on the EUR 29/month subscription after the trial.

### Customer Booking Flow

1. Open the business booking link.
2. Choose a service.
3. Choose a staff member if applicable.
4. Pick an available date and time.
5. Enter name and phone number.
6. Confirm the booking.
7. Receive a WhatsApp confirmation.
8. Receive a WhatsApp reminder before the appointment.

## Pricing

- Single plan only.
- 14-day free trial.
- EUR 29/month after trial.
- No pricing tiers in the MVP.
- No add-ons, usage pricing, or enterprise packaging in the MVP.

## MVP Features

- Simple authenticated owner dashboard.
- Business onboarding.
- Staff management.
- Service management with price and duration.
- Booking hours and availability.
- Public booking page.
- Appointment and client records.
- Stripe subscription foundation with trial support.
- WhatsApp Cloud API foundation.
- Automatic WhatsApp confirmations and reminders.
- Google Calendar integration.
- Deployment-ready configuration and launch polish.

## Post-MVP Features

- Appointment rescheduling and cancellation flows.
- More reminder timing options.
- Basic business insights.
- Customer notes and visit history.
- Payment deposits.
- No-show tracking.
- Multi-language support.
- Basic theming for booking pages.
- Limited staff permissions.
- Import/export tools.

## Simple UX Principles

- Use plain language instead of technical terms.
- Keep setup short and guided.
- Avoid exposing API, webhook, billing, or calendar complexity to shop owners.
- Make primary actions obvious: share link, add service, add staff, view appointments.
- Prefer sensible defaults over configuration-heavy screens.
- Design mobile-first for both owners and customers.
- Keep screens focused on one job at a time.
- Avoid dashboard clutter and vanity metrics during the MVP.
