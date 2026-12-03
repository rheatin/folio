# Chrome Web Store submission

Status: **not ready to upload yet**. The repository build is still Dodo **test mode**. Switch to a live Dodo product, remove the test-mode label, and run a real purchase before uploading.

## Before uploading

- [ ] Complete Chrome Web Store developer registration and publisher verification (the US$5 fee is already paid).
- [ ] Complete Dodo live-mode onboarding and create a live product + live License Key entitlement + live checkout.
- [ ] Create a live reviewer license key (see `license-ops.md`).
- [ ] Update `PRO` in `app.js`:
  - `testMode: false`
  - live `apiBase`
  - live `checkoutUrl`
- [ ] Remove the `Test mode` line from the Pro dialog (it is conditional on `PRO.testMode`, so this happens automatically).
- [ ] Set the version to `1.2.0` for the first store build.
- [ ] Test a real purchase end to end: pay, receive email, activate, reload, add a 4th column, switch a column to gallery.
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
   - **Store listing**: `listing-zh.md`
   - **Privacy**: the answers below
   - **Distribution**: Public, All regions, free item
   - **Test instructions**: `reviewer-instructions.md`, with the real reviewer key pasted in
4. Click **Submit for review**. Choose automatic publish or defer publish.
5. After approval, publish within 30 days if deferred.

The first upload should not contain the development-only `key`; the store will assign the item ID and public key. After the item is created, open **Package → View public key**, copy the public key into the local `manifest.json` so your unpacked build uses the same ID as the store install. The store manages signing for later uploads.

## Store listing

Use the content in `listing-zh.md`.

- Primary category: **News & Weather**
- Language: **中文（简体）**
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

`host permissions` (`https://*/*`, `http://*/*`)
> The user can add arbitrary RSS/Atom feed URLs and source icons from any site. The extension fetches only the URLs the user configured (or selected during source discovery) and does not inject content scripts into websites. Broad host access is required because the feed reader cannot know the feed hosts in advance.

### Remote code

> No, I am not using remote code.

All JavaScript is bundled in the extension. Dodo API responses are data, not executable code.

### Data usage

Disclose at least:

- **Location**: optional rounded coordinates for weather; sent to Open-Meteo and BigDataCloud.
- **Authentication information**: the Pro license key, activation ID, and validation status; sent to Dodo Payments for activation/validation.

Disclose in the privacy policy (already done): Dodo receives the customer's email and payment details on its hosted checkout; Folio does not receive card data. RSS requests go to the publishers the user selects; the developer does not receive them.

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
- Pricing: **Free**. Folio Pro is an optional external purchase through Dodo Payments; the Chrome Web Store does not process the payment.
- The listing must clearly say that Pro is optional and that the free version works without payment.

## Likely review risks

- **Broad host permissions**: justified above; arbitrary feed URLs are the core feature. There are no content scripts.
- **Geolocation**: optional and user-triggerable; mention in the listing/description.
- **External payment**: allowed by Chrome Web Store policy; the item is free and Pro is optional. The listing identifies `rheatin`, not Google, as the seller.
- **License gate**: provide the reviewer key in Test instructions so reviewers can test Pro without paying.
- **Test mode**: never upload a test-mode build. A real live purchase must be completed first.

## After publishing

- Watch the review status and email for rejection notices.
- For updates, bump the version, rebuild the ZIP, upload, and submit.
- Keep the review key out of the public repository.
- Do not put the Dodo API key in the extension.
