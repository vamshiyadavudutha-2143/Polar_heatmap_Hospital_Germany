import HeatmapLayer from "ol/layer/Heatmap";
import type Feature from "ol/Feature";
import type { Geometry } from "ol/geom";
import type VectorSource from "ol/source/Vector";
import type { HeatmapSettings } from "../types";

export function createHeatmap(
  source: VectorSource<Feature<Geometry>>,
  settings: HeatmapSettings,
): HeatmapLayer<VectorSource<Feature<Geometry>>> {
  return new HeatmapLayer({
    source,
    gradient: ["#1746ff", "#00bfff", "#ffe600", "#ff8c00", "#e60026"],
    radius: settings.radius,
    blur: settings.blur,
    opacity: 0.9,
    weight: (feature) => {
      const density = Number(feature.get("localDensity") ?? 1);
      const range = Math.max(1, settings.highThreshold - settings.lowThreshold);
      return Math.max(0, Math.min(1, (density - settings.lowThreshold) / range));
    },
  });
}
