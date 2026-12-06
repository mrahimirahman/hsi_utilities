# User manual (Bahasa Melayu)

Source of the end-user manual that ships inside the app as
`frontend/src/assets/manual/manual-pengguna-hsi-utilities.pdf` (sidebar group "Bantuan" >
"Manual Pengguna (PDF)").

| File | Purpose |
| --- | --- |
| `manual-pengguna.html` | The manual itself (HTML, Bahasa Melayu). Also published as a Claude artifact page. |
| `img/*.jpg` | Screenshots referenced by the HTML, one per step. |
| `shoot.js` | Playwright script that takes the screenshots against a running frontend with every `/api/**` call mocked, so no real patient data appears. |

## Regenerate the screenshots

1. Serve the current frontend build (the portable nginx on `http://localhost:8081`, or `ng serve` and change `BASE` in `shoot.js`).
2. Install `playwright-core` (`npm i -g playwright-core`) and set `CHROME` in `shoot.js` to a local Chrome.
3. Run `node shoot.js <absolute output dir>`; the images land in `<output dir>/img/`.

Sample data (patient "AHMAD BIN ABDULLAH (CONTOH)", MRN HSI000123, ticket numbers `HD-2026-00xxx`) is defined at the top of
`shoot.js`. When a screen changes, update the mock response there, rerun, and update the matching text in the HTML.

## Regenerate the PDF

Wrap the HTML in a document skeleton and print it with headless Chrome (A4, chapter per page, the chapter rail hidden
by the print stylesheet):

```powershell
# from this folder
node -e "const fs=require('fs');fs.writeFileSync('print.html','<!doctype html><html lang=\"ms\"><head><meta charset=\"utf-8\"></head><body>'+fs.readFileSync('manual-pengguna.html','utf8')+'</body></html>')"
& "C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --disable-gpu --no-pdf-header-footer --run-all-compositor-stages-before-draw --virtual-time-budget=15000 --print-to-pdf="$PWD\manual-pengguna-hsi-utilities.pdf" "file:///$($PWD -replace '\\','/')/print.html"
Copy-Item manual-pengguna-hsi-utilities.pdf ..\..\frontend\src\assets\manual\
Remove-Item print.html, manual-pengguna-hsi-utilities.pdf
```

Then rebuild the frontend; `src/assets` is copied into the bundle, so the PDF is served at
`/assets/manual/manual-pengguna-hsi-utilities.pdf`.
