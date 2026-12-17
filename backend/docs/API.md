# BetLink API Reference

Base URL (local): `http://localhost:3000/api`

All successful responses use:

```json
{ "success": true, "message": "...", "data": {} }
```

Errors use:

```json
{ "success": false, "message": "...", "details": [] }
```

Authenticated routes require:

```http
Authorization: Bearer <jwt>
```

---

## Health

### `GET /health`
Public. Checks API + MySQL connectivity.

---

## Auth

### `POST /auth/register`
Body: `{ "name", "email", "password", "phone?" }`  
Returns: `{ user, token }`

### `POST /auth/login`
Body: `{ "email", "password" }`  
Returns: `{ user, token }`

### `GET /auth/me`
Auth required. Returns current user.

### `POST /auth/logout`
Auth required. Client should discard the JWT.

---

## Properties

### `GET /properties`
Public (optional auth).  
Query: `page`, `limit`, `sort` (`newest|oldest|price-low|price-high`), `city`, `minRent`, `maxRent`, `type`, `q`  
If authenticated, the viewer’s own active listings are excluded from the Explore feed.

### `POST /properties/:id/images` (multipart `photos`)
Requires auth + ownership (or admin). Uploads to Cloudinary when configured.

### `GET /properties/featured`
Public (optional auth). Featured/active feed cards.

### `GET /properties/mine`
Auth required. Current user’s listings.

### `GET /properties/:id`
Public. Single property with images, amenities, and owner contact fields.

### `POST /properties`
Auth required. Create listing.

### `PUT /properties/:id`
Auth required. Owner (or admin) update.

### `DELETE /properties/:id`
Auth required. Owner (or admin) delete.

---

## Favorites

### `GET /favorites`
### `POST /favorites/:propertyId`
### `DELETE /favorites/:propertyId`

Auth required.

---

## Rental requests

### `GET /requests`
### `POST /requests` body `{ propertyId, message }`
### `PATCH /requests/:id/status` body `{ status: pending|accepted|declined }`

Auth required. Only the listing owner can change status.

---

## Messages

REST + Socket.IO (`/socket.io`) with JWT/cookie auth.

### `GET /messages`
Conversation list with `lastMessage` and `unreadCount`.
### `GET /messages/:id`
Full conversation history for a participant.
### `POST /messages` body `{ otherUserId, propertyId?, text }`
Start or continue a property-scoped conversation.
### `POST /messages/:id/messages` body `{ text }`
Append a message (REST fallback).
### `POST /messages/:id/read`
Mark inbound messages as read.

Realtime events: `message:send`, `message:new`, `message:read`, `typing:start` / `typing:stop`, `presence:query` / `presence:update`, `conversation:join`.

Auth required.

---

## Profile

### `GET /profile`
### `PUT /profile` body `{ name, email, phone? }`

Auth required.

---

## Contact

### `POST /contact`
Body: `{ name, email, subject, message }`  
Public. Stores the message in MySQL (no email is sent).

---

## Admin

All routes require an admin user (`is_admin = 1`).

### `GET /admin/overview`
### `GET /admin/users`
### `GET /admin/listings`
### `GET /admin/contacts`
### `PATCH /admin/listings/:id/status` body `{ status: active|hidden|rented }`
### `PATCH /admin/listings/:id/featured` body `{ featured: true|false }`
### `DELETE /admin/listings/:id`
### `PATCH /admin/users/:id/active` body `{ isActive: true|false }`

Guards:

- An admin cannot deactivate their own account.
- Hidden listings are returned as 404 to the public property-details endpoint.
