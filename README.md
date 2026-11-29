# IRR Currency Price

A lightweight Cloudflare Worker that scrapes live currency, gold, stock, crypto, and oil prices from `iranintl.com/finance` and returns them as clean JSON.

## One-Click Deploy

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mehranpng/IRR-Currency-Price)

## Example Response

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

## Local Development

```bash
npm install
npm run dev
```

## Manual Deploy

```bash
npm run deploy
```
