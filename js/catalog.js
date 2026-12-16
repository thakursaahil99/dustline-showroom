/* ==========================================================================
   Catalogue: every brand and its 2025/2026 models.
   Used by brands.html, brand.html, model.html, compare.html, finder.html
   and revlab.html. Photos live in assets/img/models/<id>.webp and their
   credits in js/catalog-photos.js.

   Figures are manufacturer claims (mostly European or Indian spec) rounded
   for display. Output differs by market and weight may be dry, wet or
   "no fuel" depending on the brand: confirm before quoting a customer.

   Car row:  id, name, year, body, engine, cylinders (0 = electric), PS, Nm, 0-100 s, top km/h, gearbox, drive, blurb
   Bike row: id, name, year, body, engine, cylinders, PS, Nm, weight kg, top km/h, gearbox, drive, blurb
   null = the maker does not publish it (shown as "Not stated")
   ========================================================================== */
(function () {
  const BRANDS = [
    /* ------------------------------ CARS ------------------------------ */
    { id: "ferrari", name: "Ferrari", kind: "car", from: "Maranello, Italy", since: 1947, color: "#c8102e", line: "Race team first, car maker second.", models: [
      ["ferrari-849-testarossa", "849 Testarossa", 2026, "Supercar", "4.0 L twin-turbo V8 plug-in hybrid", 8, 1050, 842, 2.3, 330, "8-speed DCT", "AWD", "The SF90's successor brings back a famous name with 1,050 cv from a V8 and three electric motors."],
      ["ferrari-296-gtb", "296 GTB", 2025, "Supercar", "3.0 L twin-turbo V6 plug-in hybrid", 6, 830, 740, 2.9, 330, "8-speed DCT", "RWD", "A 120-degree V6 that sounds like a small V12, with electric torque filling every gap."],
      ["ferrari-12cilindri", "12Cilindri", 2025, "Grand tourer", "6.5 L V12", 12, 830, 678, 2.9, 340, "8-speed DCT", "RWD", "No turbos, no hybrid. Twelve cylinders and 9,500 rpm."],
      ["ferrari-amalfi", "Amalfi", 2026, "Grand tourer", "3.9 L twin-turbo V8", 8, 640, 760, 3.3, 320, "8-speed DCT", "RWD", "Takes over from the Roma with cleaner lines and real buttons on the wheel."],
      ["ferrari-purosangue", "Purosangue", 2025, "Performance SUV", "6.5 L V12", 12, 725, 716, 3.3, 310, "8-speed DCT", "AWD", "Four doors, four seats, one very large V12."],
    ]},
    { id: "lamborghini", name: "Lamborghini", kind: "car", from: "Sant'Agata Bolognese, Italy", since: 1963, color: "#e0a100", line: "Started by a tractor maker with a grudge.", models: [
      ["lamborghini-revuelto", "Revuelto", 2025, "Supercar", "6.5 L V12 plug-in hybrid", 12, 1015, 725, 2.5, 350, "8-speed DCT", "AWD", "The flagship V12, now with three electric motors to help."],
      ["lamborghini-temerario", "Temerario", 2026, "Supercar", "4.0 L twin-turbo V8 plug-in hybrid", 8, 920, 730, 2.7, 343, "8-speed DCT", "AWD", "Replaces the Huracán and revs to 10,000 rpm."],
      ["lamborghini-urus-se", "Urus SE", 2025, "Performance SUV", "4.0 L twin-turbo V8 plug-in hybrid", 8, 800, 950, 3.4, 312, "8-speed automatic", "AWD", "The family Lamborghini, with a plug and 800 CV."],
    ]},
    { id: "porsche", name: "Porsche", kind: "car", from: "Stuttgart, Germany", since: 1931, color: "#b12b28", line: "One silhouette, sixty years of sharpening.", models: [
      ["porsche-911-gts", "911 Carrera GTS", 2025, "Sports car", "3.6 L flat-6 T-Hybrid", 6, 541, 610, 3.0, 312, "8-speed PDK", "RWD", "The first hybrid 911. The battery is there for speed, not silence."],
      ["porsche-911-gt3", "911 GT3", 2025, "Sports car", "4.0 L flat-6", 6, 510, 450, 3.4, 311, "7-speed PDK or 6-speed manual", "RWD", "Naturally aspirated, 9,000 rpm, and still offered with a manual."],
      ["porsche-taycan-turbo-s", "Taycan Turbo S", 2025, "Electric saloon", "Dual electric motors", 0, 952, 1110, 2.4, 260, "2-speed (rear axle)", "AWD", "952 PS with launch control and a very low seat."],
      ["porsche-macan-ev", "Macan Turbo Electric", 2025, "Electric SUV", "Dual electric motors", 0, 639, 1130, 3.3, 260, "Single-speed", "AWD", "Porsche's best-known small SUV, rebuilt as an EV."],
    ]},
    { id: "bmw", name: "BMW", kind: "car", from: "Munich, Germany", since: 1916, color: "#1c69d4", line: "The straight-six people.", models: [
      ["bmw-m5", "M5", 2025, "Performance saloon", "4.4 L twin-turbo V8 plug-in hybrid", 8, 727, 1000, 3.5, 250, "8-speed automatic", "AWD", "A four-door with 1,000 Nm that can drive to work on electricity."],
      ["bmw-m4", "M4 Competition xDrive", 2025, "Coupe", "3.0 L twin-turbo straight-6", 6, 530, 650, 3.5, 250, "8-speed automatic", "AWD", "Big grille, bigger grip."],
      ["bmw-m2", "M2", 2025, "Coupe", "3.0 L twin-turbo straight-6", 6, 480, 600, 4.0, 250, "8-speed automatic or 6-speed manual", "RWD", "The compact one. Rear-wheel drive and a manual if you want it."],
      ["bmw-ix3", "iX3 50 xDrive", 2026, "Electric SUV", "Dual electric motors", 0, 469, 645, 4.9, 210, "Single-speed", "AWD", "First of the Neue Klasse cars, with a claimed WLTP range around 800 km."],
    ]},
    { id: "mercedes", name: "Mercedes-Benz", kind: "car", from: "Stuttgart, Germany", since: 1926, color: "#5f6b76", line: "Invented the car, then kept going.", models: [
      ["mercedes-amg-gt", "AMG GT 63", 2025, "Sports car", "4.0 L twin-turbo V8", 8, 585, 800, 3.2, 315, "9-speed automatic", "AWD", "Long bonnet, short temper, and now two small rear seats."],
      ["mercedes-g580", "G 580 EQ", 2025, "Electric 4x4", "Four electric motors", 0, 587, 1164, 4.7, 180, "One motor per wheel", "AWD", "The G-Class with a motor at each wheel. It can spin on the spot."],
      ["mercedes-cla", "CLA 250+ EQ", 2026, "Electric saloon", "Single electric motor", 0, 272, 335, 6.7, 210, "2-speed", "RWD", "Built for distance: a claimed WLTP range of up to 792 km."],
    ]},
    { id: "audi", name: "Audi", kind: "car", from: "Ingolstadt, Germany", since: 1909, color: "#bb0a30", line: "Four rings, four driven wheels.", models: [
      ["audi-rs6", "RS 6 Avant performance", 2025, "Performance estate", "4.0 L twin-turbo V8", 8, 630, 850, 3.4, 250, "8-speed automatic", "AWD", "Room for the dog, the luggage and 630 PS."],
      ["audi-rs3", "RS 3", 2025, "Performance hatch", "2.5 L turbo inline-5", 5, 400, 500, 3.8, 250, "7-speed DCT", "AWD", "Five cylinders and the warble that comes with them."],
      ["audi-rs-etron-gt", "RS e-tron GT performance", 2025, "Electric saloon", "Dual electric motors", 0, 925, 1027, 2.5, 250, "2-speed (rear axle)", "AWD", "The most powerful production Audi when it launched."],
    ]},
    { id: "ford", name: "Ford", kind: "car", from: "Dearborn, USA", since: 1903, color: "#1351a8", line: "Muscle for everyone.", models: [
      ["ford-mustang-gt", "Mustang GT", 2025, "Muscle", "5.0 L V8", 8, 487, 563, null, 250, "6-speed manual or 10-speed auto", "RWD", "US-spec figures. The V8 coupe that refuses to retire."],
      ["ford-mustang-dark-horse", "Mustang Dark Horse", 2025, "Muscle", "5.0 L V8", 8, 507, 567, null, null, "6-speed manual or 10-speed auto", "RWD", "US-spec figures. The track-day Mustang with its own crank and cooling."],
      ["ford-mustang-gtd", "Mustang GTD", 2025, "Supercar", "5.2 L supercharged V8", 8, 826, 900, null, 325, "8-speed DCT", "RWD", "A GT3 racer with number plates, and a sub-seven-minute Nürburgring lap."],
      ["ford-bronco-raptor", "Bronco Raptor", 2025, "4x4", "3.0 L twin-turbo V6", 6, 424, 597, null, null, "10-speed automatic", "4WD", "US-spec figures. Wide arches, 37-inch tyres, no fear of sand."],
    ]},
    { id: "toyota", name: "Toyota", kind: "car", from: "Toyota City, Japan", since: 1937, color: "#d71921", line: "Sensible shoes, secret rally habit.", models: [
      ["toyota-gr-yaris", "GR Yaris", 2025, "Performance hatch", "1.6 L turbo 3-cylinder", 3, 280, 390, 5.2, 230, "6-speed manual or 8-speed auto", "AWD", "A homologation special in an age that forgot what those are."],
      ["toyota-gr-supra", "GR Supra 3.0", 2025, "Sports car", "3.0 L turbo straight-6", 6, 340, 500, 4.3, 250, "8-speed auto or 6-speed manual", "RWD", "Short wheelbase, long history."],
      ["toyota-land-cruiser-300", "Land Cruiser 300", 2025, "4x4", "3.5 L twin-turbo V6", 6, 415, 650, 6.7, 210, "10-speed automatic", "4WD", "The vehicle people choose when the nearest garage is two days away."],
    ]},
    { id: "land-rover", name: "Land Rover", kind: "car", from: "Solihull, UK", since: 1948, color: "#1f5b3a", line: "Mud first, manners second.", models: [
      ["defender-octa", "Defender OCTA", 2025, "4x4", "4.4 L twin-turbo V8 mild hybrid", 8, 635, 750, 4.0, 250, "8-speed automatic", "4WD", "The toughest Defender, and somehow also the fastest."],
      ["range-rover-sport-sv", "Range Rover Sport SV", 2025, "Performance SUV", "4.4 L twin-turbo V8 mild hybrid", 8, 635, 750, 3.8, 290, "8-speed automatic", "4WD", "Hydraulic suspension keeps it level while the V8 does the opposite to you."],
    ]},
    { id: "hyundai", name: "Hyundai", kind: "car", from: "Seoul, South Korea", since: 1967, color: "#0a3d7c", line: "Came for the value, stayed for the N badge.", models: [
      ["hyundai-ioniq-5-n", "Ioniq 5 N", 2025, "Electric hatch", "Dual electric motors", 0, 650, 770, 3.4, 260, "Single-speed with simulated shifts", "AWD", "An EV that pretends to change gear, and makes you grin anyway."],
      ["hyundai-creta", "Creta 1.5 Turbo", 2025, "SUV", "1.5 L turbo petrol", 4, 160, 253, null, null, "7-speed DCT", "FWD", "India's default family SUV, with the engine to make it interesting."],
    ]},
    { id: "mahindra", name: "Mahindra", kind: "car", from: "Mumbai, India", since: 1945, color: "#c4161c", line: "From licensed Jeeps to concept-car EVs.", models: [
      ["mahindra-thar-roxx", "Thar Roxx", 2025, "4x4", "2.0 L turbo petrol (automatic)", 4, 177, 380, null, null, "6-speed manual or automatic", "RWD or 4WD (diesel)", "The Thar grew two more doors and a proper back seat."],
      ["mahindra-be-6", "BE 6", 2025, "Electric SUV", "Single motor, 79 kWh battery", 0, 286, 380, 6.7, null, "Single-speed", "RWD", "Looks like a motor-show concept that escaped. 683 km claimed on the MIDC cycle."],
      ["mahindra-xev-9e", "XEV 9e", 2025, "Electric SUV", "Single motor, 79 kWh battery", 0, 286, 380, 6.8, null, "Single-speed", "RWD", "A coupe-SUV with three screens across the dash. 656 km claimed on the MIDC cycle."],
      ["mahindra-scorpio-n", "Scorpio-N", 2025, "SUV", "2.0 L turbo petrol", 4, 203, 380, null, null, "6-speed manual or automatic", "RWD or 4WD (diesel)", "A ladder-frame SUV that still looks down on traffic."],
    ]},
    { id: "tata", name: "Tata Motors", kind: "car", from: "Mumbai, India", since: 1945, color: "#1b4f9c", line: "Built the trucks, then the cars, then the EVs.", models: [
      ["tata-harrier-ev", "Harrier EV QWD", 2025, "Electric SUV", "Dual motors, 75 kWh battery", 0, 396, 504, 6.3, null, "Single-speed", "AWD", "158 PS up front, 238 PS at the back. Tata's quickest production SUV when it launched."],
      ["tata-sierra", "Sierra 1.5 Turbo", 2025, "SUV", "1.5 L turbo petrol", 4, 160, 255, null, null, "6-speed automatic", "FWD", "The 1990s icon returns, wraparound rear glass and all."],
      ["tata-curvv-ev", "Curvv EV", 2025, "Electric SUV", "Single motor, 55 kWh battery", 0, 167, 215, 8.6, 160, "Single-speed", "FWD", "A coupe roofline at a hatchback price."],
    ]},

    /* ------------------------------ BIKES ------------------------------ */
    { id: "ducati", name: "Ducati", kind: "bike", from: "Bologna, Italy", since: 1926, color: "#cc0000", line: "Loud, red and usually in front.", models: [
      ["ducati-panigale-v4", "Panigale V4", 2025, "Superbike", "1,103 cc V4", 4, 216, 121, 191, null, "6-speed, quickshifter", "Chain", "Lap-time electronics for people who are not MotoGP riders. Weight is without fuel."],
      ["ducati-panigale-v2", "Panigale V2", 2025, "Supersport", "890 cc V-twin", 2, 120, 93, 179, null, "6-speed, quickshifter", "Chain", "Less power than before, much less weight. Weight is without fuel."],
      ["ducati-streetfighter-v4", "Streetfighter V4", 2025, "Hyper naked", "1,103 cc V4", 4, 214, 120, 191, null, "6-speed, quickshifter", "Chain", "A Panigale that took its fairing off to argue. Weight is without fuel."],
      ["ducati-multistrada-v4", "Multistrada V4", 2025, "Adventure", "1,158 cc V4", 4, 170, 124, null, null, "6-speed", "Chain", "One bike for the commute, the Alps and the track day."],
      ["ducati-desertx", "DesertX", 2025, "Adventure", "937 cc V-twin", 2, 110, 92, 210, null, "6-speed", "Chain", "Dakar looks with the suspension travel to back them up."],
    ]},
    { id: "bmw-motorrad", name: "BMW Motorrad", kind: "bike", from: "Berlin, Germany", since: 1923, color: "#1c69d4", line: "Boxers for the world, fours for the track.", models: [
      ["bmw-s1000rr-2025", "S 1000 RR", 2025, "Superbike", "999 cc inline-4", 4, 210, 113, 198, 303, "6-speed, quickshifter", "Chain", "ShiftCam valves, bigger winglets and a very long list of rider aids."],
      ["bmw-r1300gs", "R 1300 GS", 2025, "Adventure", "1,300 cc boxer twin", 2, 145, 149, 237, 225, "6-speed, optional automated shift", "Shaft", "The round-the-world bike, lighter than the one before it."],
      ["bmw-m1000r", "M 1000 R", 2025, "Hyper naked", "999 cc inline-4", 4, 210, 113, 199, 280, "6-speed, quickshifter", "Chain", "A superbike engine and wings, minus the crouch."],
      ["bmw-r12-ninet", "R 12 nineT", 2025, "Roadster", "1,170 cc boxer twin", 2, 109, 115, 220, 215, "6-speed", "Shaft", "Air-cooled, made to be customised."],
    ]},
    { id: "kawasaki", name: "Kawasaki", kind: "bike", from: "Akashi, Japan", since: 1896, color: "#4ba82e", line: "If it's green, get out of the way.", models: [
      ["kawasaki-zx10r-2026", "Ninja ZX-10R", 2026, "Superbike", "998 cc inline-4", 4, 193, 112, 210, null, "6-speed, quickshifter", "Chain", "US-spec figures. New outward winglets with a claimed 25% more downforce."],
      ["kawasaki-ninja-h2-sx", "Ninja H2 SX", 2025, "Sport tourer", "998 cc supercharged inline-4", 4, 200, 137, 266, null, "6-speed, quickshifter", "Chain", "A supercharged motorcycle with luggage. Nobody else makes one."],
      ["kawasaki-z900", "Z900", 2025, "Naked", "948 cc inline-4", 4, 124, 97, 213, null, "6-speed, quickshifter", "Chain", "Four cylinders and sharp creases at a sensible price."],
      ["kawasaki-zx4rr", "Ninja ZX-4RR", 2025, "Supersport", "399 cc inline-4", 4, 77, 39, 189, null, "6-speed, quickshifter", "Chain", "A 400 that screams past 15,000 rpm."],
    ]},
    { id: "yamaha", name: "Yamaha", kind: "bike", from: "Iwata, Japan", since: 1955, color: "#1b3fa0", line: "Makes pianos too. You can hear it.", models: [
      ["yamaha-r1-2025", "YZF-R1", 2025, "Superbike", "998 cc crossplane inline-4", 4, 200, 112, 201, null, "6-speed, quickshifter", "Chain", "Carbon winglets, better brakes, same off-beat crossplane growl."],
      ["yamaha-r9", "YZF-R9", 2025, "Supersport", "890 cc inline-3", 3, 119, 93, 195, null, "6-speed, quickshifter", "Chain", "The R6's spiritual follow-up, with torque you can use on the road."],
      ["yamaha-mt09", "MT-09", 2025, "Naked", "890 cc inline-3", 3, 119, 93, 193, null, "6-speed or Y-AMT", "Chain", "The triple that likes wheelies more than you do."],
      ["yamaha-tenere-700", "Ténéré 700", 2025, "Adventure", "689 cc parallel twin", 2, 73, 68, 208, null, "6-speed", "Chain", "Simple, tall and happiest with no signal."],
    ]},
    { id: "honda", name: "Honda", kind: "bike", from: "Tokyo, Japan", since: 1948, color: "#cc0000", line: "Started first time. Every time.", models: [
      ["honda-fireblade", "CBR1000RR-R Fireblade SP", 2025, "Superbike", "1,000 cc inline-4", 4, 218, 113, 201, null, "6-speed, quickshifter", "Chain", "Öhlins, Brembo and a crank borrowed in spirit from MotoGP."],
      ["honda-africa-twin", "CRF1100L Africa Twin", 2025, "Adventure", "1,084 cc parallel twin", 2, 102, 112, 231, null, "6-speed or DCT", "Chain", "Available with a dual-clutch gearbox, so you can forget the lever."],
      ["honda-cb1000-hornet", "CB1000 Hornet", 2025, "Naked", "1,000 cc inline-4", 4, 152, 104, 211, null, "6-speed", "Chain", "An old Fireblade heart in a new streetfighter."],
      ["honda-gold-wing", "GL1800 Gold Wing", 2025, "Tourer", "1,833 cc flat-6", 6, 126, 170, null, null, "7-speed DCT with reverse", "Shaft", "Fifty years old in 2025. Six cylinders, reverse gear, proper speakers."],
    ]},
    { id: "royal-enfield", name: "Royal Enfield", kind: "bike", from: "Chennai, India", since: 1901, color: "#8a1c1c", line: "Oldest motorcycle brand still in continuous production.", models: [
      ["re-himalayan-450", "Himalayan 450", 2025, "Adventure", "452 cc single", 1, 40, 40, 196, null, "6-speed", "Chain", "Liquid-cooled and all new, but it still wants to see Ladakh."],
      ["re-guerrilla-450", "Guerrilla 450", 2025, "Roadster", "452 cc single", 1, 40, 40, 185, null, "6-speed", "Chain", "The Himalayan's engine after it moved to the city."],
      ["re-bear-650", "Interceptor Bear 650", 2025, "Scrambler", "648 cc parallel twin", 2, 47, 57, 216, null, "6-speed", "Chain", "A 1960s desert-race story retold with a two-into-one exhaust."],
      ["re-classic-350", "Classic 350", 2025, "Classic", "349 cc single", 1, 20, 27, 195, null, "5-speed", "Chain", "Thump, thump, thump. You know the one."],
    ]},
    { id: "ktm", name: "KTM", kind: "bike", from: "Mattighofen, Austria", since: 1934, color: "#ff6600", line: "Ready to race, reluctant to idle.", models: [
      ["ktm-1390-super-duke", "1390 Super Duke R", 2025, "Hyper naked", "1,350 cc V-twin", 2, 190, 145, 200, null, "6-speed", "Chain", "The Beast got a bigger engine. Weight is without fuel."],
      ["ktm-990-duke", "990 Duke", 2025, "Naked", "947 cc parallel twin", 2, 123, 103, 179, null, "6-speed", "Chain", "Sharp enough to open letters. Weight is without fuel."],
      ["ktm-390-duke", "390 Duke", 2025, "Naked", "399 cc single", 1, 45, 39, 165, null, "6-speed", "Chain", "A first big bike that will not bore you in year three."],
      ["ktm-390-adventure", "390 Adventure R", 2025, "Adventure", "399 cc single", 1, 44, 39, null, null, "6-speed", "Chain", "Rally-tower looks on a bike you can pick up alone."],
    ]},
    { id: "triumph", name: "Triumph", kind: "bike", from: "Hinckley, UK", since: 1902, color: "#1d2b4f", line: "Three cylinders is the right number.", models: [
      ["triumph-speed-triple", "Speed Triple 1200 RS", 2025, "Hyper naked", "1,160 cc inline-3", 3, 183, 128, 199, null, "6-speed, quickshifter", "Chain", "Semi-active Öhlins and a howl only a triple makes."],
      ["triumph-street-triple", "Street Triple 765 RS", 2025, "Naked", "765 cc inline-3", 3, 130, 80, 188, null, "6-speed, quickshifter", "Chain", "Moto2 engine know-how, city-sized."],
      ["triumph-rocket-3", "Rocket 3 Storm", 2025, "Muscle", "2,458 cc inline-3", 3, 182, 225, 317, null, "6-speed", "Shaft", "The largest engine in a mass-production motorcycle."],
      ["triumph-speed-400", "Speed 400", 2025, "Roadster", "398 cc single", 1, 40, 38, 170, null, "6-speed", "Chain", "Modern-classic looks, made in India with Bajaj."],
    ]},
    { id: "harley", name: "Harley-Davidson", kind: "bike", from: "Milwaukee, USA", since: 1903, color: "#f26a21", line: "Potato-potato-potato.", models: [
      ["harley-street-glide", "Street Glide", 2026, "Tourer", "1,923 cc V-twin", 2, 107, 175, 368, null, "6-speed", "Belt", "Batwing fairing, big screen, bigger horizon."],
      ["harley-fat-boy", "Fat Boy", 2026, "Cruiser", "1,923 cc V-twin", 2, 103, 168, 315, null, "6-speed", "Belt", "Solid wheels and a film career."],
      ["harley-breakout", "Breakout", 2026, "Cruiser", "1,923 cc V-twin", 2, 103, 168, 309, null, "6-speed", "Belt", "Long, low and followed by a 240-section rear tyre."],
      ["harley-pan-america", "Pan America 1250 Special", 2025, "Adventure", "1,252 cc V-twin", 2, 152, 128, 258, null, "6-speed", "Chain", "The Harley for roads that are not roads."],
    ]},
    { id: "suzuki", name: "Suzuki", kind: "bike", from: "Hamamatsu, Japan", since: 1909, color: "#0b4ea2", line: "Home of the falcon that hunts blackbirds.", models: [
      ["suzuki-hayabusa", "Hayabusa", 2025, "Sport tourer", "1,340 cc inline-4", 4, 190, 142, 264, 299, "6-speed, quickshifter", "Chain", "The wind-tunnel legend, still limited to 299 km/h out of courtesy."],
      ["suzuki-gsx-8r", "GSX-8R", 2025, "Supersport", "776 cc parallel twin", 2, 83, 78, 205, null, "6-speed, quickshifter", "Chain", "Sportbike looks, friendly everything else."],
      ["suzuki-vstrom-800de", "V-Strom 800DE", 2025, "Adventure", "776 cc parallel twin", 2, 84, 78, 230, null, "6-speed, quickshifter", "Chain", "A 21-inch front wheel and 220 mm of travel for real dirt."],
    ]},
    { id: "tvs", name: "TVS", kind: "bike", from: "Hosur, India", since: 1978, color: "#14428b", line: "Racing on Indian tracks since 1982.", models: [
      ["tvs-apache-rr310", "Apache RR 310", 2025, "Supersport", "312 cc single", 1, 38, 29, 174, null, "6-speed, quickshifter", "Chain", "Winglets and a fairing at a starter-bike price."],
      ["tvs-apache-rtx300", "Apache RTX 300", 2025, "Adventure", "299 cc single", 1, 36, 28, 180, null, "6-speed", "Chain", "TVS's first adventure tourer, with a brand-new engine."],
      ["tvs-apache-rtr310", "Apache RTR 310", 2025, "Naked", "312 cc single", 1, 36, 29, 169, null, "6-speed, quickshifter", "Chain", "The RR's noisy sibling."],
    ]},
  ];

  const KEYS = ["id", "name", "year", "body", "engine", "cyl", "ps", "nm", "x", "top", "gearbox", "drive", "blurb"];
  const photos = window.CATALOG_PHOTOS || {};
  window.BRANDS = BRANDS.map((b) => {
    const brand = { ...b };
    brand.models = b.models.map((row) => {
      const m = Object.fromEntries(KEYS.map((k, i) => [k, row[i]]));
      m.accel = b.kind === "car" ? m.x : null;
      m.weight = b.kind === "bike" ? m.x : null;
      delete m.x;
      m.kind = b.kind;
      m.brand = brand;
      m.full = `${b.name} ${m.name}`;
      m.electric = m.cyl === 0;
      m.photo = photos[m.id] ? `assets/img/models/${m.id}.webp` : "";
      m.credit = photos[m.id] || null;
      return m;
    });
    return brand;
  });
  window.MODELS = window.BRANDS.flatMap((b) => b.models);

  // One place for how a figure is written. Missing figures say so.
  window.SPEC = {
    ps: { label: "Power", text: (m) => `${m.ps.toLocaleString("en-IN")} PS` },
    nm: { label: "Torque", text: (m) => `${m.nm.toLocaleString("en-IN")} Nm` },
    accel: { label: "0–100 km/h", text: (m) => (m.accel ? `${m.accel.toFixed(1)} s` : "Not stated"), lower: true },
    weight: { label: "Weight", text: (m) => (m.weight ? `${m.weight} kg` : "Not stated"), lower: true },
    top: { label: "Top speed", text: (m) => (m.top ? `${m.top} km/h` : "Not stated") },
    engine: { label: m => (m && m.electric ? "Motor" : "Engine"), text: (m) => m.engine },
    gearbox: { label: "Gearbox", text: (m) => m.gearbox },
    drive: { label: "Drive", text: (m) => m.drive },
    body: { label: "Type", text: (m) => m.body },
    year: { label: "Model year", text: (m) => String(m.year) },
  };
})();
