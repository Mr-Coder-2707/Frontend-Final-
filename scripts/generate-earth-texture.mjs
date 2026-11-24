/**
 * Generates the CARBONA globe texture: a real-geography, full 360°
 * equirectangular world map (all continents, every hemisphere) painted
 * in the brand palette — teal ocean, warm sand landmasses, cream ice.
 *
 * Replaces the previous half-empty texture that was flattened from a
 * single hero view (continents only on one hemisphere).
 *
 * Usage: node scripts/generate-earth-texture.mjs
 * Inputs: node_modules/world-atlas/countries-50m.json (Natural Earth)
 * Output: public/earth-equirect.png (4096 x 2048)
 */

import { readFileSync } from "node:fs";
import * as d3 from "d3-geo";
import * as topojson from "topojson-client";
import sharp from "sharp";

const W = 4096;
const H = 2048;

// Brand palette sampled from the original painted earth.
const OCEAN_TOP = "#134736";
const OCEAN_MID = "#114631";
const OCEAN_BOTTOM = "#0e3a28";
const LAND_SAND = "#dfb877";
const LAND_EDGE = "#b98f52";
const COAST_GLOW = "#f2e3bc";
const ICE_FILL = "#efe8d1";
const ICE_EDGE = "#f7f2e0";

const topo = JSON.parse(
  readFileSync("node_modules/world-atlas/countries-50m.json", "utf8"),
);
const countries = topojson.feature(topo, topo.objects.countries);

// Plate carrée: lon -180..180 maps to x 0..W, lat 90..-90 maps to y 0..H.
const projection = d3
  .geoEquirectangular()
  .scale(W / (2 * Math.PI))
  .translate([W / 2, H / 2])
  .rotate([0, 0]);
const path = d3.geoPath(projection);

const landPaths = [];
const icePaths = [];
for (const feature of countries.features) {
  const name = feature.properties?.name ?? "";
  const d = path(feature);
  if (!d) continue;
  // Snow/ice masses get the pale cream treatment, matching the brand's
  // cream accents; everything else is painted warm sand.
  if (name === "Antarctica" || name === "Greenland") icePaths.push(d);
  else landPaths.push(d);
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="ocean" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${OCEAN_TOP}"/>
      <stop offset="0.45" stop-color="${OCEAN_MID}"/>
      <stop offset="1" stop-color="${OCEAN_BOTTOM}"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#ocean)"/>
  <path d="${landPaths.join(" ")} ${icePaths.join(" ")}" fill="none" stroke="${COAST_GLOW}" stroke-opacity="0.3" stroke-width="16" stroke-linejoin="round"/>
  <path d="${landPaths.join(" ")}" fill="${LAND_SAND}" stroke="${LAND_EDGE}" stroke-width="3" stroke-linejoin="round"/>
  <path d="${icePaths.join(" ")}" fill="${ICE_FILL}" stroke="${ICE_EDGE}" stroke-width="3" stroke-linejoin="round"/>
</svg>`;

await sharp(Buffer.from(svg))
  .png({ compressionLevel: 9 })
  .toFile("public/earth-equirect.png");

console.log(`earth-equirect.png written (${W}x${H})`);
