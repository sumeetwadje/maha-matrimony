# Varmala Backend

Node.js, Express, TypeScript, PostgreSQL and Prisma API for Varmala.

## Local development

```powershell
Copy-Item .env.example .env
npm install
npm run prisma:generate
npm run prisma:push
npm run dev
```

The API runs at `http://localhost:4000/api/v1`.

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
- `POST /api/v1/auth/login` - requires authentication implementation
