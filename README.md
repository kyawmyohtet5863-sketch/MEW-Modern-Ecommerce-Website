# MEW, a modern ecommerce website

MEW is a demo online store that sells nearly everything: lamps, kettles, headphones, beanies, soap and more.

![MEW home page photo](public/hero/og.jpg)

## What works

- **Home:** a group photo where every object links to its product
- **Shop:** search, category, price, color and stock filters, and sorting. Every view has its own URL.
- **Product:** color choices with matching photos, stock limits and sold-out states
- **Recently viewed:** product pages remember the last few you opened, in the browser only
- **Cart:** a side drawer and a full page. The cart is saved in the browser and stays in step across tabs.
- **Checkout:** a checked form, two delivery speeds and an order confirmation

It's a demo: there are no accounts, no payments, and nothing is sent to a server.

## Run it

Needs Node 20.9 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm test` | Tests the catalog, cart, pricing and checkout rules |
| `npm run test:e2e` | Shops through the site in Chrome at desktop and phone sizes, with accessibility checks |
| `npm run typecheck` | Checks types |
| `npm run build` | Makes a production build |

## Built with

Next.js (App Router), React, TypeScript, Tailwind CSS, Zustand (cart), Zod (form checks) and Vitest.

## Where things are

| Path | What's there |
| --- | --- |
| `src/data/products.json` | Every product: price, stock, colors and text |
| `src/lib/catalog.ts` | Search, filters and sorting |
| `src/lib/pricing.ts` | Totals and delivery prices |
| `src/lib/cart.ts` | Cart state and stock limits |
| `src/app` | Pages |
| `tools/renders` | Python scripts that model and render the product photos |

### Add a product

1. Add an entry to `src/data/products.json`.
2. Add one 800 × 1000 photo per color as `public/products/<slug>-<color>.webp`, and a close-up of the first color as `public/products/<slug>-<color>-detail.webp`.

You can use real photos. To render them instead, add a model to `tools/renders/scene.py`, then:

```bash
pip install bpy pillow
python tools/renders/products.py <model>
```

## Deploy

Import the repository at [vercel.com/new](https://vercel.com/new). It needs no settings or environment variables.

## Next steps

- Supabase: accounts, a real product database and saved orders. Prices and stock must then be checked on the server.
- Payments in test mode
- An admin page for products and orders
