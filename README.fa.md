<div dir="rtl">

# IRR Currency Price

[English](README.md) | **فارسی**

یک Cloudflare Worker سبک برای دریافت لحظه‌ای قیمت ارز، طلا، بورس، رمزارز و نفت از `iranintl.com/finance` با خروجی JSON تمیز.

## ۱. دیپلوی یک‌کلیک (با گیت‌هاب)

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mehranpng/IRR-Currency-Price)

روی دکمه بالا کلیک کنید، اکانت GitHub خود را وصل کنید و **Deploy** را بزنید. کلادفلر خودکار یک کپی از مخزن می‌سازد و Worker را دیپلوی می‌کند.

## ۲. دیپلوی دستی (بدون گیت‌هاب)

**در داشبورد کلادفلر:**
1. به مسیر **Workers & Pages → Create → Start with Hello World!** بروید و **Deploy** را بزنید.
2. روی **Edit code** کلیک کنید، کد فایل [`src/index.js`](src/index.js) را جایگزین کنید و دوباره **Deploy** بزنید.

**یا از طریق ترمینال:**

</div>

```bash
npm install && npm run deploy
```

<div dir="rtl">

## نمونه خروجی JSON

</div>

```json
{
  "gold": [{ "id": "Emami", "title": "سکه امامی", "price": 270000000, "change": 0.6 }],
  "currencies": [{ "id": "USD", "title": "دلار", "price": 302000, "change": 0.9 }],
  "crypto": [{ "id": "BTCUSD", "title": "بیت‌کوین", "price": 59773, "change": 0.6 }]
}
```

<div dir="rtl">

## فعال‌سازی دامنه

بعد از دیپلوی، برای اینکه آدرس API شما فعال شود:

1. وارد [داشبورد کلادفلر](https://dash.cloudflare.com/) شوید، به بخش **Workers & Pages** بروید و روی Worker خودتان کلیک کنید.
2. وارد تب **Settings** و سپس بخش **Domains & Routes** شوید.
3. یکی از دو حالت زیر را انتخاب کنید:
   - **ساب‌دامین رایگان (`workers.dev`):** گزینه `workers.dev` را فعال (Enable) کنید. اگر اولین بار است، کلادفلر از شما می‌خواهد یک نام برای ساب‌دامین انتخاب کنید. آدرس شما به شکل `https://<worker-name>.<your-subdomain>.workers.dev` خواهد بود.
   - **دامنه اختصاصی:** روی **Add → Custom Domain** بزنید، دامنه خود (مثلاً `prices.example.com`) را وارد کنید و **Add domain** را بزنید.

</div>
