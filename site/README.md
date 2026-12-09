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

## Deploy to the VPS

The live site is served by nginx on the VPS (`195.245.229.172`), with Cloudflare proxying `arvel.bond` and terminating TLS.

```bash
tar -C site -czf - . | ssh -i ~/.ssh/folio_deploy root@195.245.229.172 \
  'tar -C /var/www/arvel.bond -xzf -'
ssh -i ~/.ssh/folio_deploy root@195.245.229.172 'nginx -t && systemctl reload nginx'
```

Port 443 on the VPS is used by xray, so nginx listens on 80 and Cloudflare handles HTTPS.

## GitHub Pages mirror

`.github/workflows/pages.yml` publishes `site/` to `https://rheatin.github.io/folio/` on every push that touches `site/`. It is a preview, not the canonical domain.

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
