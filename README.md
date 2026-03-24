# Paynau Backend API

A RESTful API built with **Node.js**, **Express**, **TypeScript**, and **PostgreSQL**. The architecture closely follows the principles of **Hexagonal Architecture** (Ports and Adapters) to ensure separation of concerns, maintainability, and testability.

## Features
- **Authentication:** Secure login using JWT and Bcrypt.
- **Hexagonal Architecture:** Clean separation between Domain, Infrastructure, and Interfaces (HTTP controllers and routes).
- **PostgreSQL Database:** Automatic migrations and seeds out of the box.
- **Containerized:** Ready-to-use `Dockerfile` and `docker-compose.yml` for seamless local development.
- **Testing:** Comprehensive unit test coverage powered by `Jest`.
- **Typing:** Fully strongly typed using TypeScript.
- **Concurrency Safety:** Database transactions with row-level locking prevent race conditions in order creation.

## Concurrency Handling

The order creation process is designed to handle high concurrency safely:

- **Database Transactions:** All order operations use PostgreSQL transactions to ensure atomicity.
- **Row-Level Locking:** `SELECT ... FOR UPDATE` locks product rows during stock validation and deduction.
- **Stock Validation:** Checks stock availability before updating, preventing negative stock under concurrent requests.
- **Rollback on Failure:** Any error during order creation rolls back all changes.

This ensures that even under heavy load with multiple users creating orders simultaneously, stock integrity is maintained.

## Prerequisites
- Node.js (v18+)
- Postgres (Locally installed or via Docker)
- Docker & Docker Compose (optional but recommended)

## Quick Start (Docker)
The easiest way to get the application running is by using Docker Compose. This will automatically set up the Postgres database and the Node.js API.

1. Create your `.env` file (if not already present):
   ```bash
   cp .env.example .env
   ```
2. Build and start the services:
   ```bash
   docker-compose up -d --build
   ```
3. The API will be accessible at `http://localhost:3001`.

## Local Development (Without Docker)

1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```
2. Ensure you have a running PostgreSQL instance and configure your `.env` file with the correct `DB_HOST`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME`.

3. Run database migrations to construct the tables:
   ```bash
   npm run migrate
   ```

4. Populate the database with test data (Users, Products, Orders):
   ```bash
   npm run seed
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

### Available Scripts
- `npm run dev`: Runs the app in watch mode via `ts-node-dev`.
- `npm run build`: Compiles the TypeScript codebase to the `dist` directory.
- `npm start`: Runs the compiled node application from the `dist` folder.
- `npm run migrate`: Runs the UP migrations.
- `npm run rollback`: Runs the DOWN migrations to drop tables.
- `npm run seed`: Seeds the products and orders database tables.
- `npm test`: Runs the automated Jest testing suite.

## Architecture Structure

```text
src/
├── domain/             # Business rules, Entities, and Application Services (e.g. AuthService)
├── infrastructure/     # External integrations: Repositories (Postgres DB), JWT definitions
└── interfaces/         # Entry points: HTTP Express Controllers, Routes, and Middlewares
```

## Authors & Contributors
Developed for the Paynau Order Management System platform.
