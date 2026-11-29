# IRR Currency Price

🌐 **English** | [فارسی](README.fa.md)

Cloudflare Worker that scrapes live currency, gold, stock, crypto, and oil prices from `iranintl.com/finance` and returns clean JSON.

## 1. One-Click Deploy (with GitHub)

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mehranpng/IRR-Currency-Price)

Click the button, connect your GitHub account, and click **Deploy**. Cloudflare automatically creates a copy of this repo and deploys your Worker.

## 2. Manual Deploy (without GitHub)

**In Cloudflare Dashboard:**
1. Go to **Workers & Pages → Create → Start with Hello World!** and click **Deploy**.
2. Click **Edit code**, paste [`src/index.js`](src/index.js), and click **Deploy**.

**Or via CLI:**
```bash
npm install && npm run deploy
```

## Example Output

```json
{
  "gold": [{ "id": "Emami", "title": "سکه امامی", "price": 270000000, "change": 0.6 }],
  "currencies": [{ "id": "USD", "title": "دلار", "price": 302000, "change": 0.9 }],
  "crypto": [{ "id": "BTCUSD", "title": "بیت‌کوین", "price": 59773, "change": 0.6 }]
}
```

## Enable Domain

Open your Worker → **Settings → Domains & Routes**:
- **Free subdomain:** Enable **`workers.dev`** (`https://<worker-name>.<subdomain>.workers.dev`).
- **Custom domain:** Click **Add → Custom Domain** and enter your domain (e.g. `prices.example.com`).
