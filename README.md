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

## Search, side menu and AI advice

- **Search bar:** homes by name, area, type, bedrooms or features, from every page. Accents, capitals and Arabic spelling variants do not matter, and results appear while typing. What can be found is built in `src/entries.js`.
- **Side menu:** the sections of the site, one tap away.
- **AI advice chat:** it suggests homes to buy or to rent for an area, a number of bedrooms and a budget, then opens the visit form of that home. It can only suggest what is in `site.config.json`: anything else the AI might invent is removed by the server. What it knows and its rules are in `worker/advice.js`, its texts in `src/helper-texts.js`.
- The search page with its filters and map is `src/Search.jsx`; the quick search in the header is `src/Finder.jsx`. The side menu opens as a panel on every screen size, because the pages fill the whole screen.

The chat runs on Cloudflare Workers AI and needs no key. Cloudflare's free plan includes a daily allowance **shared by all the sites of the same account**; once it is used up, the chat says it is unavailable and offers WhatsApp, and the rest of the site keeps working. On a paid plan, use above the allowance is billed. One client can ask at most 8 questions a minute and the whole site 40 (`wrangler.jsonc`).

**Privacy:** what a client writes in the chat is sent to Cloudflare to get the answer. The site does not save or log it, and the chat asks clients not to write personal details.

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
