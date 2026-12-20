Quiz GPT v2.02.89 - Cleanup: new "All notes" button; auto-delete (default 7 days) now covers quizzes + texts + notes; "Delete old now" covers all three.

Quiz GPT v2.02.88 - V Script 2.02.43, V Diag 4.0.4
- Laptop: fewer questions detected than shown on screen. Cause (reproduced in Chrome): innerText leaves out parts of a page that are not drawn, and the script cached that short result. The reply is now also read from the page structure; used when innerText has visibly less. Applies to quiz and notes.
- Parser: a lost =Q header (new Q: after ANS), \=Q, full-width = and a header glued to the line above are now read.
- V Diag: =Q counted (false 'reply has no markers' warning removed), not raised while the AI writes, ResizeObserver notice ignored, new check 'innerText shows less than the page'.
- Not tested on the live Gemini site.

V Diag 4.0.0 (2026-12-10, only V_Diag_Script/; app version unchanged 2.02.84)
- Findings are saved with numbers; download a chosen range; removed only after you confirm the file arrived.
- Reads the app's error log; finds missing button functions, duplicate ids, V Script warnings and stuck steps.
- Fixed two false alarms (Send button covered / not found).

==================== 2.02.84 ====================
Full audit (static lint of all 25 inline scripts: no undefined names / duplicate declarations; then runtime tests)
- PDF viewer: after a screen rotation, window resize or full-screen change the pages kept the old width (sideways scroll / small pages). They now re-fit to the new width and keep the reading place.
- PDF viewer: if a slow PDF was still loading when another PDF was opened (or the viewer was closed and reopened quickly), the old file could fill the new viewer or write its error there. Every load now carries a number; an outdated load destroys itself silently.
- PDF Opener: a PDF dropped anywhere outside the drop box no longer makes the browser leave the app and open the file.
- Checked, no change needed: every localStorage write is guarded, the unreachable code after the return in buildSummaryPrompt is harmless, function re-assignments (renderQuestion, selectOption ...) are intentional wrappers.

==================== 2.02.83 ====================
- Error Report: 'GET 404 fonts/NotoSans-Latin-Devanagari(.ttf / -CIDToGID.bin)' = the fonts/ folder was missing on the site (deployment, not code). PDF maker message now says so.
- Error Report: KaTeX css from cdnjs failed now and then (network): it now falls back to jsDelivr automatically.

==================== 2.02.82 ====================
PDF viewer - always full screen
- Opening a PDF (View PDF action or the new PDF Opener tab) asks for full screen inside the very tap that opens it.
- If the browser refuses (tap too old, e.g. after a file picker) or you come back from Google in a half-size window: ONE tap anywhere on the viewer goes full screen again, or tap the new full-screen button in the top bar (it hides itself when already full).
- Closing the viewer leaves full screen. iPhone Safari has no full screen for web pages: the button is hidden there.

New menu tab: PDF Opener (Menu > PDF Opener)
- Tapping the tab asks for full screen (a browser lets one tap do ONE thing: full screen OR the file picker), the next tap on "PDF chuno" opens the device file picker, drag & drop works on laptop.
- The chosen PDF opens in the same viewer: search, zoom, go-to-page, Dictionary + Google on selected words (searchable PDFs).
- Going back from the tab without opening a PDF leaves full screen again.

Audit fixes
- Opening a PDF from the saved menu was closed again at once by the viewer's own Back handler (the menu's history move was still arriving). The viewer now ignores history moves that began before it opened, and the opener starts the viewer after the move has finished.
- Locked PDF: asks for the password (wrong password asks again, Cancel closes quietly).
- Broken / non-PDF file, missing file, library not loaded: each has its own clear message (before, every error said "check internet").
- Scanned / image-only PDF: a one-time notice that word select / search will not work.
- Tapping the Quiz GPT name now treats an open PDF viewer as "away" like the other viewers.
- manifest.webmanifest version was stale (2.02.54): now in step.

Deploy: upload all files, replace index.html and sw.js together, reopen the app. APP_VERSION and sw.js VERSION are both 2.02.82.
Note: icon-192.png, icon-512.png, icon-maskable-*.png, apple-touch-icon.png, favicon-32.png are listed in sw.js / manifest but were not in this ZIP: keep them in the repository.
Tested (headless Chromium + pdf.js 3.11.174, touch): tab -> full screen request -> picker -> viewer opens full screen, Back closes only the viewer, leave full screen + one tap / button re-entry, close leaves full screen, invalid / locked / scanned PDFs, back from the tab leaves full screen. Not tested: real phone, live Google, the production CDN.

==================== 2.02.81 ====================
- Selection chip: Google = AI Mode (udm=50&aep=11, confirmed working on phone); new All button = normal Google search (fallback).
  Fallback is manual: the app cannot see whether the Google page came up blank.

==================== 2.02.80 ====================
- Google AI Mode opened blank (query not run): added aep=11 to the search address (Quiz Player, HTML and PDF viewer).
  Not verified against live Google. If still blank, the cause is likely on Google's side.

==================== 2.02.79 ====================
Quiz GPT v2.02.79 (includes 2.02.78)
- Searchable PDF: emoji / maths letters (𝑥, 🎯) now copy and search correctly.
- Graph / flowchart pictures: their labels are now searchable; captured at 3x.
- Invisible text layer moved to sit better on the visible words.
Tested: writer + pdftotext (Hindi, English, symbols); graph labels in headless Chromium with stubbed capture libraries.
Known: text in a raw <svg> outside the app's graph box was not searchable in the test.

==================== 2.02.78 ====================
Quiz GPT v2.02.78
- Phone: Google search opens a fresh tab, so Back returns to the HTML / PDF viewer (laptop still reuses one tab).
- PDF viewer: phone Back now closes only the viewer (or only the Dictionary sheet above it).
- PDF maker: capable phones capture at 3x; long cards keep more resolution.
Deploy: upload all files, replace index.html and sw.js together, reopen the app.
Checked: JavaScript syntax only. Not tested on a real phone.

==================== 2.02.77 ====================
Quiz GPT v2.02.77  (includes 2.02.75 and 2.02.76)

HD audit (2.02.77)
- PDF maker: every page is captured at 2x / 2.5x / 3x (about 190 - 290 dpi, A4) and stored as JPEG quality 0.96 with an invisible searchable text layer: kept. Fixed: each page was ALSO encoded as a full-size PNG that was never used (slow and memory hungry on phones, a possible crash on long PDFs); removed.
- PDF viewer: pages are drawn at least 2x the screen size and fit the page box exactly (no 1x draw on laptops, no 1 px gap at the edge); max canvas side 4096 px stays inside the phone canvas limits.
- HTML viewer: tested through the real in-app pipeline (fit layer + selection module in the sandboxed frame): highlight exactly on the word, chip with the right term, Google tap is relayed to the app page (same named tab).


PDF viewer - now Google Drive style
- All pages in one continuous scroll (pages are drawn only when near the screen, far ones are released, so big PDFs stay light).
- Dark top bar: back arrow, file name, page counter (tap it = Go to page), Search, Download.
- Floating "3 / 12" page pill while scrolling.
- Zoom: pinch (live, sharp re-render when you lift), double-tap (fit <-> 2.2x), Ctrl + wheel, + / - buttons and % on wide screens, Ctrl + / Ctrl -. Range 50% - 400%.
- Search in PDF (button or Ctrl+F): every match highlighted yellow, current match orange, count 3/17, up / down buttons, Enter = next.
- Dictionary + Google on EVERY page: long-press a word (touch) or select (laptop). It is the same module as the Quiz Player: single word = Dictionary + Google, several words = Google only, Google AI Mode prompt (udm=50) built from the selected text, same named Google tab.
- Esc closes search / go-to / viewer. Open and close are as before (View PDF action).

HTML viewer + selection fixes (2.02.75)
- Highlight, drag handles and the Dictionary / Google chip land exactly on the selected text (viewer CSS zoom no longer shifts them).
- Nearest-word hit-test (no neighbouring-line word on tight lines).
- Google from the HTML viewer is opened by the app page (sandboxed viewer could not reuse the app's Google tab).

Deployment
Upload the ZIP contents (keep fonts/, worker/, V_Diag_Script/), replace index.html and sw.js together, reopen the app so the service worker updates. APP_VERSION and sw.js VERSION are both 2.02.76.

Tested (headless Chromium + pdf.js, touch events): 12-page PDF lazy rendering, scroll to page 6 -> long-press word -> highlight exactly on the word and Dictionary / Google chip with the right term, search 12 hits with next / previous, zoom re-render at new scale, go-to-page, close frees pages. Not testable here: the production pdf.js 3.11 CDN (the code supports both the 3.x renderTextLayer and the newer TextLayer API), live Google, real-phone pinch feel.

==================== 2.02.74 ====================
Quiz GPT v2.02.74

What changed
- The exact Quiz Player Dictionary + Google selection module is now injected into the in-app HTML viewer's sandboxed srcdoc iframe.
- The in-app PDF.js viewer continues to use the same original app-level selection module, whose selection root includes #qgPdfTextLayer.
- Single-word selection shows Dictionary + Google; multi-word selection shows Google only.
- Original prompt builder, Google AI Mode URL (udm=50), dictionary language selector, dictionary sources, chip CSS and dictionary overlay are reused unchanged.
- Selection popup typography has explicit Inter / Source Serif 4 fallbacks. Google Fonts load asynchronously and do not block the iframe's selection script.
- APP_VERSION and service-worker VERSION are both 2.02.74.

Deployment
1. Upload the ZIP contents to the same GitHub Pages repository, preserving the fonts/, worker/, and V_Diag_Script/ folders.
2. Replace index.html and sw.js together.
3. Wait for GitHub Pages deployment, then refresh the site. If an old cached build remains, close the installed app/browser tab and reopen it after the service worker update.

Testing notes
- Desktop Chromium fixture: HTML iframe and PDF.js text-layer selection passed for single-word and multi-word selection.
- Mobile Chromium touch fixture: long-press selection passed in both the HTML iframe and PDF.js text layer.
- Dictionary overlay opening passed in both contexts.
- Google URL generation passed in both contexts (udm=50 and selected term verified using a window.open test stub; live Google navigation is not tested in this isolated environment).
- JavaScript syntax checks passed for all 24 inline scripts and sw.js.
- Full live-site integration with the production PDF.js CDN still requires a deployment smoke test.

