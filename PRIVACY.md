# Privacy Policy — Folio

Last updated: 2026-12-06

Folio is a Chrome new tab extension. There are no accounts, analytics, telemetry, tracking pixels, or advertising. Folio does not sell user data or share it with the developer's servers. The network requests and local storage described below are required for the extension's reading, weather, and optional Pro features.

## Data stored

- Configuration (columns, feed sources, column order, theme, and weather city) in `chrome.storage.sync`, with a local mirror in `chrome.storage.local`.
- Cached RSS/Atom items and weather data in `chrome.storage.local` on the current device.
- Folio Pro License key, license holder name, and verification status in `chrome.storage.local` on the current device.
- If you allow automatic weather location, coordinates are rounded to two decimal places before being stored or sent to weather/reverse-geocoding services.

## Network requests

Requests are made directly from the extension page:

- RSS/Atom feeds are fetched from the publisher URLs configured by the user. Cached feeds older than five minutes may be checked in the background for new items; new items stay pending until you choose to refresh.
- Weather city search and forecast data use [Open-Meteo](https://open-meteo.com/).
- When automatic location is used, BigDataCloud's reverse-geocoding client converts rounded coordinates into a city name.
- Source icons use Google's public favicon service.
- Feed discovery uses Feedly's public search API only when the user searches for a source.
- Pro License keys are activated and validated with Dodo Payments' public License API. The extension sends the license key and a fixed instance name; no other data is included.

These third-party services receive normal request data such as an IP address, rounded coordinates, and query parameters, under their own privacy policies. Location is not sent to the developer.

## Data use

- Feed URLs and feed content are used only to render the reading columns the user configured.
- Rounded location is used only to select and display weather.
- License key, activation ID, and verification timestamp are used only to unlock and verify Folio Pro.
- Folio does not use data for advertising, profiling, creditworthiness, or resale.

The use of information received from Google APIs will adhere to the Chrome Web Store User Data Policy, including the Limited Use requirements.

## Location

Geolocation is optional. The extension asks for it only to choose a weather city automatically on first use, or when you explicitly click "使用当前位置". You can deny it and search for a city manually. The resulting city and rounded coordinates are stored in your synced configuration so weather can load on other devices; they are never sent to the developer.

You can export or import the configuration as a JSON file from the editor. That file is read locally by the extension and is never uploaded to the developer.

## Permissions

- `storage`: save configuration, cache, and the local Pro License state.
- `geolocation`: optional automatic weather location on first use or when the user clicks "使用当前位置".
- Host permissions: the built-in feed hosts plus the weather, geocoding, favicon, and feed-search endpoints. Additional sites are requested at runtime only when you add a custom feed, and you can decline. No host permission is used for licensing.

## License requests

License keys are issued through Dodo Payments and sent by email on request. Sending a request reveals your email address to the developer; nothing else is collected. Requests are used only to reply with a key.

## Contact

<charone.in@gmail.com> or open an issue at <https://github.com/rheatin/folio/issues>.
