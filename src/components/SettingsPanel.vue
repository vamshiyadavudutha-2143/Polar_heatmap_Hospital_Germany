<script setup lang="ts">
import type { HeatmapSettings } from "../types";

const props = defineProps<{ modelValue: HeatmapSettings }>();
const emit = defineEmits<{ "update:modelValue": [value: Partial<HeatmapSettings>] }>();

function set<K extends keyof HeatmapSettings>(key: K, value: HeatmapSettings[K]) {
  emit("update:modelValue", { [key]: value } as Partial<HeatmapSettings>);
}
</script>

<template>
  <aside class="panel">
    <div class="brand">
      <div class="mark">H</div>
      <div>
        <p class="eyebrow">GEOSPATIAL ANALYSIS</p>
        <h1>Hospital heatmap</h1>
      </div>
      <span class="status" :class="{ off: !modelValue.enabled }">
        {{ modelValue.enabled ? "ON" : "OFF" }}
      </span>
    </div>

    <p class="intro">
      Explore the distribution and concentration of hospital locations across Germany
      using the downloaded geospatial hospital directory.
    </p>

    <label class="toggle">
      <span><b>Heatmap overlay</b><small>Show or hide hospital density</small></span>
      <input type="checkbox" :checked="modelValue.enabled"
        @change="set('enabled', ($event.target as HTMLInputElement).checked)" />
    </label>

    <label class="control">
      <span>Low density threshold <b>{{ modelValue.lowThreshold }}</b></span>
      <input type="range" min="1" :max="Math.max(1, modelValue.highThreshold - 1)"
        :value="modelValue.lowThreshold"
        @input="set('lowThreshold', Number(($event.target as HTMLInputElement).value))" />
      <small>Areas below this local count appear less intense.</small>
    </label>

    <label class="control">
      <span>High density threshold <b>{{ modelValue.highThreshold }}</b></span>
      <input type="range" :min="Math.min(30, modelValue.lowThreshold + 1)" max="30"
        :value="modelValue.highThreshold"
        @input="set('highThreshold', Number(($event.target as HTMLInputElement).value))" />
      <small>Areas at or above this local count reach the strongest intensity.</small>
    </label>

    <label class="control">
      <span>Heat radius <b>{{ modelValue.radius }} px</b></span>
      <input type="range" min="5" max="35" :value="modelValue.radius"
        @input="set('radius', Number(($event.target as HTMLInputElement).value))" />
      <small>Controls the influence area of each hospital point.</small>
    </label>

    <label class="control">
      <span>Blur <b>{{ modelValue.blur }} px</b></span>
      <input type="range" min="5" max="45" :value="modelValue.blur"
        @input="set('blur', Number(($event.target as HTMLInputElement).value))" />
      <small>Controls how smoothly nearby heat areas blend together.</small>
    </label>

    <div class="legend">
      <b>Hospital concentration</b>
      <div class="gradient"></div>
      <div class="labels">
        <span>Low · Blue</span><span>Medium · Yellow</span><span>High · Red</span>
      </div>
    </div>

    <div class="data-card">
      <b>Dataset</b>
      <span>Germany hospital locations</span>
      <small>2,758 records downloaded successfully. The map uses the local GeoJSON file.</small>
    </div>
  </aside>
</template>
