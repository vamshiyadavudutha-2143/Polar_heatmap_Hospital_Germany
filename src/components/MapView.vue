<script setup lang="ts">
import { onMounted, onBeforeUnmount, watch, ref } from "vue";
import Map from "ol/Map";
import View from "ol/View";
import TileLayer from "ol/layer/Tile";
import OSM from "ol/source/OSM";
import { fromLonLat } from "ol/proj";
import { createHospitalSource } from "../data/germany";
import { createHeatmap } from "../plugin/heatmap";
import type { HeatmapSettings } from "../types";

const props = defineProps<{ settings: HeatmapSettings }>();
const target = ref<HTMLDivElement | null>(null);
const featureCount = ref(0);
const loading = ref(true);
const dataError = ref("");
let map: Map | undefined;
let overlay: ReturnType<typeof createHeatmap> | undefined;
let disposed = false;

async function loadHospitals() {
  if (!map) return;
  loading.value = true;
  dataError.value = "";
  try {
    const source = await createHospitalSource();
    if (disposed || !map) return;

    featureCount.value = source.getFeatures().length;
    overlay = createHeatmap(source, props.settings);
    map.addLayer(overlay);
    overlay.setVisible(props.settings.enabled);

    const extent = source.getExtent();
    if (extent.every(Number.isFinite)) {
      map.getView().fit(extent, {
        padding: [90, 60, 90, 390],
        maxZoom: 8,
        duration: 350,
      });
    }
  } catch (error) {
    if (!disposed) {
      dataError.value = error instanceof Error ? error.message : "Could not load hospital data.";
    }
  } finally {
    if (!disposed) loading.value = false;
  }
}

function updateLayer() {
  if (!overlay) return;
  overlay.setVisible(props.settings.enabled);
  overlay.setRadius(props.settings.radius);
  overlay.setBlur(props.settings.blur);
  // The weight callback reads the current reactive threshold settings.
  overlay.changed();
}

onMounted(() => {
  map = new Map({
    target: target.value!,
    layers: [new TileLayer({ source: new OSM() })],
    view: new View({ center: fromLonLat([10.45, 51.16]), zoom: 6 }),
  });
  loadHospitals();
});

watch(
  () => [
    props.settings.enabled,
    props.settings.lowThreshold,
    props.settings.highThreshold,
    props.settings.radius,
    props.settings.blur,
  ],
  updateLayer,
);

onBeforeUnmount(() => {
  disposed = true;
  if (map && overlay) map.removeLayer(overlay);
  map?.setTarget(undefined);
  map = undefined;
  overlay = undefined;
});
</script>

<template>
  <div ref="target" class="map"></div>
  <div class="layer-info">
    <strong>German hospitals</strong>
    <span v-if="loading">Loading local hospital dataset…</span>
    <span v-else-if="dataError" class="data-error">{{ dataError }}</span>
    <span v-else>{{ featureCount.toLocaleString() }} hospital locations · {{ settings.enabled ? "heatmap visible" : "heatmap hidden" }}</span>
  </div>
</template>
