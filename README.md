# Atba Immobilier

A demo website for a made-up estate agency in Casablanca: homes to buy or rent, what you pay on the first day, and visit requests. *Atba* (عتبة) means the doorstep.

![The home page](screenshots/home.png)

## How it works

- **Visitors** filter by buy or rent, neighbourhood, price and bedrooms. Each home shows its price and an estimate of the first-day cost, line by line.
- They ask for a visit on a free hour (Monday to Saturday). A request blocks nothing until the agency confirms it.
- **The agency** (`/#/owner`) confirms visits (one per hour), tells the visitor on WhatsApp in their language, reads messages and marks a home reserved, sold or let.
- **Write to us**: the visitor chooses between a message on the site and WhatsApp.

French, English and Arabic (right to left), light and dark, built for phones first.

![The agency screen](screenshots/owner.png)

## Make it yours

Homes, neighbourhoods, fee percentages, visit hours and the WhatsApp number are in `site.config.json`. Texts are in `src/i18n.js`. The fees are sample figures: check them with a notary before real use.

## Run it

```
npm install
echo OWNER_KEY=choose-a-password > .dev.vars
npm start
npm test
```

## Put it online (Cloudflare, free plan)

```
npx wrangler d1 create atba-immobilier
# put the printed database_id in wrangler.jsonc
npx wrangler d1 execute atba-immobilier --remote --file=schema.sql
npm run deploy
npx wrangler secret put OWNER_KEY
```

Built with React, Vite, a Cloudflare Worker and D1.

## Credits

Sample photos from [Unsplash](https://unsplash.com/license). The homes, prices and address are invented.
