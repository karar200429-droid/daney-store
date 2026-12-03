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
The customer picks the type, print and size, then fills in name, phone, governorate and address, and presses **تأكيد الطلب**.
The order goes to `/api/order` (`netlify/functions/order.mjs`), which forwards it to the store's WhatsApp through
[CallMeBot](https://www.callmebot.com/blog/free-api-whatsapp-messages/). The customer sees "order received" and never leaves the site.

If automatic sending fails (CallMeBot down, key missing, or the page is opened without the Netlify function), the customer
gets a button that opens WhatsApp with the order pre-filled instead, so no order is lost.

### Switching on automatic orders (one time)
1. Get a CallMeBot key for the store's WhatsApp number: follow the steps on callmebot.com (you send one WhatsApp
   message to their bot and it replies with your key).
2. In Netlify: **Site configuration → Environment variables**, add
   - `CALLMEBOT_PHONE` = `9647813783701`
   - `CALLMEBOT_APIKEY` = the key from step 1
3. Redeploy. Place a test order and check that it arrives on WhatsApp.

## Adding a product
Copy a product block in `js/products.js`. Each product has:
- `options`: what the customer chooses, in order. Each one uses a style: `segment` (pill buttons, for example long/short sleeve), `swatch` (photo tiles, for prints) or `color` (colour dots).
- `variants`: the combinations that really exist, with their photos. Leave them out to allow every combination.
- `soldOut: ['XL']` on a variant greys out that size.

## Run locally
Open `index.html` in a browser, or run `python3 -m http.server`.

## Deploy (free)
Push to GitHub, then on Netlify: **Add new site → Import from GitHub → daney-store**. No build command; `netlify.toml`
already sets the publish folder and the functions folder.
