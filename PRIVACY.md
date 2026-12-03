# Privacy Policy — Folio

Last updated: 2026-12-03

Folio is a Chrome new tab extension. It does not collect, sell, share, or transmit personal data to the developer. There are no accounts, analytics, telemetry, or tracking pixels.

## Data stored

- Configuration (columns, feed sources, column order, theme, and weather city) in `chrome.storage.sync`, with a local mirror in `chrome.storage.local`.
- Cached RSS/Atom items and weather data in `chrome.storage.local` on the current device.
- Folio Pro License key, activation ID, and validation status in `chrome.storage.local` on the current device.
- If you allow automatic weather location, coordinates are rounded to two decimal places before being stored or sent to weather/reverse-geocoding services.

## Network requests

Requests are made directly from the extension page:

- RSS/Atom feeds are fetched from the publisher URLs configured by the user. Cached feeds older than five minutes may be checked in the background for new items; new items stay pending until you choose to refresh.
- Weather city search and forecast data use [Open-Meteo](https://open-meteo.com/).
- When automatic location is used, BigDataCloud's reverse-geocoding client converts rounded coordinates into a city name.
- Source icons use Google's public favicon service.
- Feed discovery uses Feedly's public search API only when the user searches for a source.
- Pro License activation and validation use Dodo Payments' public License API. Checkout is hosted by Dodo Payments; Dodo receives the customer's email and payment details under its own privacy policy. Folio never receives card details.

These third-party services receive normal request data such as an IP address, rounded coordinates, and query parameters, under their own privacy policies. Location is not sent to the developer.

## Location

Geolocation is optional. The extension asks for it only to choose a weather city automatically on first use, or when you explicitly click "使用当前位置". You can deny it and search for a city manually. The resulting city and rounded coordinates are stored in your synced configuration so weather can load on other devices; they are never sent to the developer.

You can export or import the configuration as a JSON file from the editor. That file is read locally by the extension and is never uploaded to the developer.

## Permissions

- `storage`: save configuration, cache, and the local Pro License state.
- `geolocation`: optional automatic weather location on first use or when the user clicks "使用当前位置".
- Host permissions: fetch RSS/Atom feeds, weather data, reverse-geocoding, source icons, and Dodo Payments License endpoints.

## Contact

Please open an issue at <https://github.com/rheatin/folio/issues>.
