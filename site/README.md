# Folio landing page

Static site for `https://arvel.bond`, used as the product website for Dodo Payments verification and the Chrome Web Store listing.

## Pages

| Path | Purpose |
| --- | --- |
| `/` | Product overview, features, pricing (free), delivery, FAQ |
| `/terms.html` | Terms of Service |
| `/privacy.html` | Privacy Policy |
| `/refund.html` | Refunds & Cancellation |

Dodo review looks for pricing, terms, privacy, refund/cancellation, and a contact route, all reachable from every page. Keep the footer links intact.

## Deploy with Cloudflare Pages

1. Push this repository to GitHub (already at `rheatin/folio`).
2. Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Select `rheatin/folio`, framework preset **None**, build command empty, output directory `site`.
4. Deploy. You get `folio-xxx.pages.dev`.
5. **Custom domains** → add `arvel.bond` and `www.arvel.bond`, then point the domain's DNS at Cloudflare (nameservers or CNAME).

Or deploy from the CLI without Git:

```bash
npx wrangler pages deploy site --project-name folio-site
```

## Alternative hosts

- **Netlify**: drag the `site/` folder into the Netlify dashboard, then add `arvel.bond` under Domain management.
- **Vercel**: `npx vercel site --prod`, then add the domain in Project → Settings → Domains.

Any host works as long as `https://arvel.bond/` serves this folder and the legal pages resolve.

## Local preview

```bash
npx serve site
# or
python -m http.server 8080 --directory site
```

## Consistency checklist

Before submitting to Dodo, make sure the site matches the application:

- Pricing says **Free**, matching the Dodo product and the extension.
- Product description matches the Dodo form.
- Delivery is **email**, manual fulfillment.
- Contact address `charone.in@gmail.com` is monitored.
- Terms/Privacy/Refund links work from every page.
