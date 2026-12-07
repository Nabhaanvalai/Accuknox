# CNAPP Dashboard

A simple frontend assignment built with React, Vite and Zustand. The layout follows the supplied reference: a search header, category sections, widget cards and an Add Widget side panel. Widgets use sample text, as allowed by the assignment. No backend, credentials or charting library is needed.

## Run locally

1. Install Node.js 22.12 or newer (tested with Node.js 24).
2. Extract the ZIP and open a terminal in the folder containing `package.json`.
3. Install the locked dependencies:
   ```sh
   npm ci
   ```
4. Start the development server:
   ```sh
   npm run dev
   ```
5. Open the local URL printed in the terminal (normally http://127.0.0.1:5173).

## Use the dashboard

- Click **Add Widget** inside a category to open its panel. The top button opens the first category; the category selector lets you choose another.
- Enter a widget name and text, then click **Add widget**. Both fields are required. This also saves any checkbox changes in the panel.
- Click the **×** on a card to remove it from the dashboard.
- In the panel, uncheck existing widgets and click **Confirm selection** to remove them. Recheck them to restore them. **Cancel**, the close button and Escape discard pending panel changes.
- Search matches widget names and text across **all** categories, including removed widgets. Use **Add to dashboard** on a removed result to restore it.
- Zustand manages changes locally and persists them in the browser's localStorage. Refreshing retains changes. To reset sample data, remove the `cnapp-dashboard-v1` localStorage entry in browser developer tools and refresh.

## Verify and build

```sh
npm test
npm run build
npm run preview
```

The preview command serves the production build, normally at http://127.0.0.1:4173. Build output is in `dist/`.

## Assignment checklist

| Requirement | Implementation |
| --- | --- |
| JSON with categories and multiple widgets | `src/data/dashboard.json` |
| Dynamically add/remove widgets within categories | React cards and side panel in `src/App.jsx` |
| Widget name and text inputs | Validated Add Widget form |
| Cross icon and category checkboxes for removal | Card remove button and Confirm selection |
| Search all widgets | Case-insensitive name/text search, including removed widgets |
| Local store management | Zustand with localStorage persistence in `src/store.js` |
| Shareable source and local run steps | Source ZIP and this README |

## Files

- `src/App.jsx`: dashboard, search and widget panel.
- `src/store.js`: add, remove/restore and selection actions.
- `src/data/dashboard.json`: initial categories and sample widgets.
- `src/styles.css`: responsive desktop, tablet and phone layout.
- `src/App.test.jsx`: interaction tests for the assignment requirements.

Removing a widget hides it instead of deleting its definition so the category checklist can restore it. Sample figures are static assignment content, not live security data. There is no login, API or deployment requirement.
