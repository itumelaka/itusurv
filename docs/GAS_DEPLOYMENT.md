# GAS Deployment — First Live API Test

Do this only after reviewing `gas/Code.gs`.

1. Open the Google Apps Script project that will host ITUSurv API.
2. Add/replace a file named `Code.gs` with `gas/Code.gs`.
3. Save.
4. Deploy → **New deployment**.
5. Type: **Web app**.
6. Execute as: account that can read the laboratory spreadsheet.
7. Access: choose the intended audience. For initial GitHub Pages testing, the web app must be reachable by the browser used for the dashboard.
8. Deploy and copy the `/exec` URL.

Test:

```text
<WEB_APP_URL>?action=health
```

Expected: JSON with `"ok":true`.

Then:

```text
<WEB_APP_URL>?action=surveillance&years=2024,2025&force=1
```

Do not connect the production dashboard until the JSON result has been checked against the audited prototype.

## Important

The first API implementation is intentionally conservative. It is a classification engine plus audit overrides, not an AI classifier.

Before enabling years earlier than 2024, audit their column structures and positive-classification semantics first.
