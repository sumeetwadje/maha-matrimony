# MaharashtraMatrimony

This project was generated with [Angular CLI](https://github.com/angular/angular-cli) version 18.2.7.

## Development server

Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The application will automatically reload if you change any of the source files.

## Internationalization

The application uses TransLoco with shared English and Marathi dictionaries:

- `src/assets/i18n/en.json`
- `src/assets/i18n/mr.json`

The selected language is persisted in browser storage and restored on the next visit.

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory.

## Backend and database

The backend uses Express, Prisma and PostgreSQL.

For Docker-based setup:

```powershell
docker compose -f backend/docker-compose.yml up --build
```

The backend will run migrations, seed the admin/member accounts and listen at `http://localhost:4000/api/v1`.

## Free test deployment

The tested split deployment is:

- Angular static frontend: Cloudflare Pages
- Express API: Render or Railway
- PostgreSQL: Neon

The backend Docker image is deployment-ready. Configure
`DATABASE_URL`, `CORS_ORIGIN`, `JWT_SECRET`, and the account
credentials from `backend/.env.production.example`.

Cloudflare Pages build settings:

- Build command: `npm ci && npm run build`
- Build output directory: `dist/maharashtra-matrimony/browser`
- Runtime API URL: edit `public/runtime-config.js` to point to the hosted
  backend API URL, or replace it in the Pages deployment output.

The backend must expose `/api/v1/health` and receive a PostgreSQL URL with
SSL enabled. Run Prisma migrations before starting:

```powershell
npx prisma migrate deploy
npm run prisma:seed
npm start
```

For test deployments, the seed creates the four test member accounts and
the demo member account. Replace the credentials before broader use.

For local backend setup:

```powershell
Copy-Item backend/.env.example backend/.env
npm run backend:setup
npm run backend:dev
```

The seed creates:

- Admin: mobile `9999999999`, password `123456`
- Demo member: mobile `8806897405`, password `123456`

Change these credentials before deploying.

## Running unit tests

Run `ng test` to execute the unit tests via [Karma](https://karma-runner.github.io).

## Running end-to-end tests

Run `ng e2e` to execute the end-to-end tests via a platform of your choice. To use this command, you need to first add a package that implements end-to-end testing capabilities.

## Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
