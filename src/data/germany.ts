import GeoJSON from "ol/format/GeoJSON";
import VectorSource from "ol/source/Vector";
import type Feature from "ol/Feature";
import type { Geometry } from "ol/geom";

const HOSPITALS_URL = "/data/hospitals.geojson";

/**
 * Load the locally downloaded hospital GeoJSON.
 * Keeping the data local avoids repeated calls to the external data service.
 */
export async function createHospitalSource(): Promise<VectorSource<Feature<Geometry>>> {
  const response = await fetch(HOSPITALS_URL, { cache: "force-cache" });
  if (!response.ok) {
    throw new Error(
      `Hospital dataset could not be loaded (HTTP ${response.status}). ` +
      "Run: python scripts/download_datasets.py"
    );
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("json")) {
    throw new Error(
      "The hospital data URL returned HTML instead of GeoJSON. " +
      "Make sure public/data/hospitals.geojson exists in the project root and restart Vite."
    );
  }
  const geojson = await response.json();
  if (geojson?.type !== "FeatureCollection" || !Array.isArray(geojson.features)) {
    throw new Error("The hospital GeoJSON is invalid. Download the dataset again.");
  }

  const source = new VectorSource<Feature<Geometry>>({
    features: new GeoJSON().readFeatures(geojson, {
      dataProjection: "EPSG:4326",
      featureProjection: "EPSG:3857",
    }) as Feature<Geometry>[],
  });

  if (source.getFeatures().length === 0) {
    throw new Error("The hospital dataset contains no mapped locations.");
  }

  addLocalDensity(source);
  return source;
}

/**
 * Calculate the number of hospitals within a 15 km radius of each hospital.
 * A spatial grid avoids comparing every feature with every other feature.
 * This local-neighbour count drives the heatmap's density thresholds.
 */
function addLocalDensity(source: VectorSource<Feature<Geometry>>) {
  const cellSize = 10_000;
  const radius = 15_000;
  const radiusSquared = radius * radius;
  const features = source.getFeatures();
  const cells = new Map<string, Feature<Geometry>[]>();

  const getPoint = (feature: Feature<Geometry>) => {
    const geometry = feature.getGeometry();
    if (!geometry || geometry.getType() !== "Point") return null;
    return (geometry as import("ol/geom").Point).getCoordinates();
  };
  const cellKey = (x: number, y: number) =>
    `${Math.floor(x / cellSize)}:${Math.floor(y / cellSize)}`;

  for (const feature of features) {
    const coordinate = getPoint(feature);
    if (!coordinate) continue;
    const key = cellKey(coordinate[0], coordinate[1]);
    const bucket = cells.get(key);
    if (bucket) bucket.push(feature);
    else cells.set(key, [feature]);
  }

  for (const feature of features) {
    const coordinate = getPoint(feature);
    if (!coordinate) {
      feature.set("localDensity", 1, true);
      continue;
    }

    const [x, y] = coordinate;
    const gx = Math.floor(x / cellSize);
    const gy = Math.floor(y / cellSize);
    let count = 0;

    for (let dx = -2; dx <= 2; dx++) {
      for (let dy = -2; dy <= 2; dy++) {
        const bucket = cells.get(`${gx + dx}:${gy + dy}`);
        if (!bucket) continue;
        for (const candidate of bucket) {
          const other = getPoint(candidate);
          if (!other) continue;
          const ox = other[0] - x;
          const oy = other[1] - y;
          if (ox * ox + oy * oy <= radiusSquared) count++;
        }
      }
    }

    feature.set("localDensity", count, true);
  }
}
