# Privacy Policy — Folio

Last updated: 2026-12-03

Folio is a Chrome new tab extension. It does not collect, sell, share, or transmit personal data to the developer. There are no accounts, analytics, telemetry, or tracking pixels.

## Data stored

- Configuration (columns, feed sources, column order, theme, and weather city) in `chrome.storage.sync`, with a local mirror in `chrome.storage.local`.
- Cached RSS/Atom items and weather data in `chrome.storage.local` on the current device.

## Network requests

Requests are made directly from the extension page:

- RSS/Atom feeds are fetched from the publisher URLs configured by the user.
- Weather city search and forecast data use [Open-Meteo](https://open-meteo.com/).
- Source icons use Google's public favicon service.
- Feed discovery uses Feedly's public search API only when the user searches for a source.

These third-party services receive normal request data such as an IP address and query parameters, under their own privacy policies.

## Permissions

- `storage`: save configuration and cache.
- Host permissions: fetch RSS/Atom feeds, weather data, and source icons from arbitrary sites.

## Contact

Please open an issue at <https://github.com/rheatin/folio/issues>.
