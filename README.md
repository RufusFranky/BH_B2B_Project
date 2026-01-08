# B2B Dealer Portal (Phase 1) — Next.js + Node.js + Postgres

Implements the following Phase 1 requirements:
- Admin-only dealer onboarding (manual creation)
- Dealer activation & credential issuance (email)
- Dealer login/logout with server-side session invalidation
- Password reset + manual change password
- Account status handling (Active/Inactive/Pending)
- Audit logging for all critical events
- Rate limiting for login attempts

## Tech stack
- **UI**: Tailwind CSS + lucide icons + reusable components

- **Web**: Next.js (App Router) + TypeScript
- **API**: Node.js (Express) + TypeScript + Prisma
- **DB**: Postgres
- **Email (dev)**: MailHog (SMTP capture)
- **Docker**: docker-compose for local development

> Deployment target: Azure (container-friendly). This repo ships Dockerfiles and a compose file for dev.

---

## Quick start (Docker Desktop)

1) Copy env templates:
```bash
cp .env.example .env
cp api/.env.example api/.env
cp web/.env.example web/.env
```

2) Start services:
```bash
docker compose up --build
```

3) Initialize DB (first run):
```bash
docker compose exec api npm run prisma:migrate
docker compose exec api npm run prisma:seed
```

4) Open:
- Web: http://localhost:3000
- API: http://localhost:4000/health
- MailHog UI: http://localhost:8025

Default admin credentials are created from `api/.env`:
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`

---

## Key flows

### Admin: Create Dealer
Admin logs in → Admin Panel → Create Dealer.
- Unique Email enforced (inline validation from API error).
- Creates audit log entry.

### Admin: Activate Dealer + Send Credentials
Admin sets dealer status to **Active**:
- Generates temporary password
- Hashes & stores password
- Enforces password change on first login
- Sends email with login link + temp password
- If email fails, activation is rolled back

### Dealer: Login / Logout
- Only **Active** dealers can log in
- Rate limiting applied to login attempts
- Logout revokes server-side session; authenticated pages blocked after logout

### Dealer: Password Reset
- Request reset by email (no account enumeration)
- Single-use token (hashed in DB), expires via config
- Token invalidated after use

---

## Structure
```
.
├─ api/                 # Express API + Prisma
├─ web/                 # Next.js UI
├─ docker-compose.yml   # dev orchestration
```

---

## Notes / Extensions for Azure
- Replace MailHog with your SMTP service (SendGrid, O365, etc.)
- Consider a distributed rate limiter (Redis) when scaling API horizontally
- Use Azure Key Vault for secrets
