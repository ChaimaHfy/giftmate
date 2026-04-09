# giftmate
GiftMate is a full-stack gift box e-commerce web application built with a microservices architecture.

## Prerequisites

Make sure you have installed:

- Docker Desktop
- Git
- Node.js 20+
- Stripe CLI (only for local webhook testing)

## Environment files

Create and configure these files if needed:

- `.env`
- `.env.docker`


## How to start the project

### 1. Clone the project
```bash
git clone <your-repository-url>
cd giftmate
```

### 2. Start all containers
```bash
docker compose up -d --build
```

### 3. Check running containers
```bash
docker compose ps
```

### 4. Import the database dump
If the database is empty, import the SQL dump:

```bash
docker exec -i giftmate-mysql mysql -u giftmate -pgiftmate giftmate < ./giftmate_dump.sql
```

### 5. Restart application services after DB import
```bash
docker compose restart user-service product-catalog-service order-service api-gateway frontend
```

### 6. Open the app
- Frontend: http://localhost:5173
- Mailpit: http://localhost:8025

## Stripe local testing

To forward Stripe webhooks locally:

```bash
stripe listen --forward-to http://localhost:4000/api/v1/payments/webhook
```

Keep that terminal open while testing payments.

## Development notes

- Services communicate internally through Docker network service names.
- Only the frontend should be used from the browser.
- Mailpit is used in development for email testing.
- Stripe Checkout is used for payment handling.
