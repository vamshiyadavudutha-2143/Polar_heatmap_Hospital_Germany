# POLAR Heatmap — Germany Hospitals

A standalone Vue 3 + OpenLayers heatmap demonstration using the Germany hospital location GeoJSON dataset.

## Run on Windows

1. Extract the ZIP and open the `polar_project` folder in VS Code (the folder containing `package.json`).
2. The ZIP already includes `public/data/hospitals.geojson` with 2,758 hospital records. No separate data download or copy is required.
3. Run:

   ```powershell
   npm install
   npm run dev
   ```

5. Open the localhost URL printed by Vite.

To check TypeScript and create a production build:

```powershell
npm run build
```

## Project functionality

- One real-world dataset: hospital locations in Germany.
- Reads the local `public/data/hospitals.geojson` file; the map does not query the hospital service every time it starts.
- Automatically fits the map to the extent of the loaded hospital locations.
- Calculates local hospital concentration using a 15 km neighbourhood around each hospital. A spatial grid is used to avoid an all-pairs comparison.
- Blue indicates lower local concentration, yellow indicates medium concentration, and red indicates higher concentration.
- Controls: show/hide heatmap, low/high density thresholds, heat radius and blur.
- Displays loading/error state and the number of loaded hospital records.
- Updates the existing heatmap layer in place rather than rebuilding the map when controls change.

## Dataset and attribution

The bundled hospital GeoJSON was supplied by the user after a successful download from a public ArcGIS FeatureServer described as a Germany hospital directory based on Destatis-derived information. The download script retains the source attributes and point coordinates. The bundled dataset contains 2,758 features. Verify the source's date and licensing conditions before redistributing the raw dataset.

Basemap: © OpenStreetMap contributors.

## Important POLAR integration note

This repository is a standalone Vue/OpenLayers demonstration. The reusable heatmap core is in `packages/plugin-heatmap/src/heatmapCore.ts`. Native POLAR plugin registration, host map access, layer lookup and settings UI cannot be verified or completed without the exact POLAR host repository/version and its plugin API. Official repository: https://github.com/Dataport/polar
