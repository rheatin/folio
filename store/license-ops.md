# License key operations

## There is no finite inventory to reserve

Dodo automatically generates and emails one key per purchased unit. You do **not** need to pre-buy or reserve a batch of keys for customers. There is no stock count that can run out.

Create separate keys only for:

- your own Pro access;
- Chrome Web Store reviewers;
- giveaways or support replacements.

Do not share one “master” key with everyone. Use one key per person, and keep the activation limit finite.

## Automatic vs manual fulfillment

- **Automatic** (default): Dodo generates a key on each successful payment and emails it. This is what Folio uses.
- **Manual**: Dodo creates a pending grant and you supply the key. Use this only if you have your own key inventory or want to review purchases before delivery.

For Folio, stay on automatic fulfillment. Create extra keys through the API only for owner/reviewer use.

## Create an owner or reviewer key in live mode

Dodo's public API supports importing an existing key with `POST /license_keys`. The key must be attached to a customer and a live product:

1. Create a live Dodo customer with the owner/reviewer email.
2. Get the live Folio Pro product ID.
3. Call `POST https://live.dodopayments.com/license_keys` with:
   - `customer_id`
   - `product_id`
   - `key` (choose a unique string, e.g. `FOLIO-REVIEW-…`)
   - `activations_limit` (5 for a reviewer; 3 for the owner, or unlimited if you prefer)
   - omit `expires_at` for no expiry
4. Store the key in a password manager. The API does not email imported keys.

This creates a real key that Folio can activate against the live License API. It is not tied to a payment.

The Dodo API key is server-side only. Do not put it in the extension. The extension only calls the public `/licenses/activate` and `/licenses/validate` endpoints.

## Suggested keys

| Purpose | Activations | Expiry | Placement |
| --- | --- | --- | --- |
| Owner | 3–10 | Never | Password manager |
| Chrome reviewer | 5 | Never | Chrome Web Store Test instructions only |
| Giveaway/support | 1 | Never | One key per recipient |

Do not commit any real key to GitHub, the store listing, screenshots, or the ZIP.

## Refunds and revocation

If a purchase is refunded, Dodo disables the key. You can also revoke a key in the Dodo dashboard or API. The extension keeps the user's local reading configuration; it only loses Pro status after the next validation.

## Live checklist

- [ ] Dodo live onboarding/KYC complete.
- [ ] Live product created at US$0.99.
- [ ] Live License Key entitlement attached, automatic fulfillment, 3 activations, no expiry.
- [ ] Live checkout URL copied into `PRO.checkoutUrl`.
- [ ] Live API base `https://live.dodopayments.com` in `PRO.apiBase`.
- [ ] Reviewer key created and pasted into the CWS Test instructions only.
- [ ] Owner key saved privately.
- [ ] Real purchase tested end to end.
