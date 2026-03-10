# Specification

## Summary
**Goal:** Build a rental car application called "DriveEasy Rentals" with car browsing, reservation creation, and booking management.

**Planned changes:**
- Define backend Motoko actor with `Car` and `Reservation` data types and CRUD functions: `addCar`, `getCars`, `getAvailableCars`, `createReservation`, `getReservations`, `getReservationsByCustomer`, `cancelReservation`, `updateReservationStatus`
- Seed backend with at least 8 sample cars across Economy, SUV, Luxury, Compact, and Van categories with realistic data
- Build a Car Browsing home page with a responsive grid of car cards, category filter bar, and price sort controls
- Display a full-width hero banner at the top of the Browse Cars page
- Build a Car Detail / Reservation modal showing all car fields plus a reservation form (name, email, pick-up date, return date) with live total price calculation and form validation
- Build a "My Bookings" page where users look up reservations by email, view booking status, and cancel active reservations
- Apply a dark charcoal/slate + amber accent theme site-wide with a sticky navigation bar, spacious card layouts, shadows, and hover transitions
- Use a car placeholder image for cars without an image URL

**User-visible outcome:** Users can browse available rental cars, filter and sort them, make reservations by entering their details and date range, and manage or cancel their bookings via a "My Bookings" page looked up by email.
