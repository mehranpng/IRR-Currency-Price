# IRR Currency Price

A lightweight Cloudflare Worker that scrapes live Iranian currency, gold, stock, crypto, and oil prices from `iranintl.com/finance` and returns them as clean JSON.

---

## Deployment

### Option 1: One-Click Deploy (with GitHub)

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mehranpng/IRR-Currency-Price)

1. Click the **Deploy to Cloudflare** button above.
2. Sign in to your Cloudflare account and connect your **GitHub** (or GitLab) account if prompted.
3. Choose a project name (and optionally check **Create private Git repository**).
4. Click **Deploy** — Cloudflare will copy this repository to your GitHub account and deploy the Worker automatically.

---

### Option 2: Manual Deploy (without GitHub)

#### A. Copy & Paste in Cloudflare Dashboard (No CLI needed)

1. Open the [Cloudflare Dashboard](https://dash.cloudflare.com/) and go to **Compute (Workers) → Workers & Pages**.
2. Click **Create** → **Start with Hello World!**.
3. Enter a Worker name (e.g. `irr-currency-price`) and click **Deploy**.
4. Click **Edit code**, replace the default code with the contents of [`src/index.js`](src/index.js), and click **Deploy**.

#### B. Deploy via CLI (`wrangler`)

```bash
git clone https://github.com/mehranpng/IRR-Currency-Price.git
cd IRR-Currency-Price
npm install
npm run deploy
```

For local testing:

```bash
npm run dev
```

---

## Example JSON Response

```json
{
  "gold": [
    { "id": "Emami", "title": "سکه امامی", "price": 270000000, "change": 0.6 }
  ],
  "stock": [
    { "id": "IRSTK", "title": "شاخص کل", "price": 9068860, "change": 1.9 }
  ],
  "currencies": [
    { "id": "USD", "title": "دلار", "price": 302000, "change": 0.9 }
  ],
  "crypto": [
    { "id": "BTCUSD", "title": "بیت‌کوین", "price": 59773, "change": 0.6 }
  ],
  "oil": [
    { "id": "OILBRT", "title": "نفت برنت", "price": 95.44, "change": 0 }
  ]
}
```

---

## Enabling a Domain

### 1. Free `workers.dev` Subdomain

1. Open your deployed Worker in the Cloudflare Dashboard.
2. Go to **Settings → Domains & Routes**.
3. Make sure the **`workers.dev`** route is **Enabled**.
   - If this is your first Worker, Cloudflare will prompt you once to pick a free `<your-subdomain>.workers.dev` name.
4. Your API will be available at:
   ```text
   https://<worker-name>.<your-subdomain>.workers.dev
   ```

### 2. Custom Domain (Optional)

If you have a domain managed on Cloudflare:

1. In your Worker, go to **Settings → Domains & Routes**.
2. Click **Add** → **Custom Domain**.
3. Enter your desired hostname (e.g. `prices.example.com`) and click **Add domain**.
4. Cloudflare automatically creates the DNS record and provisions SSL.
