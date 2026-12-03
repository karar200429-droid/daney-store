# Daney Store – Project Brief for Claude Code

## 1. The business
- **Store:** Daney Store (D&M), Instagram: https://www.instagram.com/daney._.store/
- **What it sells:** men's gym and streetwear. Black compression shirts (long and short sleeve), black joggers/pajamas ("بجامة") with gothic/graphic prints, and tee + pants sets.
- **Market:** Iraq, Arabic-speaking. Customers come from Instagram, mostly on phones. Prices are in IQD.
- **Goal:** a simple store website that the owner can show customers, starting free with room to grow.

## 2. Visual identity (match it)
- **Colors:** near-black background (#0b0b0c), brand red (#e51e28), white text. Some posts use a flat blood-red background with black garments.
- **Logo:** a graffiti-style dripping smiley face above "DANEY STORE" and "D&M" underneath. Black on red in the posts; the site uses a red-on-transparent version.
- **Tagline used in posts:** "More than just clothes"
- **Mood:** dark, gothic and metal-style lettering, gym/streetwear, red lighting.
- **Fonts used in the prototype:** Cairo (Arabic), Permanent Marker (Latin accents).

## 3. Prototype v1 (already built, attached as index.html)
A single self-contained HTML file with images embedded as base64. Arabic, RTL, mobile-first.
- **Header:** logo, nav links (المتجر / العروض / عن المتجر), red cart button with item count.
- **Hero:** model photo, tagline, headline "ملابس جم وستريت بستايل مختلف", buttons for the shop and Instagram.
- **Offer strip:** pants 15,000 IQD, two pants for 25,000 IQD. The discount is applied automatically in the cart (5,000 off every pair of pants).
- **Category filter:** الكل / تيشيرتات / بجامات / أطقم
- **Products (8):** 3 long-sleeve compression shirts, 1 short-sleeve gym compression tee, 2 pants, 2 tee + pants sets. All photos come from the owner's Instagram.
- **Product popup:** photo, price, short description, size picker (S, M, L, XL, XXL), add to cart. Adding without a size shows an error.
- **Cart drawer:** quantity +/−, subtotal, pants discount, delivery fee, total.
- **Checkout form:** full name, phone (must match `07XXXXXXXXX`), a list of 18 governorates, address with nearest landmark, notes.
- **Payment options:** cash on delivery works. ZainCash and FIB are shown as "قريباً" (coming soon) and are disabled.
- **Delivery fee:** Baghdad 5,000 IQD, other governorates 6,000 IQD (placeholder).
- **Confirmation screen:** random order number, total and phone. Orders are not sent anywhere yet.
- **Info section:** delivery to all of Iraq, cash on delivery, quality.
- **Footer:** logo, Instagram link, WhatsApp placeholder.

## 4. Placeholders the owner must confirm
- All prices except pants (15,000). Tees were set at 18,000–20,000 and sets at 32,000 (shown as 35,000 crossed out).
- WhatsApp number, delivery fees and delivery times.
- Product names and descriptions, and the real list of products, sizes and stock.
- Where orders should go (WhatsApp message, email, or an admin dashboard).

## 5. Recommended next steps (priority order)
1. **WhatsApp ordering:** on confirm, open `wa.me/<store number>` with the full order pre-filled (items, sizes, quantities, customer info, total). This costs nothing and is the first must-have.
2. **Size guide:** a chest/length table, or height/weight → size, on every product.
3. **Multiple photos per product** (front, back, print close-up, worn).
4. **Sold-out sizes** shown greyed out per product.
5. **Product data** moved to a simple JSON/CMS file so it's easy to edit. Later, a simple admin page for adding products and changing prices and stock.
6. **A separate page or URL per product** (needed for SEO and sharing).
7. Later: order tracking by phone number, real reviews (never fake ones), a "new drop" section, "complete the set" suggestions, free delivery above a threshold, discount codes for coaches and influencers, an optional Kurdish/English language switch.

## 6. Payments (later phase)
- Start with **cash on delivery**, confirming each order by phone or WhatsApp before shipping.
- **Online payment options in Iraq:**
  - **ZainCash:** the most widely used. Payment Gateway v2 uses a redirect flow with an OTP and webhooks; docs at https://docs.zaincash.iq/. The site must be reviewed by ZainCash first.
  - **FIB (First Iraqi Bank):** works with QR codes and app links, using OAuth2. Docs at https://fib.iq/developers/web-payment, credentials from support@fib-payment.com. There is an npm SDK: `@first-iraqi-bank/sdk`.
  - **Others:** QiCard, FastPay, NassPay, and the Wayl aggregator (easier sign-up). The npm package `iraqpay` wraps several gateways.
- **Fees:** around 1% or less per transaction, negotiated with each provider. Business documents are usually required.
- **Technical requirement:** payment needs a small server-side function to hold the secret keys, for example Netlify, Vercel or Cloudflare serverless functions, all with free tiers.
- **Free interim option:** show "transfer via ZainCash/FIB to 07xx and send a screenshot".

## 7. Hosting and domain
- **Free hosting:** Netlify, Vercel, Cloudflare Pages or GitHub Pages, giving a link like `daney-store.netlify.app` with no cost.
- **Own domain (optional):** .com about $10–15 per year, .store or .shop cheap in year one but more on renewal. Hosting stays free.
- **Plan:** launch on a free subdomain and add a domain later.

## 8. SEO checklist (build in from the start)
- A separate URL for each product and category.
- Arabic `<title>` and meta description per page, using the words customers actually search (بجامة، تيشيرت جم، كومبريشن، العراق، بغداد), with English terms too.
- Product structured data (JSON-LD `Product` with price in IQD and availability).
- Arabic alt text on images, compressed images, a fast mobile site.
- `sitemap.xml`, `robots.txt`, and Open Graph tags for WhatsApp and Instagram link previews.
- After launch: Google Search Console, plus Google Business Profile if there's a physical shop.

## 9. Caution
Some designs use well-known characters and logos (Spider-Man, Batman, Berserk). This is riskier on a public website, and payment providers review sites before approving them. Avoid using those names in product titles or SEO, and encourage original designs over time.

## 10. Reference sites
- **dlaybrand.com:** an Iraqi single-brand clothing store with cash on delivery, delivery to all governorates and WhatsApp support. Built on YouCan. Closest in how it works.
- **miswag.com:** the largest Iraqi online store, a reference for checkout, delivery and returns.
- **darcsport.com:** dark gothic gym wear, the closest in style.
- **youngla.com, gymshark.com:** product pages, size guides, drops.

## 11. Suggested tech approach
- Keep it simple: static site (plain HTML/CSS/JS or a small framework like Astro or Next.js static export), products in a JSON file, RTL Arabic, mobile-first.
- Serverless functions only when online payments or an admin page are added.
- Deploy to Netlify, Vercel or Cloudflare Pages on the free tier.
