# Immovizo

A demo website for a made-up estate agency in Casablanca: homes to buy or rent, what you pay on the first day, and visit requests. The name joins *immo* (property) and *vision*.

**Live demo: https://immovizo.ilyass-bd.workers.dev**

![The home page](screenshots/home.png)

## How it works

- **Home page**: one home fills the screen, the others are told as short stories.
- **Search**: the list and a real map (OpenStreetMap) side by side. Moving the map changes the list, and visitors can save favourites.
- **Home**: photos, story, an estimate of the first-day cost line by line, and a visit request on a free hour (Monday to Saturday). A request blocks nothing until the agency confirms it.
- **The agency** (`/#/owner`) confirms visits (one per hour), tells the visitor on WhatsApp in their language, reads messages and marks a home reserved, sold or let.
- **Write to us**: the visitor chooses between a message on the site and WhatsApp.

French, English and Arabic (right to left), light and dark, desktop and phone.

![The search page](screenshots/search.png)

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
npx wrangler d1 create immovizo
# put the printed database_id in wrangler.jsonc
npx wrangler d1 execute immovizo --remote --file=schema.sql
npm run deploy
npx wrangler secret put OWNER_KEY
```

Built with React, Vite, Leaflet, a Cloudflare Worker and D1.

## Credits

Sample photos from [Unsplash](https://unsplash.com/license). Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors; its free tile server suits a demo, so check its [usage policy](https://operations.osmfoundation.org/policies/tiles/) before heavy use. The homes, prices and address are invented.
