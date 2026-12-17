# BetLink authentication notes

## Browser auth model

1. **HTTP-only cookie** (`betlink_token` by default)  
   Set on login/register, cleared on logout. This is the durable browser session. JavaScript cannot read it.

2. **In-memory JWT (current tab only)**  
   The login/register API still returns `data.token`. The frontend stores that value **only in a JS memory variable** (`BetLinkApi` / `memoryToken`). It is **not** written to `localStorage` or `sessionStorage`. Refreshing the page clears it; the cookie keeps the user signed in.

3. **User profile cache**  
   Non-secret profile fields may be cached in `localStorage` for UI labels only.

### Socket.IO authentication

| Source | How |
|--------|-----|
| Preferred | Browser sends the HTTP-only cookie because the client connects with `withCredentials: true` |
| Same-tab fallback | Optional `auth.token` from the in-memory JWT |
| Server | Verifies JWT, reloads the user from MySQL, rejects missing/invalid/deactivated accounts |

The server **never** trusts a client-supplied user id on socket events. `socket.user` comes only from the verified token/cookie, and conversation actions call `assertParticipant`.

### Why this mix

| Approach | Role here |
|----------|-----------|
| HTTP-only cookie | Survives refresh; reduces XSS token theft vs localStorage JWT |
| In-memory JWT | Lets Socket.IO/API use Bearer in the same tab without persisting the secret |
| No persistent localStorage JWT | XSS cannot steal a long-lived token from storage |

## CSRF / origin

Cookie-authenticated **mutating** `/api/*` requests are checked by `originGuard`:

- Requires `Origin` (or `Referer`) to match this host, `APP_PUBLIC_URL` / `RENDER_EXTERNAL_URL`, or configured `CORS_ORIGIN`
- Bearer-only clients (no auth cookie) are not blocked by the origin guard
- Production also uses `SameSite=Lax` + `Secure` cookies when configured

Same-origin Render hosting (frontend + API together) is the intended deployment.

## Other protections

- bcrypt password hashes (never returned)
- Rate limits on `/api/auth` and general `/api`
- Helmet headers
- Parameterized SQL
- Ownership / admin checks
- Deactivated accounts rejected on every authenticated HTTP and Socket.IO auth path
- Message body length/content validation server-side; UI escapes rendered text
