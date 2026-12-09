# Chrome Web Store submission

Status: **ready to upload.** Pro is free; license keys are issued and validated through Dodo Payments.

## Before uploading

- [ ] Complete Chrome Web Store developer registration and publisher verification (the US$5 fee is already paid).
- [x] Pro license flow uses Dodo Payments' public License API; no Folio server is involved.
- [ ] Create the reviewer key in the live Dodo dashboard and paste it into the store Test instructions.
- [ ] Set the version to `1.4.0` for this store build.
- [ ] Test end to end: paste the reviewer key, reload, add a 4th column, switch a column to gallery, then clear `folio:license` and confirm the free tier.
- [ ] Re-test free mode after clearing `folio:license`.
- [ ] Build the ZIP without `dist/`, `store/`, `.git/`, and temporary files.
- [ ] Verify the ZIP has `manifest.json` at its root.
- [ ] For the **first** store upload, remove the development-only `key` from `manifest.json`. The store assigns the item ID and public key. After the item exists, copy the store public key from **Package → View public key** into the local manifest so the unpacked ID matches the store install ID. Do not assume the current local key is the store key.

## Build the upload ZIP

From the repository root:

```bash
python - <<'PY'
import os, zipfile
include = ['manifest.json', 'newtab.html', 'styles.css', 'app.js', 'feed.js']
for d in ('icons', 'fonts'):
    include += [os.path.join(d, f) for f in os.listdir(d)]
with zipfile.ZipFile('dist/folio-1.2.0.zip', 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for rel in include:
        z.write(rel, rel)
print('built')
PY
```

## Upload

1. Open <https://chrome.google.com/webstore/devconsole>.
2. **Add new item** → choose `dist/folio-1.2.0.zip` → upload.
3. Fill the left tabs:
   - **Store listing**: `listing-en.md` as the default language, then `listing-zh.md` under "Add language" → Chinese (Simplified)
   - **Privacy**: the answers below
   - **Distribution**: Public, All regions, free item
   - **Test instructions**: `reviewer-instructions.md`, with the real reviewer key pasted in
4. Click **Submit for review**. Choose automatic publish or defer publish.
5. After approval, publish within 30 days if deferred.

The first upload should not contain the development-only `key`; the store will assign the item ID and public key. After the item is created, open **Package → View public key**, copy the public key into the local `manifest.json` so your unpacked build uses the same ID as the store install. The store manages signing for later uploads.

## Store listing

Use `listing-en.md` for the default English listing and `listing-zh.md` for the Chinese translation.

- Primary category: **News & Weather**
- Default language: **English (United States)**; add Chinese (Simplified) as a second language
- Store icon: `icons/icon-128.png`
- Screenshots: at least one 1280×800 PNG. `store/screenshot-1.png` is the main screenshot; `store/screenshot-2.png` is the column editor. The small promo tile is `store/promo-440x280.png`.
- Small promo tile: 440×280 PNG if available. Optional but recommended.

## Privacy tab answers

### Single purpose

> Replace Chrome's new tab page with a customizable multi-column RSS/Atom reader, with optional local weather and an optional Pro license.

### Permission justifications

`storage`
> Save the user's columns, feed sources, theme, weather city, and cached articles locally; store the optional Pro license state locally. `chrome.storage.sync` is used for the user's configuration so it can follow the user's Chrome account.

`geolocation`
> Optional: automatically choose a city for the weather strip on first use, or when the user explicitly clicks “使用当前位置”. The user can deny the request and search for a city manually. Coordinates are rounded to two decimal places.

`host permissions`
> The manifest declares only the 28 built-in feed hosts plus the weather, geocoding, favicon, and feed-search endpoints. These are required so the default columns load without a prompt. No content scripts are injected into any site.

`optional host permissions` (`https://*/*`, `http://*/*`)
> Requested at runtime, only when the user adds or refreshes a custom RSS/Atom feed on a host that is not built in. The user sees Chrome's permission prompt and can decline; the built-in sources keep working either way.

### Remote code

> No, I am not using remote code.

All JavaScript is bundled in the extension. Nothing is loaded remotely.

### Data usage

Disclose at least:

- **Location**: optional rounded coordinates for weather; sent to Open-Meteo and BigDataCloud.
- **Authentication information**: the Pro license key, activation ID, and holder name are stored locally; the key is sent to Dodo Payments for activation and validation.

Disclose in the privacy policy (already done): license requests are answered by email; RSS requests go to the publishers the user selects; the developer does not receive them.

Certify all applicable statements:

- Data is not sold to third parties.
- Data is not used for unrelated purposes.
- Data is not used to determine creditworthiness or for lending.
- Data use complies with the Limited Use requirements.

Privacy policy URL:

`https://github.com/rheatin/folio/blob/main/PRIVACY.md`

Terms of sale URL:

`https://github.com/rheatin/folio/blob/main/TERMS.md`

## Distribution

- Visibility: **Public**
- Regions: **All regions**
- Pricing: **Free**. Folio Pro is issued free of charge on request; no payment is taken in the extension.
- The listing must clearly say that Pro is optional and that the free version works without payment.

## Likely review risks

- **Host permissions**: install-time access is limited to the built-in feed hosts and utility endpoints; arbitrary sites are optional and requested at runtime. There are no content scripts.
- **Geolocation**: optional and user-triggerable; mention in the listing/description.
- **License gate**: provide the reviewer key in Test instructions so reviewers can test Pro.
- **Email contact**: the Pro dialog shows a mailto link for key requests; keep it reachable during review.
- **Localization**: the UI follows the browser language (English default, Chinese when `navigator.language` starts with `zh`). Both catalogs live in `i18n.js`; Chrome-level name and description use `_locales/`.

## After publishing

- Watch the review status and email for rejection notices.
- For updates, bump the version, rebuild the ZIP, upload, and submit.
- Keep the review key out of the public repository.
- Never commit an issued key, a Dodo API key, or `~/.folio-license/private.pem`.
