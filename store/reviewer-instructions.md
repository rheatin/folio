# Reviewer test instructions

Paste the reviewer key below into the Chrome Web Store **Test instructions** tab. Do not commit the real key to this repository.

Suggested text:

---

Folio replaces the new tab page. No account, sign-in, or payment is required.

1. Install the extension and open a new tab.
2. The free version shows three RSS columns. Click a column's `...` menu or the `+` button to open the column editor.
3. To test Folio Pro, click the key icon at the top right.
4. Paste this reviewer license key:

   `[REVIEWER LICENSE KEY — create a live key in Dodo Payments for "Chrome Reviewer"]`

5. Click **Activate Pro** (the button label follows the UI language: 激活 Pro in Chinese). The extension contacts Dodo Payments to validate the key.
6. Verify that you can add a fourth column and switch a column to **Gallery** (画报 in Chinese). Reload the new tab; Pro should remain active.
7. Pro is free and no checkout exists. The free version is fully usable without a key.

The extension does not require a reviewer account. License activation and validation use Dodo Payments' public License API. The UI follows the browser language; both English and Chinese are supported.

---

## Create the reviewer key

1. In the live Dodo Payments dashboard, create a customer for `reviewer@example.com` (any address you control).
2. Create a license key for that customer on the live Folio Pro product, 3 activations, no expiry.
3. Paste the printed key into the Chrome Web Store **Test instructions** tab only.

Never commit it to this repository: the repo is public, and a committed key lets anyone activate Pro. See `store/license-ops.md`.
