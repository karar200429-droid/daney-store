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
The customer picks the type, print and size, fills in name, phone, governorate and address, and presses **تأكيد الطلب**.
The order goes to `/api/order` (`netlify/functions/order.mjs`), which sends it to:
- **Telegram**: an instant message from the store's own bot, with a button to message the customer on WhatsApp
- **Google Sheet**: one row per order, with a status column (جديد / مؤكد / تم الشحن / تم التسليم / ملغي)

The customer sees "order received" and never leaves the site. If both fail (or the page is opened without the
Netlify function), the customer gets a button that opens WhatsApp with the order pre-filled, so no order is lost.

### Switching on automatic orders (one time)
**Telegram bot (2 minutes)**
1. In Telegram, open **@BotFather**, send `/newbot`, choose a name (e.g. Daney Store Orders) and a username ending in `bot`.
   BotFather replies with a **token**. Keep it private.
2. Open your new bot and press **Start** (or send any message).
3. In a browser open `https://api.telegram.org/bot<TOKEN>/getUpdates` (put your token in place of `<TOKEN>`)
   and find `"chat":{"id": ...}`. That number is your **chat id**.
   Want orders in a group with a partner? Add the bot to the group, send a message there, and use the group's id (starts with `-`).

**Google Sheet (5 minutes)**: follow the steps at the top of `google-sheet/apps-script.gs`.

**Netlify**: Site configuration → Environment variables, add:
| Name | Value |
|---|---|
| `TELEGRAM_BOT_TOKEN` | token from BotFather |
| `TELEGRAM_CHAT_ID` | your chat id |
| `SHEET_WEBHOOK_URL` | the Apps Script web app URL |
| `SHEET_SECRET` | the secret word you wrote in the script |

Then redeploy and place a test order: it should arrive in Telegram and appear as a new row in the sheet.

## Run locally
Open `index.html` in a browser, or run `python3 -m http.server`.

## Deploy (free)
Push to GitHub, then on Netlify: **Add new site → Import from GitHub → daney-store**. No build command; `netlify.toml`
already sets the publish folder and the functions folder.
