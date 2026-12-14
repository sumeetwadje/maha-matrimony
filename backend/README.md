# Varmala Backend

Node.js, Express, TypeScript, PostgreSQL and Prisma API for Varmala.

## Local development

```powershell
Copy-Item .env.example .env
npm install
npm run prisma:generate
npm run prisma:deploy
npm run prisma:seed
npm run dev
```

The API runs at `http://localhost:4000/api/v1`.

The seed creates:

- Admin: mobile `9999999999`, password `123456`
- Demo member: mobile `8806897405`, password `123456`

Change the seeded credentials in `.env` before using the backend outside local development.

## Docker development

```powershell
docker compose up --build
```

The backend is available at `http://localhost:4000/api/v1`, and PostgreSQL is available at `localhost:5432`.

## Available endpoints

- `GET /api/v1/health`
- `GET /api/v1/health/ready`
- `POST /api/v1/auth/otp/send` - requires OTP provider configuration
- `POST /api/v1/auth/otp/verify` - requires OTP provider configuration
- `POST /api/v1/auth/login` - password login for seeded member/admin accounts
