# WebMorph

A single-page website builder for sketches and screenshots. The project runs locally, keeps drafts in IndexedDB, and generates two versions of a site from one editable layout.

## Start

- Open WebMorph.html in a modern browser for the portable version. It includes the sample photos and all editor code.
- To work from source, use Python 3.10+ and run `python start.py` from this folder. It serves dist/ on http://127.0.0.1:8787/ and opens the editor. Stop with Ctrl+C. The base app has no pip dependencies.
- For optional printed English OCR, install Tesseract with English language data and make the tesseract executable available on PATH before starting Python. Use the address printed by the launcher and choose Local OCR during import. No image file is saved by the Python handler.
- For optional generative recognition, choose Vision model. Enter your own CORS-enabled OpenAI-compatible chat completions endpoint and multimodal model name. HTTPS or a local loopback address is required. Your image goes to that service only when you choose it and generate. Never put secret keys in the editor. Configure provider authentication on a trusted server if needed. A model or API subscription is not included.

## Five-minute demonstration

1. Start from Roam Travel. Click its heading, edit Content and change the text color. Drag a layer to move it or drag its bottom-right handle to resize. Select components from Layers if they overlap. Arrange in desktop mode. Phone mode computes a stacked layout.
2. Click **Try a sample sketch**, then **Generate website**. Alternatively drop a PNG, JPEG or WebP up to 12 MB. Choose Hand-drawn wireframe for a dark sketch on plain white paper. Separate shapes clearly. Draw a wide crossed box for a photo, a short rectangle for a button and a long rectangle for an input.
3. Review the detected layers. Local computer vision uses editable placeholder text and sample pictures for sketch image slots. Select another component type from Properties to correct a classification. Replace images as needed. Use # plus a layer ID for an internal link. Click the empty canvas for page dimensions. The project name opens a menu for renaming, starting blank or reopening the sample.
4. Press Ctrl+S for a named checkpoint in Version history. Undo/redo with Ctrl+Z/Y. Up to 12 snapshots and one draft are kept per browser origin. Clearing browser storage removes drafts. Before switching browsers export your work.
5. In Database create customers and orders. Add a customer_id column to orders referencing customers.id. Examine or save the SQL. Execute it separately in SQLite with foreign keys enabled. This is a schema designer. There is no automatic database server.
6. In API builder, enter a CORS-enabled GET URL. Map a JSON field like data.0.title to a heading. Test GET and save the binding. For POST supply a static JSON body and choose a link or button trigger. Preview and exported sites send configured requests. Use test endpoints only during demos. Variables from input fields, authentication and private credentials are outside this version.
7. Open Code to inspect files. Preview desktop, tablet and phone. Export ZIP contains index.html, styles.css, images, schema.sql, optional api.js and a React project. For React use Node 22+, enter the react folder and run npm install then npm run dev. Downloaded ZIPs are website source, not editable builder backups.

## Architecture and tradeoffs

- dist/vision.js samples the dominant background, thresholds foreground pixels and labels eight-connected regions. It groups letters, estimates component types from size, density, color diversity and aspect ratio, and crops image regions. Optional vision output is parsed as a restricted list of layer types, numbers, text and hex colors. It does not execute model code.
- dist/ocr.js merges OCR line boxes into the editable layout. start.py runs Tesseract only on explicit OCR requests from the local editor.
- dist/app.js manages the document, drag/resize interaction, inspector, keyboard shortcuts, history and IndexedDB. dist/ui.js supplies controls, icons and dialog helpers. dist/editor.css styles the workspace.
- dist/generator.js converts one document to HTML, CSS, JSX, SQL and a UTF-8 ZIP. CSS uses container units for desktop/tablet scaling and a stacked layout below 641 px. dist/tools.js implements preview, schema and API controls.
- Recognition is approximate. Busy backgrounds, touching shapes, rotated photos, drawings in poor lighting and text over photographs can merge or split layers. No automatic recognition mode guarantees pixel-perfect output. The phone arrangement is generated and desktop geometry is the source of truth. Review links and text wrapping before use.
- Static site publication and local file mode use local CV or a user-configured vision service. Python OCR is available only with the local launcher. Browser storage and clipboard access can vary when opening a file directly.

## Tests

From the project root run `node test.cjs` with Node 20 or newer. The suite uses a minimal DOM substitute, synthetic pixels, and mocked network data. Pass an output path such as `node test.cjs check.zip` to save a test export for archive inspection. Run `python portable.py` to rebuild the single-file edition from dist/.
