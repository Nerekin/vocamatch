# VocaMatch

**VocaMatch** is a web platform designed to help music producers, creators, and beginners find virtual vocalists across **Vocaloid**, **Synthesizer V**, and **UTAU / OpenUTAU** based on engine compatibility, vocal language, budget (`Free`, `Trial`, `Paid`), and `Commercial Use` licensing terms.

## Key Features

- **5-Step Vocalist Configurator:** Step-by-step matching by genre, language, budget, usage goal, and synthesis engine, including a beginner-friendly mode and technical details view.
- **Voicebank Catalog & Audio Previews:** Filterable voicebank database with genre/engine/language filters, favorites saved in `localStorage`, art gallery modal support, and inline audio previews.
- **Synchronous A/B Timbre Comparison:** Compare two vocalists side by side with synchronized playback, slot switching while preserving timecode, and automatic fallback handling when no shared demo phrase is available.
- **Commercial Use & License Visibility:** Clear pricing and licensing indicators (including `Personal Use`, `Commercial Use`, `Piapro Character License (PCL)`, and creator/attribution rules) alongside a project budget calculator.
- **Engines Overview & Multi-Engine Characters:** Comparison of Vocaloid, Synthesizer V, and UTAU / OpenUTAU—including glossary tooltips (`X-SAMPA`, `Cross-lingual`, `Vocal Modes`) and characters available across multiple engines (such as Kasane Teto, GUMI, and Hatsune Miku).
- **Media Hub, NBU Exchange Widget & Request Form:** Embedded media/map containers, live NBU currency conversion (`USD` and `JPY` to `UAH` with fallback values), FAQ accordion, and a validated request form (`+380...` phone and email checks with a confirmation modal).

## Project Structure

```text
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Pages deployment workflow for ./code
├── code/
│   ├── index.html              # Main landing page markup and SEO metadata
│   ├── robots.txt              # Search engine indexing rules
│   ├── css/
│   │   └── styles.css          # Theme variables, layout styles, and utilities
│   ├── data/
│   │   └── voicebanks.json     # Voicebank dataset, pricing, demos, and license notes
│   ├── js/
│   │   ├── main.js             # Core initialization and shared state
│   │   ├── configurator.js     # 5-step configurator and budget calculator logic
│   │   ├── catalog.js          # Catalog filtering, favorites, and audio previews
│   │   ├── audioplayer.js      # Global player and synchronous A/B comparison
│   │   ├── forms.js            # NBU exchange rate widget and form validation
│   │   └── i18n.js             # UA / EN interface localization
│   └── assets/
│       ├── logo/               # Brand logo assets
│       ├── hero/               # Hero background media
│       ├── icons/              # UI and feature icons
│       ├── characters/         # Voicebank portraits
│       └── audio/              # Demo audio clips
└── README.md
```

## Running Locally

Because the application loads `code/data/voicebanks.json` via `fetch`, serve the project over a local HTTP server rather than opening `index.html` directly via `file://`:

1. Clone the repository:

```bash
git clone https://github.com/Nerekin/vocamatch.git
cd vocamatch
```

2. Start a local static server from the `code` directory (for example, using Python):

```bash
cd code
python -m http.server 8080
```

3. Open `http://localhost:8080` in your browser.

## Deployment

- **Live Demo (Netlify):** [https://vocamatch.netlify.app/](https://vocamatch.netlify.app/) (Publish directory: `code`).
- **GitHub Pages:** Automated via `.github/workflows/deploy.yml`, which uploads `./code` as the Pages artifact on pushes to `main`.
- **Vercel & Netlify:** The static site lives inside `./code` and uses relative paths (`./assets/...`, `./data/voicebanks.json`), so set the **Root Directory** (Vercel) or **Publish directory** (Netlify) to `code`.

## Disclaimer

Voicebank prices, availability, and `Commercial Use` statuses shown on VocaMatch are provided for informational and reference purposes only. Always verify current licensing terms and EULA guidelines directly with the respective rights holders before commercial release.

## License

The source code of this repository is licensed under the **GNU General Public License v3.0** ([GPL-3.0](./LICENSE)) — derivative works distributed to others must also be made available under compatible open-source terms.

Note that third-party vocal synthesis engines, voicebanks, character names, artwork, and audio demos remain subject to their respective developers' and rights holders' licensing terms (such as EULA, Piapro Character License, or community voicebank guidelines).
