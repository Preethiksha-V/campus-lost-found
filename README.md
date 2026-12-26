# Campus Lost & Found

A web app for reporting, matching and claiming lost items on a university campus, without posting anyone's phone number or email in public. Built around the VIT Vellore campus.

> Student project with sample data. It is not run by, or affiliated with, Vellore Institute of Technology.

![Home page](docs/home.png)

**Stack:** React · Vite · Tailwind CSS · Node.js · Express · MySQL · JWT

## The problem

Lost items usually end up in WhatsApp groups, where the finder shares a phone number and anyone can say "that's mine". Here, a claimant has to describe something only the owner would know. The finder's email is shared only after they accept that proof.

## Features

- **Verified sign-up.** Only VIT email addresses, confirmed with a 6-digit code.
- **Private claims.** Contact details and the storage location stay hidden until a claim is approved.
- **Match suggestions.** Lost and found reports are compared and scored out of 100.
- **Security desk.** Staff track where items are stored and release them only to the approved claimant.
- **Admin console.** Statistics, user management, moderation and an audit log.

| Item page | Security desk |
|---|---|
| ![Item page](docs/item.png) | ![Security desk](docs/security-desk.png) |

### How a claim works

```mermaid
sequenceDiagram
    participant O as Owner
    participant A as App
    participant F as Finder
    F->>A: Report found item
    O->>A: Claim it, with proof of ownership
    A->>F: Show the proof
    F->>A: Approve
    A->>O: Share the finder's email
    O->>F: Meet and collect
```

### How matching works

| Signal | Points |
|---|:---:|
| Same category | 35 |
| Shared words in title and description (Jaccard similarity) | 30 |
| Same location (same zone: 10) | 20 |
| Dates close together, fading to zero at 14 days | 15 |

Matches scoring 45 or more are shown. From 70, the person reporting gets a notification. The weights are hand-picked, not trained.

## Security

- Passwords are hashed with bcrypt, and SQL queries are parameterised.
- Roles are checked on the server for every protected route. Nobody can sign up as an admin, and security staff accounts need an admin's approval.
- Codes last 10 minutes and allow 5 wrong attempts per account. They appear in the API response only in local development with no mail server set.
- The server won't start without a strong `JWT_SECRET`.
- Uploads are limited to JPEG, PNG and WebP under 5 MB.

## Run it

You need Node.js 20.19+ and MySQL 8.

**1. Install**

```bash
git clone https://github.com/Preethiksha-V/campus-lost-found.git
cd campus-lost-found
npm run install:all
```

**2. Configure.** Copy `server/.env.example` to `server/.env`, then set `DATABASE_PASSWORD` and `JWT_SECRET`. Leave the `EMAIL_` settings blank to see codes on screen instead of by email.

**3. Create the database.** This **deletes and recreates** the app's tables in `vit_lost_found`, then adds sample data.

```bash
npm run db:init
```

For 50 more sample items: `npm --prefix server run db:seed-more`

**4. Start**

```bash
npm run dev
```

Open http://localhost:5173. The API runs on http://localhost:5000.

### Demo accounts

All use the password `Password@123`. The login page has buttons for them in development. Delete these accounts before putting the app online.

| Role | Email |
|---|---|
| Student | `21bce1001@vitstudent.ac.in` |
| Student | `22bce2045@vitstudent.ac.in` |
| Faculty | `rajesh.kumar@vit.ac.in` |
| Security staff | `security.ramesh@vit.ac.in` |
| Admin | `admin.portal@vit.ac.in` |

These people are made up.

## Tests

With MySQL running and the database created:

```bash
npm --prefix server test
```

The tests cover sign-up, roles, code limits, privacy, claims and handover. GitHub Actions runs them against MySQL 8 on every push to `main`.

## Limitations

- Login tokens are kept in the browser's local storage. HTTP-only cookies would be safer.
- Uploaded photos are saved on the server's disk, and anyone with the link can open them.
- Matching compares words, not meaning, so "phone" won't match "mobile".
- There are no automated tests for the interface yet.

<details>
<summary><strong>API reference</strong></summary>

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register-request` | Public | Dispatches 6-digit OTP to VIT institutional email |
| `POST` | `/api/auth/register-verify` | Public | Verifies OTP and registers user account |
| `POST` | `/api/auth/login` | Public | Authenticates credentials and returns JWT |
| `POST` | `/api/auth/forgot-password` | Public | Sends password reset OTP |
| `POST` | `/api/auth/reset-password` | Public | Sets new password via OTP verification |
| `GET` | `/api/auth/me` | Authenticated | Fetches profile of current session |
| `GET` | `/api/meta/categories` | Public | Lists active item categories |
| `GET` | `/api/meta/locations` | Public | Lists VIT campus landmarks and zones |
| `GET` | `/api/meta/stats` | Public | Public landing metrics and recent items |
| `GET` | `/api/items` | Public | Filtered, paginated search (Privacy Scrubbed) |
| `GET` | `/api/items/:id` | Public/Auth | Detailed view with unlocked contact if authorized |
| `POST` | `/api/items` | Authenticated | Reports lost/found item with Multer photo upload |
| `PATCH` | `/api/items/:id/status` | Reporter/Staff | Updates status (e.g. ACTIVE, RECOVERED) |
| `GET` | `/api/items/:id/matches` | Authenticated | Returns algorithmic candidate matches |
| `GET` | `/api/items/user/my-reports` | Authenticated | Returns reports filed by current user |
| `POST` | `/api/claims` | Authenticated | Submits proof of ownership contact request |
| `GET` | `/api/claims/my-claims` | Authenticated | User's submitted claims with unlocked contact if approved |
| `GET` | `/api/claims/received` | Authenticated | Claims received on items reported by user |
| `PATCH` | `/api/claims/:id/respond` | Reporter/Staff | Approves or declines claim proof |
| `POST` | `/api/claims/:id/recover` | Reporter/Staff | Finalizes handover and marks item RECOVERED |
| `GET` | `/api/notifications` | Authenticated | Fetches user notifications |
| `PATCH` | `/api/notifications/:id/read` | Authenticated | Marks notification as read |
| `GET` | `/api/security/dashboard` | Security/Admin | Custody inventory and handover records |
| `PATCH` | `/api/security/items/:id/custody` | Security/Admin | Relocates custody storage locker |
| `POST` | `/api/security/items/:id/handover`| Security/Admin | Verifies claimant ID and releases item |
| `GET` | `/api/admin/metrics` | Admin Only | System metrics and chart distribution data |
| `GET` | `/api/admin/users` | Admin Only | Paginated user directory with role filters |
| `PATCH` | `/api/admin/users/:id/status` | Admin Only | Activates or deactivates user accounts |
| `GET` | `/api/admin/audit-logs` | Admin Only | Immutable security event log |

</details>

## Project structure

```
client/      React app
server/      Express API, tests and scripts
database/    Schema and sample data
```

## Author

[Preethikshabala V](https://github.com/Preethiksha-V)
