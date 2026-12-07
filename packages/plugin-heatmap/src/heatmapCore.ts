import HeatmapLayer from "ol/layer/Heatmap";
import type Feature from "ol/Feature";
import type { Geometry } from "ol/geom";
import type VectorSource from "ol/source/Vector";

export interface PolarHeatmapOptions {
  lowThreshold: number;
  highThreshold: number;
  radius: number;
  blur: number;
  weightProperty?: string;
}

export function createPolarHeatmapLayer(
  source: VectorSource<Feature<Geometry>>,
  options: PolarHeatmapOptions,
) {
  const property = options.weightProperty ?? "localDensity";
  return new HeatmapLayer({
    source,
    gradient: ["#1746ff", "#00bfff", "#ffe600", "#ff8c00", "#e60026"],
    radius: options.radius,
    blur: options.blur,
    weight: (feature) => {
      const density = Number(feature.get(property) ?? 1);
      const range = Math.max(1, options.highThreshold - options.lowThreshold);
      return Math.max(0, Math.min(1, (density - options.lowThreshold) / range));
    },
  });
}
