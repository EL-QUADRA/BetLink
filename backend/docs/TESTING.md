# BetLink testing guide

## Automated tests

```bash
cd backend
npm test
```

Optional MySQL integration:

```bash
# PowerShell
$env:RUN_DB_TESTS="1"
npm test
```

Requires a reachable MySQL database and configured `backend/.env`.

## Manual checks before public launch

### Setup

- [ ] MySQL reachable (XAMPP local or Railway production)
- [ ] `schema.sql` imported
- [ ] `npm run migrate` applied
- [ ] `JWT_SECRET` set
- [ ] `npm start` healthy at `/api/health`
- [ ] First admin created with `npm run create-admin` (empty marketplace)

### Auth

- [ ] Register / login / logout
- [ ] HTTP-only cookie present after login (browser Application → Cookies)
- [ ] JWT is not present in localStorage (`betlink_token` absent)
- [ ] After refresh, session still works via cookie (`/api/auth/me`)
- [ ] Deactivated user cannot use protected APIs
- [ ] Cross-origin mutating request with cookie is rejected (CSRF/origin guard)

### Marketplace

- [ ] Explore empty state when no listings
- [ ] Publish listing; it appears for other users
- [ ] Favorites / requests empty and populated states
- [ ] Hidden listing not visible to public by ID

### Messaging

- [ ] Start chat from property details
- [ ] Instant delivery without refresh
- [ ] Unread counts and read receipts
- [ ] Typing indicator
- [ ] Online/offline presence
- [ ] Messages survive refresh

### Admin

- [ ] Hide / feature / delete listing
- [ ] Deactivate user (not self)
- [ ] Empty admin tables look intentional

### Uploads

- [ ] Without Cloudinary: clear error on photo upload
- [ ] With Cloudinary: photos stored as HTTPS URLs
