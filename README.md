# timeline.aaronnorling.com

This is a static timeline project for a Nazarene Course of Study class. The site is generated from `timeline.csv` and the HTML template in `src/template.html`.

## Build

Install dependencies:

```bash
npm install
```

Build the site:

```bash
npm run build
```

The build output is written to `build/`:

- `build/index.html`
- `build/styles.css`

To preview the built site locally:

```bash
npm run serve
```

Then open `http://localhost:8080`.

## Development

Update timeline entries in `timeline.csv`. The build script reads that file, renders timeline items into `src/template.html`, and writes the finished HTML asset to `build/index.html`.

Useful scripts:

```bash
npm run html
npm run css
npm run watch:html
npm run watch:css
```

## License

MIT License. Copyright (c) Aaron Norling.
