# Sterling Group Overseas — B2B Website & Back-Office

Synchronized B2B international wholesale platform consisting of:
- **Public B2B Storefront** (`/`, `/about`, `/products`, `/products/:slug`, `/contact`, `/legal`, `/privacy`)
- **Personalized Back-Office** (`/admin`, `/admin/products`, `/admin/categories`, `/admin/brands`, `/admin/media`, `/admin/inquiries`)
- **Unified Express + Vite Backend** (`server.ts`, `server/db.ts`, `server/auth.ts`) with real-time Server-Sent Events (`GET /api/public/events`) so Back-Office changes push automatically to open Public Website tabs.

## Requirements

- **Node.js 20+** (tested on Node 22)
- **npm**

## Local Setup & Run

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` if needed:
   - Leave `ADMIN_USERNAME=` and `ADMIN_PASSWORD=` blank to use the **one-time First-Run Admin Setup** form when opening `/admin`.
   - Or set `ADMIN_USERNAME` and `ADMIN_PASSWORD` in `.env` to sign in with fixed credentials.

3. **Start the development server (Frontend + Backend + Live Sync)**
   ```bash
   npm run dev
   ```
   Open in your browser:
   - **Public B2B Website:** `http://localhost:3000/`
   - **Back-Office Admin:** `http://localhost:3000/admin`

   On first start, the database is automatically created and seeded at `data/sgo-database.json`. Uploaded product images are stored in `public/uploads/`.

## Production Build & Start

```bash
npm run build
npm start
```

## Verification & Tests

```bash
npm run lint
npx tsx --test src/utils/catalogLogic.test.ts
```
