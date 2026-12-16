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
