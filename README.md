# Daney Store (D&M)

Arabic RTL, mobile-first online store for Daney Store gym and streetwear. Static site: no build step and no server.

## Files
- `index.html`: the page
- `css/style.css`: styles
- `js/products.js`: **edit this one**: WhatsApp number, delivery fees, pants deal, and every product with its options, prices and photos
- `js/app.js`: store logic (options, cart, checkout, WhatsApp order)
- `images/`: product photos (4:5, about 480×600)
- `BRIEF.md`: project brief

## How ordering works
The customer picks the type, print and size, then fills in name, phone, governorate and address. WhatsApp opens on
`wa.me/9647813783701` with the full order already written, and the customer presses send. Free, with no API or account needed.

## Adding a product
Copy a product block in `js/products.js`. Each product has:
- `options`: what the customer chooses, in order. Each one uses a style: `segment` (pill buttons, for example long/short sleeve), `swatch` (photo tiles, for prints) or `color` (colour dots).
- `variants`: the combinations that really exist, with their photos. Leave them out to allow every combination.
- `soldOut: ['XL']` on a variant greys out that size.

## Run locally
Open `index.html` in a browser, or run `python3 -m http.server`.

## Deploy (free)
Push to GitHub, then connect the repo to Netlify or Cloudflare Pages (no build command, publish directory `/`).
