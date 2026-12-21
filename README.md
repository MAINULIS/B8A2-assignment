# EventHive – Event Booking API

EventHive is a REST API for creating events and booking tickets. Organizers publish and manage events, and users book tickets with real-time seat tracking. Access is controlled with JWT authentication and role-based authorization.

## Live Deployment

- **Base URL:** https://b8-a2-assignment.vercel.app
- **API prefix:** `/api/v1`
- **Interview video1:** [Watch here](https://drive.google.com/file/d/1sZT8TobbgH8dQIYACabrwOV4NgO1StyV/view?usp=sharing)
- **Interview video2:** [Watch here](https://drive.google.com/file/d/1blPY3NK-ShslqpQGgg8CLfzeeev6sRvV/view?usp=sharing)
- **GitHub repository:** https://github.com/MAINULIS/B8A2-assignment

## Features

- User registration and login with hashed passwords (bcrypt)
- JWT authentication (`Authorization` header, with or without the `Bearer ` prefix)
- Role-based access: `attendee` and `organizer`
- Organizers can create, update and delete only their own events
- Event details include the organizer's info (`id`, `name`, `email`)
- Ticket booking with server-side price calculation
- Seats are reduced on booking and restored on cancellation, with protection against overselling
- Users can view and cancel only their own bookings
- Consistent JSON responses and a global error handler

## Tech Stack

| Area | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express |
| Language | TypeScript |
| Database | PostgreSQL (Neon) with `pg` |
| Auth | JSON Web Token, bcryptjs |
| Deployment | Vercel |

## Project Structure

```
src/
  config/        db.ts, env.ts
  middleware/    auth.middleware.ts, global_error_handler.ts
  utils/         app_error.ts, send_response.ts, user_types.ts
  modules/
    auth/        route, controller, service, interface
    event/       route, controller, service, interface
    booking/     route, controller, service, interface
  app.ts
  server.ts
```

## Setup Instructions

### Prerequisites

- Node.js 18 or later
- A PostgreSQL database (local or a hosted one such as Neon)

### Installation

```bash
# 1. Clone the repository
git clone YOUR_REPOSITORY_LINK
cd YOUR_PROJECT_FOLDER

# 2. Install dependencies
npm install

# 3. Create the environment file
cp .env.example .env
# then fill in the values (see below)

# 4. Run in development
npm run dev
```

The server starts on the port from your `.env` (default `3000`). Tables (`users`, `events`, `bookings`) are created automatically on startup.

### Build and run for production

```bash
npm run build
npm start
```

## Environment Variables

Create a `.env` file in the project root. An example is provided in `.env.example`:

```env
PORT=3000
DB_URL=postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require
JWT_SECRET=replace_with_a_long_random_string
```

| Variable | Description |
|---|---|
| `PORT` | Port the server listens on |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret used to sign and verify tokens |

Generate a strong secret with:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

When deploying to Vercel, add the same variables under **Settings → Environment Variables** and redeploy.

## Database Schema

**users**: `id`, `name`, `email` (unique), `password` (hashed), `role` (`attendee` | `organizer`), `created_at`, `updated_at`

**events**: `id`, `title`, `description`, `category`, `date`, `location`, `total_seats`, `available_seats`, `price`, `organizer_id` (references `users.id`), `created_at`, `updated_at`

**bookings**: `id`, `event_id` (references `events.id`), `attendee_id` (references `users.id`), `tickets_booked`, `total_price`, `status` (`confirmed` | `cancelled`), `created_at`, `updated_at`

## Authentication

Protected endpoints need the token returned by login. Send it in the `Authorization` header:

```
Authorization: Bearer <access_token>
```

The raw form `Authorization: <access_token>` is also accepted.

## Response Format

Every response uses the same shape:

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {}
}
```

Error responses have `success: false` and `data: null`.

## API Endpoints

Base path: `/api/v1`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/signup` | Public | Register a user |
| POST | `/auth/login` | Public | Log in and get a token |
| GET | `/events` | Public | List all events (newest first) |
| GET | `/events/:id` | Public | Get one event with organizer info |
| POST | `/events` | Organizer | Create an event |
| PATCH | `/events/:id` | Organizer (owner) | Update an event |
| DELETE | `/events/:id` | Organizer (owner) | Delete an event |
| POST | `/bookings` | Attendee, Organizer | Book tickets for an event |
| GET | `/bookings` | Logged-in user | List my bookings |
| PATCH | `/bookings/:id/cancel` | Booking owner | Cancel a booking |

---

### Auth

#### Register

`POST /api/v1/auth/signup`

**Body**

```json
{
  "name": "Momin",
  "email": "momin@eventhive.com",
  "password": "123456",
  "role": "organizer"
}
```

`role` is optional (`attendee` or `organizer`, default `attendee`). `password` must be at least 6 characters.

**Success (201)**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Momin",
    "email": "momin@eventhive.com",
    "role": "organizer",
    "created_at": "2026-12-21T10:00:00.000Z",
    "updated_at": "2026-12-21T10:00:00.000Z"
  }
}
```

| Status | Reason |
|---|---|
| 400 | Missing or invalid name, email, password or role |
| 409 | Email already registered |

#### Login

`POST /api/v1/auth/login`

**Body**

```json
{
  "email": "momin@eventhive.com",
  "password": "123456"
}
```

**Success (200)**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": 1,
      "name": "Momin",
      "email": "momin@eventhive.com",
      "role": "organizer"
    }
  }
}
```

| Status | Reason |
|---|---|
| 400 | Email or password missing |
| 401 | Invalid email or password |

---

### Events

#### Get all events

`GET /api/v1/events`

Returns all events, newest first. No authentication needed.

#### Get a single event

`GET /api/v1/events/:id`

**Success (200)**

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 18,
    "title": "TypeScript Masterclass",
    "description": "Deep dive into enterprise TS patterns",
    "category": "tech",
    "date": "2026-12-30T10:00:00.000Z",
    "location": "Rajshahi Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "500.00",
    "organizer": {
      "id": 1,
      "name": "Momin",
      "email": "momin@eventhive.com"
    },
    "created_at": "2026-12-20T06:00:00.000Z",
    "updated_at": "2026-12-20T06:00:00.000Z"
  }
}
```

| Status | Reason |
|---|---|
| 404 | Event not found |

#### Create an event

`POST /api/v1/events`  (organizer only)

**Headers:** `Authorization: Bearer <token>`

**Body**

```json
{
  "title": "TypeScript Masterclass",
  "description": "Deep dive into enterprise TS patterns",
  "category": "tech",
  "date": "2026-12-30T10:00:00Z",
  "location": "Rajshahi Tech Hub",
  "total_seats": 50,
  "price": 500
}
```

Required: `title`, `description`, `category`, `date`, `total_seats`. Optional: `location`, `price` (default `0`), `available_seats` (default `total_seats`). The organizer is taken from the token, so `organizer_id` is never sent.

| Status | Reason |
|---|---|
| 201 | Event created |
| 400 | Validation failure (missing field, invalid date, `total_seats` not a positive integer, negative price) |
| 401 | Missing or invalid token |
| 403 | Caller is not an organizer |

#### Update an event

`PATCH /api/v1/events/:id`  (organizer who owns the event)

**Body** (send at least one)

```json
{
  "title": "Updated title",
  "total_seats": 60,
  "price": 600
}
```

Updatable fields: `title`, `description`, `category`, `date`, `location`, `total_seats`, `price`. Changing `total_seats` adjusts `available_seats` automatically and cannot go below the number of seats already booked.

| Status | Reason |
|---|---|
| 200 | Event updated |
| 400 | No field sent, or invalid values |
| 401 | Missing or invalid token |
| 403 | Not an organizer, or not the owner of this event |
| 404 | Event not found |

#### Delete an event

`DELETE /api/v1/events/:id`  (organizer who owns the event)

**Success (200)**

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

Bookings of the deleted event are removed with it.

| Status | Reason |
|---|---|
| 401 | Missing or invalid token |
| 403 | Not an organizer, or not the owner of this event |
| 404 | Event not found |

---

### Bookings

#### Book tickets

`POST /api/v1/bookings`  (attendee or organizer)

**Headers:** `Authorization: Bearer <token>`

**Body**

```json
{
  "event_id": 18,
  "tickets_booked": 2
}
```

The total price is calculated on the server (`event price × tickets_booked`). An organizer cannot book their own event, but can book other organizers' events.

**Success (201)**

```json
{
  "success": true,
  "message": "Event booked successfully",
  "data": {
    "id": 1,
    "event_id": 18,
    "attendee_id": 5,
    "tickets_booked": 2,
    "total_price": "1000.00",
    "status": "confirmed",
    "created_at": "2026-12-21T10:00:00.000Z",
    "updated_at": "2026-12-21T10:00:00.000Z"
  }
}
```

| Status | Reason |
|---|---|
| 400 | Invalid `event_id` or `tickets_booked`, sold out, or not enough seats |
| 401 | Missing or invalid token |
| 403 | Organizer tried to book their own event |
| 404 | Event not found |

#### Get my bookings

`GET /api/v1/bookings`  (logged-in user)

Returns only the bookings of the user in the token, newest first, with event details.

**Success (200)**

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "tickets_booked": 2,
      "total_price": "1000.00",
      "status": "confirmed",
      "created_at": "2026-12-21T10:00:00.000Z",
      "event": {
        "id": 18,
        "title": "TypeScript Masterclass",
        "category": "tech",
        "date": "2026-12-30T10:00:00.000Z",
        "location": "Rajshahi Tech Hub",
        "price": "500.00"
      }
    }
  ]
}
```

A user with no bookings gets `data: []`.

| Status | Reason |
|---|---|
| 401 | Missing or invalid token |

#### Cancel a booking

`PATCH /api/v1/bookings/:id/cancel`  (owner of the booking)

No body is needed. The booking status becomes `cancelled` and the seats are returned to the event.

| Status | Reason |
|---|---|
| 200 | Booking cancelled |
| 400 | Invalid booking id |
| 401 | Missing or invalid token |
| 403 | Booking belongs to another user |
| 404 | Booking not found |
| 409 | Booking is already cancelled |

---

## HTTP Status Codes

| Code | Meaning |
|---|---|
| 200 | Request succeeded |
| 201 | Resource created |
| 400 | Validation failure |
| 401 | Missing or invalid token |
| 403 | Authenticated, but not allowed |
| 404 | Resource not found |
| 409 | Conflict (for example, email already registered) |
| 500 | Unexpected server error |

## Testing with Postman

1. Register an organizer and an attendee with `POST /auth/register`.
2. Log in and copy `access_token` from the response.
3. Add it to the `Authorization` header of protected requests.
4. Try the cases above: no token (401), attendee creating an event (403), another organizer's event (403), booking your own event (403).

## Author

**Mainul Islam**
GitHub: https://github.com/MAINULIS
