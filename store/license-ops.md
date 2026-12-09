# License key operations

Folio Pro keys are **Dodo Payments license keys for a $0.99 one-time product**. The extension verifies them against Dodo's public License API on activation and on periodic validation. There is no Folio server and no private key in the extension.

## How it works

- The extension calls `POST /licenses/activate` with `{ license_key, name }` and stores the returned activation ID.
- On later launches it calls `POST /licenses/validate` with `{ license_key }`.
- API base: `https://live.dodopayments.com` (live) or `https://test.dodopayments.com` (test).
- A key is valid only in the environment that issued it: test keys do not validate against live, and live keys do not validate against test.
- No key, customer record, or API key is stored in this repository.

## Issue a key for yourself or someone else

Do this in the Dodo Payments dashboard or with the Dodo API (server-side API key only; never put it in the extension).

1. Create or reuse a customer for the recipient's email.
2. Create a license key attached to that customer and the live Folio Pro product.
3. Send the key by email, or let automatic fulfillment email it after checkout.

Free issuance still consumes the product's activation limit. Keep the limit at 3 unless there is a reason to change it.

## Test vs live

- Test mode works before KYC approval, but its keys only validate against `test.dodopayments.com`.
- A build pointed at test cannot take real payments and its keys stop working the moment the build switches to live.
- Ship the store build with the live API base; generate live keys for everyone, including friends and reviewers.

## Revocation

Disable or delete the key in the Dodo dashboard. The extension loses Pro status on the next validation (on activation, on launch, and when the tab reloads with a stored key).

## Reviewer key

Generate a separate live key for `Chrome Reviewer` and paste it into the Chrome Web Store **Test instructions** tab only. See `reviewer-instructions.md`.

## Live checklist

- [ ] Dodo live onboarding/KYC complete.
- [ ] Live product created at $0.99.
- [ ] License Key entitlement attached with automatic or manual fulfillment, 3 activations, no expiry.
- [ ] `PRO.apiBase` in `app.js` set to `https://live.dodopayments.com`.
- [ ] Reviewer key created and pasted into the CWS Test instructions only.
- [ ] Owner key saved privately.
- [ ] Activation tested end to end in a packed build.

## Legacy offline keys

`tools/license.mjs` and the `FOLIO1` format belong to 1.3.x. Version 1.4.0 and later do not verify them. Keep the tool only while 1.3.x is still installed somewhere; do not issue new offline keys for a Dodo build.
