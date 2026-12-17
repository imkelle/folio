# Folio

An anime and manga tracker for remembering the last episode you watched or chapter you read. The six fictional series let you explore the library before adding your own.

**[Live Demo](https://imkelle.github.io/folio/)** · No sign-in required. Changes stay in your browser. Use sample data for the demo.

[![Folio with a featured series, progress controls and five typographic cover designs](assets/preview.jpg)](https://imkelle.github.io/folio/)

## Track a series

- Choose **Add title**, select anime or manga, and enter your progress. Leave the total blank for an ongoing series.
- Use **+** to log one episode or chapter. Reaching a known total marks the series complete.
- Select a cover to edit the progress, score, status, notes or cover image.
- Filter the library by format and status, or open **Stats** to see reading and viewing totals.

## Run locally

Download and extract the repository. In its root folder, run the following command with Python 3 installed.

```sh
python -m http.server 8081 --bind 127.0.0.1
```

Open [localhost:8081](http://localhost:8081). Alternatively, open `index.html` with Live Server in VS Code. No build step or API key is required.

## How it works

[The tracker](scripts/app.js) filters a collection of title records, selects a featured series and calculates statistics. [The sample covers](styles/posters.css) use CSS gradients, shapes and typography. Custom covers are resized in the browser before saving.

## Data and backups

[Local storage](scripts/base.js) keeps entries and covers in this browser at the same site address. Space is limited and clearing site data can remove the library. Use the database button to remove unedited samples or export a backup. Backup files contain notes and covers in plain JSON. Keep them private. Restoring replaces the current collection.
