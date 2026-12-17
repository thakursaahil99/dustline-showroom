/* ==========================================================================
   Surface finishes for the 3D vehicles.
   Each model's materials are matched by name (first rule that fits wins) and
   get a real-world finish: lacquered paint, chrome, satin metal, rubber...
   A rule is [part of the material name, finish, optional colour].
   Materials without a rule keep the look the model came with (cleaned up).
   ========================================================================== */
export const FINISHES = {
  paint:  { metalness: 0, roughness: 0.5, clearcoat: 1, clearcoatRoughness: 0.03 },          // solid colour under lacquer
  metallic: { metalness: 0.75, roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.03 },    // metal flake under lacquer
  satinPaint: { metalness: 0.5, roughness: 0.45, clearcoat: 0.35, clearcoatRoughness: 0.35 },
  gloss:  { color: "#050506", metalness: 0, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.04 },
  chrome: { color: "#e6e7ea", metalness: 1, roughness: 0.07 },
  alloy:  { color: "#a9acb1", metalness: 1, roughness: 0.28 },
  steel:  { color: "#7d8085", metalness: 1, roughness: 0.36 },
  dark:   { color: "#2b2d31", metalness: 1, roughness: 0.38 },
  plastic: { color: "#0e0f10", metalness: 0, roughness: 0.62 },
  rubber: { color: "#0f0f10", metalness: 0, roughness: 0.88 },
  lens:   { color: "#dfe6ee", metalness: 0.2, roughness: 0.05 },
  redLens: { color: "#5a0306", metalness: 0, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.02 },
  glass:  { color: "#0a0d10", metalness: 0, roughness: 0.03, transparent: true, opacity: 0.62, envMapIntensity: 1.15 },
  keepGloss: { roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.18 },                  // photo-textured scans
};

export const LOOKS = {
  "lamborghini-huracan": [["MaterialView38", "metallic", "#0a5f7d"], ["MaterialView8", "gloss"], ["MaterialView37", "alloy"]],
  "lamborghini-aventador-ultimae": [["Body_Color", "metallic", "#8d9196"], ["Brake_Caliper", "paint", "#8f0a0a"], ["Black_Metal", "gloss"], ["Tire", "rubber"], ["Brake_Disc", "steel"], ["Chrome", "chrome"], ["Aluminium", "alloy"]],
  "porsche-911": [["coat", "skip"], ["paint", "metallic", "#6d7277"], ["silver", "alloy"], ["rubber", "rubber"], ["plastic", "plastic"], ["full_black", "plastic"], ["window", "glass"]],
  "porsche-911-gt3-rs": [["EXT_Carpaint", "paint", "#c8460a"], ["INT_Carpaint", "plastic"], ["EXT_Tyre", "rubber"], ["EXT_Rim", "dark"], ["EXT_Glass_Windows", "glass"], ["EXT_Front_Light_chrome", "chrome"], ["EXT_Front_Light", "chrome"], ["EXT_Glass_Light_INT", "redLens"], ["EXT_Disc", "steel"], ["Brake_Caliper", "paint", "#c99a12"]],
  "mustang-gt": [["Paint", "paint", "#d98a06"], ["Coloured", "gloss"], ["Wheel1A", "gloss"], ["Grille2A", "plastic"], ["Lights", "chrome"], ["BadgeA", "chrome"], ["GlassRed", "redLens"], ["paint1Mtl", "paint", "#101d6b"]],
  "nissan-gtr-r35": [["lambert1", "metallic", "#8e0c0f"], ["plastic", "plastic"], ["tire", "rubber"], ["wheel", "dark"], ["stop_red", "redLens"], ["bottomBumpers", "plastic"]],
  "toyota-gr-supra": [["_tire", "rubber"], ["carpaint", "paint", "#a30b0d"], ["rimDark", "gloss"], ["plasticblack", "plastic"], ["plasticGlossy", "gloss"], ["reflect_bumpL", "chrome"]],
  "range-rover-sport-svr": [["Tires", "rubber"], ["Grid", "gloss"], ["Breaks", "plastic"], ["Bamper", "plastic"], ["Main", "lacquer"], ["Doors", "lacquer"]],
  "defender-110": [["Material.005", "paint", "#1d2a1c"], ["rubber", "rubber"], ["matteblack", "plastic"], ["blackplastic", "plastic"], ["black_chrome", "satinPaint", "#0b0b0c"], ["chrome", "steel"]],
  "jeep-wrangler": [["aiCarPaint1", "lacquer"], ["aiStandardSurface5", "chrome"]],
  "mercedes-g500": [["Material_u", "lacquer"]],

  "ducati-panigale-v4": [["body_red", "paint", "#b30306"], ["body_black", "gloss"], ["tyre", "rubber"], ["polish", "chrome"], ["heavy_mattle", "alloy"], ["plastic", "plastic"]],
  "kawasaki-ninja-h2r": [["greenstripe", "metallic", "#1c7a10"], ["silverh2", "chrome"], ["tire", "rubber"], ["tread", "rubber"], ["velgh2r", "dark"], ["blackgloss", "gloss"], ["carbon", "keepGloss"], ["engineblack", "dark"]],
  "kawasaki-ninja-650": [["material_0", "keepGloss"]],
  "ducati-supersport": [["paintRed", "paint", "#a80508"], ["carpaint_red", "paint", "#a80508"], ["tire", "rubber"], ["plastic_rough", "plastic"], ["metal_black", "dark"], ["chrome", "alloy"]],
  "yamaha-r3": [["caucho", "rubber"], ["aluminio_blanco", "alloy"], ["plastico_blanco", "paint", "#c9ccd2"], ["plastico_negro.001", "metallic", "#0a2fae"], ["metal_azul", "metallic", "#0a2fae"], ["plastico_negro", "plastic"]],
  "suzuki-gsx-r750": [["Paint_-_Red", "paint", "#b00d10"], ["Paint_-_Black", "gloss"], ["Roue", "rubber"]],
  "ducati-monster-796": [["Material_u1", "keepGloss"]],
  "ducati-xdiavel-s": [["tire", "rubber"], ["b_body", "gloss"], ["chrome", "chrome"], ["black_m", "gloss"], ["silver", "alloy"], ["g_body", "dark"]],
  "harley-breakout": [],
  "triumph-bonneville-t100": [["textured", "keepGloss"]],
  "honda-africa-twin": [["material_", "keepGloss"]],
  "bmw-r-ninet": [["Material.046", "alloy", "#8a5a22"], ["Material.048", "chrome"], ["Material.031", "rubber"], ["Material.039", "alloy"], ["Material.033", "alloy"]],
};
FINISHES.lacquer = { clearcoat: 1, clearcoatRoughness: 0.04 };   // keep the model's own colour map, add lacquer
