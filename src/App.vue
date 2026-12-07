<script setup lang="ts">
import { reactive } from "vue";
import MapView from "./components/MapView.vue";
import SettingsPanel from "./components/SettingsPanel.vue";
import type { HeatmapSettings } from "./types";

const settings = reactive<HeatmapSettings>({
  enabled: true,
  lowThreshold: 1,
  highThreshold: 8,
  radius: 14,
  blur: 22,
});

function updateSettings(next: Partial<HeatmapSettings>) {
  Object.assign(settings, next);
}
</script>

<template>
  <main class="app">
    <MapView :settings="settings" />
    <SettingsPanel :model-value="settings" @update:model-value="updateSettings" />
    <div class="map-label">GERMANY · HOSPITAL LOCATION DENSITY</div>
    <div class="attribution">Hospital data: Destatis-derived directory · © OpenStreetMap contributors (basemap)</div>
  </main>
</template>
