# Database setup (MySQL) — Local dev

This repository uses Drizzle ORM + MySQL in development/production. The steps below get a local MySQL instance running (Docker), create a database, run the Drizzle migrations, and verify connectivity with a quick smoke test.

## 1) Start MySQL (Docker)

Run a local MySQL container. This example creates a database named `novara` and exposes port 3306 on localhost.

```bash
# macOS / Linux
docker run --name novara-mysql \
  -e MYSQL_ROOT_PASSWORD=secret \
  -e MYSQL_DATABASE=novara \
  -p 3306:3306 \
  -d mysql:8.1

# Wait a few seconds for MySQL to initialize
```

If you need a different DB name or credentials adjust the environment variables accordingly.

## 2) Set DATABASE_URL

Create a `.env` file in the repo root (the server loads env vars via `dotenv`) and add the connection string. Example:

```
DATABASE_URL=mysql://root:secret@127.0.0.1:3306/novara
# optional: other env vars used by the app
JWT_SECRET=some-secret-for-dev
OWNER_OPEN_ID=
```

On macOS you can export the variable in your shell instead, but `.env` is easiest for local dev.

## 3) Install dependencies (if not already)

```bash
pnpm install
```

## 4) Generate / apply migrations

This project includes a `db:push` script which runs drizzle-kit generate + migrate. Run:

```bash
pnpm run db:push
```

If you prefer to open the Drizzle studio UI for interactive schema work, use:

```bash
pnpm run db:studio
```

(Studio is optional.)

## 5) Verify with the smoke test

A small smoke script inserts a demo course rule (`demo-course`) and reads it back.

```bash
pnpm run db:smoke
```

Expected output: `OK demo-course` (or an error with hints if the DB is not reachable).

## 6) Run the dev server

With the DB available and migrations applied, start the dev server:

```bash
pnpm run dev
```

Then open the app in your browser (usually http://localhost:3000 or as configured). The Teacher UI can Save a course rule and the StudentCourse/CourseDetail pages will read rules from the DB instead of falling back to demo/localStorage.

## Notes and troubleshooting

- If `drizzle-kit` complains about `DATABASE_URL` being missing, ensure `.env` is present or export `DATABASE_URL` in your shell before running the drizzle commands.
- If you get permission errors, double-check the username/password and the `MYSQL_ROOT_PASSWORD` you used when starting the container.
- To reset the local database, stop and remove the container then start again (this wipes data):

```bash
docker stop novara-mysql && docker rm novara-mysql
```

- If you prefer PostgreSQL, adapt `drizzle.config.ts` and the connection URL accordingly.

Happy hacking — if anything fails, paste the exact error and I'll help debug the next step.
