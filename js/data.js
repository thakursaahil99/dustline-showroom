/* ==========================================================================
   Site data: change the brand, showroom details, vehicles and specs here.
   Every page reads from this file.

   Specs are manufacturer-claimed figures for the model years pictured,
   collected from public sources. Treat them as indicative and confirm
   them before you publish prices or promises.
   ========================================================================== */

window.SITE = {
  brand: "DUSTLINE",
  tagline: "A car and bike showroom for people who measure life in kilometres. Test rides every day.",
  // Placeholder contact details: replace with the real showroom's
  address: "Showroom address, City, State 000000",
  phone: "+91 98765 43210",
  email: "hello@example.com",
  hours: ["Mon–Sat · 10:00–20:00", "Sun · 11:00–18:00"],
  featured: ["ferrari-458", "bmw-s1000rr", "porsche-911"],

  scenes: {
    hero: {
      label: "Home: showroom (cropped)",
      img: "assets/img/scenes/hero-showroom.jpg",
      credit: { title: "Mclaren automobile shop, racing cars showroom, Hopewell Centre, Wan Chai, November 2019 (white)", creator: "GDFam Yow 020", license: "by-sa", lv: "4.0", landing: "https://commons.wikimedia.org/w/index.php?curid=84122934" },
    },
    cars: {
      label: "Home: cars panel",
      img: "assets/img/scenes/choice-cars.jpg",
      credit: { title: "Lamborghini Huracan LP 610-4 Spyder IMG 2644", creator: "Alexander Migl", license: "by-sa", lv: "4.0", landing: "https://commons.wikimedia.org/w/index.php?curid=89076084" },
    },
    bikes: {
      label: "Home: bikes panel",
      img: "assets/img/scenes/choice-bikes.jpg",
      credit: { title: "Ducati Panigale V4 S Corse", creator: "TaurusEmerald", license: "by-sa", lv: "4.0", landing: "https://commons.wikimedia.org/w/index.php?curid=190263140" },
    },
    contact: {
      label: "Contact: riders at sunset",
      img: "assets/img/scenes/contact-rider.jpg",
      credit: { title: "Motorbike riders riding road", creator: "rawpixel", license: "cc0", lv: "1.0", landing: "https://www.rawpixel.com/image/6034773/photo-image-public-domain-free-sunset" },
    },
  },

  // Credits that are not photos (3D model)
  extraCredits: [
    // Taken from the three.js examples. The original Sketchfab page is disabled, so the licence
    // could not be confirmed: check it (or swap the model) before commercial use.
    { what: "3D car model (Build and Ride pages)", title: "Ferrari 458 Italia", creator: "vicent091036 (via three.js examples)", license: "unknown", lv: "", licenseLabel: "Licence not confirmed", licenseUrl: "https://github.com/mrdoob/three.js/tree/dev/examples/models/gltf", landing: "https://github.com/mrdoob/three.js/blob/dev/examples/webgl_materials_car.html", thumb: "" },
  ],
};

window.SPEC_LABELS = {
  engine: "Engine",
  power: "Power",
  torque: "Torque",
  weight: "Weight",
  top: "Top speed",
  accel: "0–100 km/h",
};

/* ---------- Cars ---------- */
window.CARS = [
  {
    id: "ferrari-458",
    brand: "Ferrari",
    name: "458 Italia",
    badge: "458",
    category: "supercar",
    categoryLabel: "Supercar",
    build: true, // this one has the 3D model on the Build page
    model: "assets/models/ferrari.glb",
    modelShadow: "assets/models/ferrari_ao.png",
    img: "assets/img/cars/ferrari-458.jpg",
    cutout: "assets/img/cars/cut/ferrari-458.webp", // background removed; used in the line-up, Home and Ride
    faces: "right", // which way the nose points, so it drives in forwards
    blurb: "A naturally aspirated V8 that revs to 9,000 rpm. The last of its kind, and it sounds like it.",
    specs: { engine: "4,497 cc V8", power: "570 PS", torque: "540 Nm", accel: "3.4 s", top: "325+ km/h" },
    credit: { title: "2011 Ferrari 458 Italia DCT S-A 4.5 Front", creator: "Vauxford", license: "by-sa", lv: "4.0", landing: "https://commons.wikimedia.org/w/index.php?curid=68582851" },
  },
  {
    id: "lamborghini-huracan",
    brand: "Lamborghini",
    name: "Huracán EVO",
    category: "supercar",
    categoryLabel: "Supercar",
    img: "assets/img/cars/lamborghini-huracan.jpg",
    cutout: "assets/img/cars/cut/lamborghini-huracan.webp", // background removed; used in the line-up, Home and Ride
    faces: "left", // which way the nose points, so it drives in forwards
    blurb: "Ten cylinders, all-wheel drive and rear-wheel steering. Theatre at any speed.",
    specs: { engine: "5,204 cc V10", power: "640 PS", torque: "600 Nm", accel: "2.9 s", top: "325+ km/h" },
    credit: { title: "Lamborghini Huracan Evo Genf 2019 1Y7A5452", creator: "Alexander Migl", license: "by-sa", lv: "4.0", landing: "https://commons.wikimedia.org/w/index.php?curid=77664752" },
  },
  {
    id: "porsche-911",
    brand: "Porsche",
    name: "911 Carrera S",
    category: "sports",
    categoryLabel: "Sports car",
    img: "assets/img/cars/porsche-911.jpg",
    cutout: "assets/img/cars/cut/porsche-911.webp", // background removed; used in the line-up, Home and Ride
    faces: "left", // which way the nose points, so it drives in forwards
    blurb: "The 992-generation 911: a daily driver on Monday, a track tool on Sunday.",
    specs: { engine: "2,981 cc twin-turbo flat-6", power: "450 PS", torque: "530 Nm", accel: "3.7 s", top: "308 km/h" },
    credit: { title: "2019 Porsche 911 Carrera S S-A 3.0 Front", creator: "Vauxford", license: "by-sa", lv: "4.0", landing: "https://commons.wikimedia.org/w/index.php?curid=85855652" },
  },
  {
    id: "mustang-gt",
    brand: "Ford",
    name: "Mustang GT",
    category: "muscle",
    categoryLabel: "Muscle",
    img: "assets/img/cars/mustang-gt.jpg",
    cutout: "assets/img/cars/cut/mustang-gt.webp", // background removed; used in the line-up, Home and Ride
    faces: "left", // which way the nose points, so it drives in forwards
    blurb: "A 5.0-litre V8, rear-wheel drive and a soundtrack that turns every tunnel into a concert hall.",
    specs: { engine: "5,038 cc V8", power: "450 PS", torque: "529 Nm", accel: "4.3 s", top: "250 km/h" },
    credit: { title: "2019 Ford Mustang GT Blue", creator: "MrWalkr", license: "by-sa", lv: "4.0", landing: "https://commons.wikimedia.org/w/index.php?curid=120404648" },
  },
  {
    id: "defender-110",
    brand: "Land Rover",
    name: "Defender 110",
    category: "offroad",
    categoryLabel: "Off-road",
    img: "assets/img/cars/defender-110.jpg",
    cutout: "assets/img/cars/cut/defender-110.webp", // background removed; used in the line-up, Home and Ride
    faces: "right", // which way the nose points, so it drives in forwards
    blurb: "The classic box. Permanent four-wheel drive and a low-range box for places without roads.",
    specs: { engine: "2,198 cc turbo-diesel", power: "122 PS", torque: "360 Nm", accel: "≈ 16 s", top: "145 km/h" },
    credit: { title: "Land Rover Defender 110 Station Wagon 2016 - front", creator: "DeFacto", license: "by-sa", lv: "4.0", landing: "https://commons.wikimedia.org/w/index.php?curid=50908293" },
  },
];

/* ---------- Bikes ----------
   cutout: background-removed PNG used in the carousel
   photo:  the original photo (used on Home and Credits)
   colors: [top, bottom] of the carousel background gradient            */
window.BIKES = [
  {
    id: "bmw-s1000rr",
    brand: "BMW Motorrad",
    name: "S 1000 RR",
    year: "2010",
    type: "Superbike",
    cutout: "assets/img/bikes/bmw-s1000rr.webp",
    photo: "assets/img/bikes/photos/bmw-s1000rr.jpg",
    colors: ["#5a4708", "#efe3b4"],
    blurb: "BMW's first superbike, and it arrived as the most powerful in its class.",
    specs: { engine: "999 cc inline-4", power: "193 hp", torque: "112 Nm", weight: "204 kg", top: "299+ km/h" },
    credit: { title: "BMW S1000 RR Studio", creator: "Stefan Krause, Germany", license: "by-sa", lv: "3.0", landing: "https://commons.wikimedia.org/w/index.php?curid=10024325" },
  },
  {
    id: "kawasaki-zx10r",
    brand: "Kawasaki",
    name: "Ninja ZX-10R",
    year: "2018",
    type: "Superbike",
    cutout: "assets/img/bikes/kawasaki-zx10r.webp",
    photo: "assets/img/bikes/photos/kawasaki-zx10r.jpg",
    colors: ["#143a10", "#cfe6c1"],
    blurb: "Built on what Kawasaki learned winning World Superbike titles.",
    specs: { engine: "998 cc inline-4", power: "200 PS", torque: "114 Nm", weight: "206 kg", top: "299 km/h" },
    credit: { title: "Kawasaki Ninja ZX-10R - Mondial de l'Automobile de Paris 2018 - 004", creator: "Thesupermat", license: "by-sa", lv: "4.0", landing: "https://commons.wikimedia.org/w/index.php?curid=73802402" },
  },
  {
    id: "ktm-1290-super-duke-r",
    brand: "KTM",
    name: "1290 Super Duke R",
    year: "2014",
    type: "Hyper naked",
    cutout: "assets/img/bikes/ktm-1290-super-duke-r.webp",
    photo: "assets/img/bikes/photos/ktm-1290-super-duke-r.jpg",
    colors: ["#6a2a06", "#f6d3b6"],
    blurb: "\"The Beast\". A huge V-twin with no fairing to hide behind.",
    specs: { engine: "1,301 cc V-twin", power: "180 hp", torque: "144 Nm", weight: "189 kg dry", top: "290 km/h" },
    credit: { title: "KTM 1290 Super Duke R", creator: "Cjp24", license: "by-sa", lv: "4.0", landing: "https://commons.wikimedia.org/w/index.php?curid=40027869" },
  },
  {
    id: "yamaha-r1",
    brand: "Yamaha",
    name: "YZF-R1",
    year: "1998",
    type: "Superbike",
    cutout: "assets/img/bikes/yamaha-r1.webp",
    photo: "assets/img/bikes/photos/yamaha-r1.jpg",
    colors: ["#11365a", "#cfe0ef"],
    blurb: "The original R1 that rewrote the litre-class rulebook. A modern classic.",
    specs: { engine: "998 cc inline-4", power: "150 PS", torque: "108 Nm", weight: "177 kg dry", top: "270 km/h" },
    credit: { title: "1998 Yamaha YZF-R1 in the Yamaha Communication Plaza", creator: "Rainmaker47", license: "by-sa", lv: "4.0", landing: "https://commons.wikimedia.org/w/index.php?curid=44271112" },
  },
  {
    id: "re-himalayan",
    brand: "Royal Enfield",
    name: "Himalayan",
    year: "2020",
    type: "Adventure",
    cutout: "assets/img/bikes/re-himalayan.webp",
    photo: "assets/img/bikes/photos/re-himalayan.jpg",
    colors: ["#3b4634", "#e2e3d2"],
    blurb: "Simple, tough and happy at altitude. Built for roads that stop being roads.",
    specs: { engine: "411 cc single", power: "24.3 bhp", torque: "32 Nm", weight: "199 kg", top: "130 km/h" },
    credit: { title: "2020 Royal Enfield Himalayan (1)", creator: "John Wilson", license: "by-sa", lv: "4.0", landing: "https://commons.wikimedia.org/w/index.php?curid=93776799" },
  },
];

/* ---------- 3D models (generated) ---------- */
/* Every vehicle has a 3D model: model3d.file is the .glb, model3d.paint the body colour.
   The low-poly models are generic shapes standing in for each vehicle (only the Ferrari is
   the real thing), so the paint is what ties each one to its photo. Model credits below. */
(function () {
  const models = {"ferrari-458":["assets/models/ferrari.glb","#c40d0d"],"lamborghini-huracan":["assets/models/vehicles/supercar.glb","#ff6a00"],"porsche-911":["assets/models/vehicles/nissan-gtr.glb","#c3c7cc"],"mustang-gt":["assets/models/vehicles/muscle-coupe.glb","#1f4fd8"],"defender-110":["assets/models/vehicles/range-rover.glb","#55595e"],"bmw-s1000rr":["assets/models/vehicles/sportbike.glb","#f2c200"],"kawasaki-zx10r":["assets/models/vehicles/sportbike.glb","#2fbf2f"],"ktm-1290-super-duke-r":["assets/models/vehicles/suzuki-sv650.glb","#ff6a00"],"yamaha-r1":["assets/models/vehicles/sportbike.glb","#d42a2a"],"re-himalayan":["assets/models/vehicles/adventure-bike.glb","#b8b29a"]};
  [...window.CARS, ...window.BIKES].forEach((v) => {
    const m = models[v.id];
    if (m) v.model3d = { file: m[0], paint: m[1] };
  });
  window.BIKES.forEach((b) => (b.photo = b.photo || b.cutout));
  window.BIKES.push(...[
 {
  "id": "ducati-panigale-v4",
  "brand": "Ducati",
  "name": "Panigale V4",
  "year": "2025",
  "type": "Superbike",
  "photo": "assets/img/models/ducati-panigale-v4.webp",
  "colors": [
   "#5a0715",
   "#f1c3cb"
  ],
  "blurb": "Lap-time electronics for people who are not MotoGP riders. Weight is without fuel.",
  "specs": {
   "engine": "1,103 cc V4",
   "power": "216 PS",
   "torque": "121 Nm",
   "weight": "191 kg",
   "top": "Not stated"
  },
  "credit": {
   "title": "Ducati Panigale V4S 2025",
   "creator": "AVMOTO",
   "license": "by-sa",
   "lv": "4.0",
   "landing": "https://commons.wikimedia.org/wiki/File:Ducati_Panigale_V4S_2025.jpg"
  },
  "model3d": {
   "file": "assets/models/vehicles/sportbike.glb",
   "paint": "#c8102e"
  }
 },
 {
  "id": "suzuki-hayabusa",
  "brand": "Suzuki",
  "name": "Hayabusa",
  "year": "2025",
  "type": "Sport tourer",
  "photo": "assets/img/models/suzuki-hayabusa.webp",
  "colors": [
   "#1a1c20",
   "#cecfd1"
  ],
  "blurb": "The wind-tunnel legend, still limited to 299 km/h out of courtesy.",
  "specs": {
   "engine": "1,340 cc inline-4",
   "power": "190 PS",
   "torque": "142 Nm",
   "weight": "264 kg",
   "top": "299 km/h"
  },
  "credit": {
   "title": "HAYABUSA 2021 limited (cropped)",
   "creator": "AlbertoSossella",
   "license": "by-sa",
   "lv": "4.0",
   "landing": "https://commons.wikimedia.org/wiki/File:HAYABUSA_2021_limited_(cropped).jpg"
  },
  "model3d": {
   "file": "assets/models/vehicles/sportbike.glb",
   "paint": "#3a3f48"
  }
 },
 {
  "id": "kawasaki-ninja-h2-sx",
  "brand": "Kawasaki",
  "name": "Ninja H2 SX",
  "year": "2025",
  "type": "Sport tourer",
  "photo": "assets/img/models/kawasaki-ninja-h2-sx.webp",
  "colors": [
   "#0d3017",
   "#c7dacc"
  ],
  "blurb": "A supercharged motorcycle with luggage. Nobody else makes one.",
  "specs": {
   "engine": "998 cc supercharged inline-4",
   "power": "200 PS",
   "torque": "137 Nm",
   "weight": "266 kg",
   "top": "Not stated"
  },
  "credit": {
   "title": "Kawasaki H2 SX SE",
   "creator": "INigel",
   "license": "by-sa",
   "lv": "4.0",
   "landing": "https://commons.wikimedia.org/wiki/File:Kawasaki_H2_SX_SE.jpg"
  },
  "model3d": {
   "file": "assets/models/vehicles/sportbike.glb",
   "paint": "#1d6b33"
  }
 },
 {
  "id": "yamaha-r9",
  "brand": "Yamaha",
  "name": "YZF-R9",
  "year": "2025",
  "type": "Supersport",
  "photo": "assets/img/models/yamaha-r9.webp",
  "colors": [
   "#0d1c4c",
   "#c7cfe9"
  ],
  "blurb": "The R6's spiritual follow-up, with torque you can use on the road.",
  "specs": {
   "engine": "890 cc inline-3",
   "power": "119 PS",
   "torque": "93 Nm",
   "weight": "195 kg",
   "top": "Not stated"
  },
  "credit": {
   "title": "Yamaha Proto BEV",
   "creator": "TTTNIS",
   "license": "cc0",
   "lv": "",
   "landing": "https://commons.wikimedia.org/wiki/File:Yamaha_Proto_BEV.jpg"
  },
  "model3d": {
   "file": "assets/models/vehicles/sportbike.glb",
   "paint": "#1d3fa8"
  }
 },
 {
  "id": "bmw-r1300gs",
  "brand": "BMW Motorrad",
  "name": "R 1300 GS",
  "year": "2025",
  "type": "Adventure",
  "photo": "assets/img/models/bmw-r1300gs.webp",
  "colors": [
   "#686764",
   "#f9f9f7"
  ],
  "blurb": "The round-the-world bike, lighter than the one before it.",
  "specs": {
   "engine": "1,300 cc boxer twin",
   "power": "145 PS",
   "torque": "149 Nm",
   "weight": "237 kg",
   "top": "225 km/h"
  },
  "credit": {
   "title": "2024 BMW R1300GS Option 719 Tramuntana mod",
   "creator": "Franken-Guzzista",
   "license": "by-sa",
   "lv": "4.0",
   "landing": "https://commons.wikimedia.org/wiki/File:2024_BMW_R1300GS_Option_719_Tramuntana_mod.jpg"
  },
  "model3d": {
   "file": "assets/models/vehicles/adventure-bike.glb",
   "paint": "#e8e6df"
  }
 },
 {
  "id": "harley-fat-boy",
  "brand": "Harley-Davidson",
  "name": "Fat Boy",
  "year": "2026",
  "type": "Cruiser",
  "photo": "assets/img/models/harley-fat-boy.webp",
  "colors": [
   "#131313",
   "#cacaca"
  ],
  "blurb": "Solid wheels and a film career.",
  "specs": {
   "engine": "1,923 cc V-twin",
   "power": "103 PS",
   "torque": "168 Nm",
   "weight": "315 kg",
   "top": "Not stated"
  },
  "credit": {
   "title": "Harley Davidson Fat Boy 2018 FLFBS",
   "creator": "Nitot",
   "license": "by-sa",
   "lv": "4.0",
   "landing": "https://commons.wikimedia.org/wiki/File:Harley_Davidson_Fat_Boy_2018_FLFBS.jpg"
  },
  "model3d": {
   "file": "assets/models/vehicles/cruiser.glb",
   "paint": "#2a2a2a"
  }
 },
 {
  "id": "re-classic-350",
  "brand": "Royal Enfield",
  "name": "Classic 350",
  "year": "2025",
  "type": "Classic",
  "photo": "assets/img/models/re-classic-350.webp",
  "colors": [
   "#300e0e",
   "#dac7c7"
  ],
  "blurb": "Thump, thump, thump. You know the one.",
  "specs": {
   "engine": "349 cc single",
   "power": "20 PS",
   "torque": "27 Nm",
   "weight": "195 kg",
   "top": "Not stated"
  },
  "credit": {
   "title": "Royal Enfield méteor 350 \"Classic 350 Signals\"",
   "creator": "Jean-Paul Corlin",
   "license": "by-sa",
   "lv": "4.0",
   "landing": "https://commons.wikimedia.org/wiki/File:Royal_Enfield_m%C3%A9teor_350_%22Classic_350_Signals%22.jpg"
  },
  "model3d": {
   "file": "assets/models/vehicles/cafe-racer.glb",
   "paint": "#6b1f1f"
  }
 },
 {
  "id": "ducati-desertx",
  "brand": "Ducati",
  "name": "DesertX",
  "year": "2025",
  "type": "Adventure",
  "photo": "assets/img/models/ducati-desertx.webp",
  "colors": [
   "#676767",
   "#f8f8f8"
  ],
  "blurb": "Dakar looks with the suspension travel to back them up.",
  "specs": {
   "engine": "937 cc V-twin",
   "power": "110 PS",
   "torque": "92 Nm",
   "weight": "210 kg",
   "top": "Not stated"
  },
  "credit": {
   "title": "Ducati DesertX Rally 2027",
   "creator": "802xr",
   "license": "by",
   "lv": "4.0",
   "landing": "https://commons.wikimedia.org/wiki/File:Ducati_DesertX_Rally_2027.jpg"
  },
  "model3d": {
   "file": "assets/models/vehicles/dirt-bike.glb",
   "paint": "#e4e4e4"
  }
 }
]);
  window.CARS.push(...[
 {
  "id": "lamborghini-temerario",
  "brand": "Lamborghini",
  "name": "Temerario",
  "category": "supercar",
  "categoryLabel": "Supercar",
  "img": "assets/img/models/lamborghini-temerario.webp",
  "blurb": "Replaces the Huracán and revs to 10,000 rpm.",
  "specs": {
   "engine": "4.0 L twin-turbo V8 plug-in hybrid",
   "power": "920 PS",
   "torque": "730 Nm",
   "accel": "2.7 s",
   "top": "343 km/h"
  },
  "credit": {
   "title": "Lamborghini Temerario 2025 4",
   "creator": "Calreyn88",
   "license": "by-sa",
   "lv": "4.0",
   "landing": "https://commons.wikimedia.org/wiki/File:Lamborghini_Temerario_2025_4.jpg"
  },
  "model3d": {
   "file": "assets/models/vehicles/supercar.glb",
   "paint": "#6bbf2a"
  }
 },
 {
  "id": "ferrari-296-gtb",
  "brand": "Ferrari",
  "name": "296 GTB",
  "category": "supercar",
  "categoryLabel": "Supercar",
  "img": "assets/img/models/ferrari-296-gtb.webp",
  "blurb": "A 120-degree V6 that sounds like a small V12, with electric torque filling every gap.",
  "specs": {
   "engine": "3.0 L twin-turbo V6 plug-in hybrid",
   "power": "830 PS",
   "torque": "740 Nm",
   "accel": "2.9 s",
   "top": "330 km/h"
  },
  "credit": {
   "title": "Ferrari 296 GTB DSC 6997",
   "creator": "Alexander Migl",
   "license": "by-sa",
   "lv": "4.0",
   "landing": "https://commons.wikimedia.org/wiki/File:Ferrari_296_GTB_DSC_6997.jpg"
  },
  "model3d": {
   "file": "assets/models/vehicles/sports-car-b.glb",
   "paint": "#ffc72c"
  }
 },
 {
  "id": "porsche-911-gt3",
  "brand": "Porsche",
  "name": "911 GT3",
  "category": "sports",
  "categoryLabel": "Sports car",
  "img": "assets/img/models/porsche-911-gt3.webp",
  "blurb": "Naturally aspirated, 9,000 rpm, and still offered with a manual.",
  "specs": {
   "engine": "4.0 L flat-6",
   "power": "510 PS",
   "torque": "450 Nm",
   "accel": "3.4 s",
   "top": "311 km/h"
  },
  "credit": {
   "title": "Porsche 992 GT3 with touring package 1X7A6142",
   "creator": "Alexander Migl",
   "license": "by-sa",
   "lv": "4.0",
   "landing": "https://commons.wikimedia.org/wiki/File:Porsche_992_GT3_with_touring_package_1X7A6142.jpg"
  },
  "model3d": {
   "file": "assets/models/vehicles/sports-car-a.glb",
   "paint": "#f2f2f2"
  }
 },
 {
  "id": "ford-mustang-dark-horse",
  "brand": "Ford",
  "name": "Mustang Dark Horse",
  "category": "muscle",
  "categoryLabel": "Muscle",
  "img": "assets/img/models/ford-mustang-dark-horse.webp",
  "blurb": "US-spec figures. The track-day Mustang with its own crank and cooling.",
  "specs": {
   "engine": "5.0 L V8",
   "power": "507 PS",
   "torque": "567 Nm",
   "accel": "Not stated",
   "top": "Not stated"
  },
  "credit": {
   "title": "2025 Ford Mustang Dark Horse 2",
   "creator": "Calreyn88",
   "license": "by-sa",
   "lv": "4.0",
   "landing": "https://commons.wikimedia.org/wiki/File:2025_Ford_Mustang_Dark_Horse_2.jpg"
  },
  "model3d": {
   "file": "assets/models/vehicles/chevrolet-camaro.glb",
   "paint": "#1b2a4a"
  }
 },
 {
  "id": "mercedes-g580",
  "brand": "Mercedes-Benz",
  "name": "G 580 EQ",
  "category": "offroad",
  "categoryLabel": "Off-road",
  "img": "assets/img/models/mercedes-g580.webp",
  "blurb": "The G-Class with a motor at each wheel. It can spin on the spot.",
  "specs": {
   "engine": "Four electric motors",
   "power": "587 PS",
   "torque": "1,164 Nm",
   "accel": "4.7 s",
   "top": "180 km/h"
  },
  "credit": {
   "title": "Mercedes-Benz G 580 with EQ Technology DSC 0669",
   "creator": "Alexander-93",
   "license": "by-sa",
   "lv": "4.0",
   "landing": "https://commons.wikimedia.org/wiki/File:Mercedes-Benz_G_580_with_EQ_Technology_DSC_0669.jpg"
  },
  "model3d": {
   "file": "assets/models/vehicles/suv.glb",
   "paint": "#2a2d33"
  }
 },
 {
  "id": "toyota-land-cruiser-300",
  "brand": "Toyota",
  "name": "Land Cruiser 300",
  "category": "offroad",
  "categoryLabel": "Off-road",
  "img": "assets/img/models/toyota-land-cruiser-300.webp",
  "blurb": "The vehicle people choose when the nearest garage is two days away.",
  "specs": {
   "engine": "3.5 L twin-turbo V6",
   "power": "415 PS",
   "torque": "650 Nm",
   "accel": "6.7 s",
   "top": "210 km/h"
  },
  "credit": {
   "title": "2021 Toyota Land Cruieser 300 ZX",
   "creator": "TTTNIS",
   "license": "cc0",
   "lv": "",
   "landing": "https://commons.wikimedia.org/wiki/File:2021_Toyota_Land_Cruieser_300_ZX.jpg"
  },
  "model3d": {
   "file": "assets/models/vehicles/suv.glb",
   "paint": "#d9d4c7"
  }
 },
 {
  "id": "mahindra-thar-roxx",
  "brand": "Mahindra",
  "name": "Thar Roxx",
  "category": "offroad",
  "categoryLabel": "Off-road",
  "img": "assets/img/models/mahindra-thar-roxx.webp",
  "blurb": "The Thar grew two more doors and a proper back seat.",
  "specs": {
   "engine": "2.0 L turbo petrol (automatic)",
   "power": "177 PS",
   "torque": "380 Nm",
   "accel": "Not stated",
   "top": "Not stated"
  },
  "credit": {
   "title": "Mahindra Thar ROXX on rocks (cropped)",
   "creator": "The Drivers Hub",
   "license": "by",
   "lv": "4.0",
   "landing": "https://commons.wikimedia.org/wiki/File:Mahindra_Thar_ROXX_on_rocks_(cropped).jpg"
  },
  "model3d": {
   "file": "assets/models/vehicles/jeep.glb",
   "paint": "#c22a1f"
  }
 },
 {
  "id": "range-rover-sport-sv",
  "brand": "Land Rover",
  "name": "Range Rover Sport SV",
  "category": "offroad",
  "categoryLabel": "Off-road",
  "img": "assets/img/models/range-rover-sport-sv.webp",
  "blurb": "Hydraulic suspension keeps it level while the V8 does the opposite to you.",
  "specs": {
   "engine": "4.4 L twin-turbo V8 mild hybrid",
   "power": "635 PS",
   "torque": "750 Nm",
   "accel": "3.8 s",
   "top": "290 km/h"
  },
  "credit": {
   "title": "Range Rover Sport SV Edition One L461 Carbon Bronze Matte (26)",
   "creator": "Damian B Oh",
   "license": "by",
   "lv": "4.0",
   "landing": "https://commons.wikimedia.org/wiki/File:Range_Rover_Sport_SV_Edition_One_L461_Carbon_Bronze_Matte_(26).jpg"
  },
  "model3d": {
   "file": "assets/models/vehicles/range-rover.glb",
   "paint": "#3a4b3a"
  }
 }
]);
  window.SITE.extraCredits.push(...[
 {
  "what": "3D model: CAR Model",
  "title": "CAR Model",
  "creator": "Ignition Labs",
  "license": "by",
  "lv": "3.0",
  "landing": "https://poly.pizza/m/5zUWP5UsLg-",
  "thumb": ""
 },
 {
  "what": "3D model: Nissan GTR",
  "title": "Nissan GTR",
  "creator": "David Sirera",
  "license": "by",
  "lv": "3.0",
  "landing": "https://poly.pizza/m/a_HKCtYAv2W",
  "thumb": ""
 },
 {
  "what": "3D model: Car",
  "title": "Car",
  "creator": "theking1322",
  "license": "by",
  "lv": "3.0",
  "landing": "https://poly.pizza/m/t8njpnyrxg",
  "thumb": ""
 },
 {
  "what": "3D model: Range Rover",
  "title": "Range Rover",
  "creator": "IvOfficial",
  "license": "by",
  "lv": "3.0",
  "landing": "https://poly.pizza/m/8zk4o6nALW",
  "thumb": ""
 },
 {
  "what": "3D model: Motorcycle",
  "title": "Motorcycle",
  "creator": "Poly by Google",
  "license": "by",
  "lv": "3.0",
  "landing": "https://poly.pizza/m/dse64pqMKAR",
  "thumb": ""
 },
 {
  "what": "3D model: Motorcycle, Suzuki SV650",
  "title": "Motorcycle, Suzuki SV650",
  "creator": "Paul Spooner",
  "license": "by",
  "lv": "3.0",
  "landing": "https://poly.pizza/m/1yfyze7uGxS",
  "thumb": ""
 },
 {
  "what": "3D model: Motorcycle",
  "title": "Motorcycle",
  "creator": "jeremy",
  "license": "by",
  "lv": "3.0",
  "landing": "https://poly.pizza/m/0lBe-ApqJs4",
  "thumb": ""
 },
 {
  "what": "3D model: Motorcycle",
  "title": "Motorcycle",
  "creator": "Poly by Google",
  "license": "by",
  "lv": "3.0",
  "landing": "https://poly.pizza/m/5_MTCnqfUTr",
  "thumb": ""
 },
 {
  "what": "3D model: Motorcycle",
  "title": "Motorcycle",
  "creator": "Poly by Google",
  "license": "by",
  "lv": "3.0",
  "landing": "https://poly.pizza/m/cFvmALDjMKw",
  "thumb": ""
 },
 {
  "what": "3D model: Motorcycle",
  "title": "Motorcycle",
  "creator": "Corentin Fatus",
  "license": "by",
  "lv": "3.0",
  "landing": "https://poly.pizza/m/bBbozwADWnS",
  "thumb": ""
 },
 {
  "what": "3D model: Sports Car",
  "title": "Sports Car",
  "creator": "Quaternius",
  "license": "cc0",
  "lv": "1.0",
  "landing": "https://poly.pizza/m/Gzj704DXdr",
  "thumb": ""
 },
 {
  "what": "3D model: Sports Car",
  "title": "Sports Car",
  "creator": "Quaternius",
  "license": "cc0",
  "lv": "1.0",
  "landing": "https://poly.pizza/m/1mkmFkAz5v",
  "thumb": ""
 },
 {
  "what": "3D model: Chevrolet Camaro",
  "title": "Chevrolet Camaro",
  "creator": "PuKkBuMXDD",
  "license": "by",
  "lv": "3.0",
  "landing": "https://poly.pizza/m/kVcKsd2dEk",
  "thumb": ""
 },
 {
  "what": "3D model: SUV",
  "title": "SUV",
  "creator": "Quaternius",
  "license": "cc0",
  "lv": "1.0",
  "landing": "https://poly.pizza/m/xsMtZhBkxL",
  "thumb": ""
 },
 {
  "what": "3D model: Jeep",
  "title": "Jeep",
  "creator": "Zsky",
  "license": "by",
  "lv": "3.0",
  "landing": "https://poly.pizza/m/AcSdGGrgYP",
  "thumb": ""
 }
]);
})();
