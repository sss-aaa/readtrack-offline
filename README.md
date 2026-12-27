# ReadTrack Offline

A lightweight, bilingual reading journal for Arabic and English. Track books, update page progress, filter by reading status, and export or restore a JSON backup. The interface supports right-to-left Arabic and responsive layouts.

## Getting started

Open `index.html` in a modern browser. No installation or account is required. Use the language button to switch between Arabic and English.

Books are saved in the browser's local storage. Storage behavior for local files varies by browser, so export a backup before moving the folder or changing browsers. Importing a backup replaces the current library after confirmation.

## Development

The application uses plain HTML, CSS, and JavaScript with no runtime dependencies. For an HTTP development server, serve this directory with any local static server. To run the core tests, install Node.js 18 or later and run

```sh
npm test
```

## Files

- `index.html` contains the page structure.
- `styles.css` contains responsive styles.
- `core.js` contains validation, progress calculations, and backup parsing.
- `app.js` connects the interface to browser storage.
- `core.test.cjs` contains automated tests for the core functions.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for how to propose changes. Useful improvements include accessibility testing, additional translations, and interface refinements.

## License

Distributed under the [MIT License](LICENSE).
