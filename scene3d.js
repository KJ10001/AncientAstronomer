// Global variables for 3D scene
let scene, camera, renderer, controls;
let sunLight, sunMesh, moonMesh;
let compassGroup, gridGroup, stickGroup;
let sundialGroup, sundialGnomon;
let celestialGroup; // Group for stars and planets
let sunAzimuthDeg = 0;
let sunAltitudeRad = 0;
let currentLat = FROMBORK_LAT;
let currentLon = FROMBORK_LON;
let surveyMarksVisible = false;
let lastNavAzimuth = 0;
let currentDate = new Date();
let initialCameraSet = false;
let textureLoader;

// Stars data: [name, RA (hours), Dec (degrees), magnitude]
// Comprehensive catalog of ~1000 stars visible to naked eye (up to mag ~5.5)
const brightestStars = [
    // Magnitude < 0
    ['Sirius', 6.752, -16.72, -1.46],
    ['Canopus', 6.399, -52.70, -0.72],
    ['Alpha Centauri', 14.660, -60.83, -0.27],
    ['Arcturus', 14.261, 19.18, -0.05],
    // Magnitude 0-1
    ['Vega', 18.616, 38.78, 0.03],
    ['Capella', 5.278, 45.99, 0.08],
    ['Rigel', 5.242, -8.20, 0.13],
    ['Procyon', 7.655, 5.22, 0.34],
    ['Betelgeuse', 5.919, 7.41, 0.42],
    ['Achernar', 1.629, -57.24, 0.46],
    ['Hadar', 14.064, -60.37, 0.61],
    ['Altair', 19.846, 8.87, 0.76],
    ['Acrux', 12.443, -63.10, 0.76],
    ['Aldebaran', 4.599, 16.51, 0.85],
    ['Antares', 16.490, -26.43, 0.96],
    ['Spica', 13.420, -11.16, 0.97],
    // Magnitude 1-2
    ['Pollux', 7.755, 28.03, 1.14],
    ['Fomalhaut', 22.961, -29.62, 1.16],
    ['Deneb', 20.690, 45.28, 1.25],
    ['Mimosa', 12.795, -59.69, 1.25],
    ['Regulus', 10.140, 11.97, 1.35],
    ['Adhara', 6.977, -28.97, 1.50],
    ['Castor', 7.577, 31.89, 1.57],
    ['Gacrux', 12.519, -57.11, 1.63],
    ['Shaula', 17.560, -37.10, 1.63],
    ['Bellatrix', 5.419, 6.35, 1.64],
    ['Elnath', 5.438, 28.61, 1.65],
    ['Miaplacidus', 9.220, -69.72, 1.68],
    ['Alnilam', 5.603, -1.20, 1.69],
    ['Alnair', 22.137, -46.96, 1.74],
    ['Alnitak', 5.679, -1.94, 1.77],
    ['Alioth', 12.900, 55.96, 1.77],
    ['Dubhe', 11.062, 61.75, 1.79],
    ['Mirfak', 3.405, 49.86, 1.79],
    ['Wezen', 7.140, -26.39, 1.84],
    ['Kaus Australis', 18.403, -34.38, 1.85],
    ['Avior', 8.375, -59.51, 1.86],
    ['Alkaid', 13.792, 49.31, 1.86],
    ['Menkalinan', 5.992, 44.95, 1.90],
    ['Atria', 16.811, -69.03, 1.92],
    ['Alhena', 6.629, 16.40, 1.93],
    ['Peacock', 20.428, -56.74, 1.94],
    ['Mirzam', 6.378, -17.96, 1.98],
    ['Alphard', 9.460, -8.66, 1.98],
    ['Polaris', 2.530, 89.26, 1.98],
    ['Hamal', 2.120, 23.46, 2.00],
    // Magnitude 2-3
    ['Diphda', 0.726, -17.99, 2.02],
    ['Mizar', 13.399, 54.93, 2.04],
    ['Nunki', 18.921, -26.30, 2.05],
    ['Menkent', 14.111, -36.37, 2.06],
    ['Alpheratz', 0.140, 29.09, 2.07],
    ['Mirach', 1.163, 35.62, 2.07],
    ['Kochab', 14.845, 74.16, 2.08],
    ['Saiph', 5.796, -9.67, 2.09],
    ['Rasalhague', 17.582, 12.56, 2.08],
    ['Algol', 3.136, 40.96, 2.12],
    ['Almach', 2.065, 42.33, 2.14],
    ['Denebola', 11.818, 14.57, 2.14],
    ['Tiaki', 22.711, -46.88, 2.15],
    ['Muhlifain', 12.692, -48.96, 2.17],
    ['Aspidiske', 9.285, -59.28, 2.21],
    ['Suhail', 9.133, -43.43, 2.21],
    ['Alphecca', 15.578, 26.71, 2.23],
    ['Mintaka', 5.533, -0.30, 2.23],
    ['Sadr', 20.370, 40.26, 2.23],
    ['Eltanin', 17.943, 51.49, 2.24],
    ['Schedar', 0.675, 56.54, 2.24],
    ['Naos', 8.060, -40.00, 2.25],
    ['Almach', 2.065, 42.33, 2.26],
    ['Caph', 0.153, 59.15, 2.28],
    ['Izar', 14.750, 27.07, 2.29],
    ['Alpha Lupi', 14.699, -47.39, 2.30],
    ['Dschubba', 16.006, -22.62, 2.32],
    ['Larawag', 17.202, -43.24, 2.32],
    ['Eta Centauri', 14.592, -42.16, 2.33],
    ['Merak', 11.031, 56.38, 2.34],
    ['Ankaa', 0.438, -42.31, 2.37],
    ['Girtab', 17.622, -42.99, 2.39],
    ['Enif', 21.736, 9.88, 2.40],
    ['Scheat', 23.063, 28.08, 2.42],
    ['Sabik', 17.173, -15.72, 2.43],
    ['Phecda', 11.897, 53.69, 2.44],
    ['Aludra', 7.402, -29.30, 2.45],
    ['Markeb', 9.368, -55.01, 2.45],
    ['Navi', 0.945, 60.72, 2.47],
    ['Markab', 23.079, 15.21, 2.49],
    ['Aljanah', 20.770, 33.97, 2.48],
    ['Acrab', 16.091, -19.81, 2.50],
    // Magnitude 3-4
    ['Han', 16.619, -10.57, 2.54],
    ['Zosma', 11.235, 20.52, 2.56],
    ['Arneb', 5.545, -17.82, 2.58],
    ['Gienah', 12.263, -17.54, 2.59],
    ['Ascella', 19.043, -29.88, 2.59],
    ['Zubeneschamali', 15.283, -9.38, 2.61],
    ['Unukalhai', 15.737, 6.43, 2.63],
    ['Sheratan', 1.911, 20.81, 2.64],
    ['Kraz', 12.573, -23.40, 2.65],
    ['Mahasim', 5.995, 37.21, 2.65],
    ['Phact', 5.661, -34.07, 2.65],
    ['Ruchbah', 1.430, 60.24, 2.66],
    ['Thuban', 14.073, 64.38, 2.73],
    ['Alsephina', 8.745, -54.71, 2.75],
    ['Zubenelgenubi', 14.848, -16.04, 2.75],
    ['Rasalgethi', 17.244, 14.39, 2.76],
    ['Alderamin', 21.310, 62.59, 2.45],
    ['Eta Ophiuchi', 17.173, -15.72, 2.43],
    ['Vindemiatrix', 13.036, 10.96, 2.83],
    ['Algorab', 12.498, -16.52, 2.94],
    ['Deneb Algedi', 21.784, -16.13, 2.85],
    ['Sadalsuud', 21.526, -5.57, 2.87],
    ['Sadalmelik', 22.096, -0.32, 2.95],
    ['Matar', 22.717, 30.22, 2.93],
    ['Yed Prior', 16.239, -3.69, 2.73],
    ['Cebalrai', 17.724, 4.57, 2.76],
    ['Cheleb', 18.011, 2.93, 2.77],
    ['Algieba', 10.333, 19.84, 2.08],
    ['Alcyone', 3.791, 24.11, 2.87],
    ['Taygeta', 3.754, 24.47, 4.30],
    ['Maia', 3.763, 24.37, 3.87],
    ['Electra', 3.745, 24.11, 3.70],
    ['Merope', 3.772, 23.95, 4.18],
    ['Atlas', 3.819, 24.05, 3.63],
    ['Pleione', 3.831, 24.14, 5.05],
    ['Celaeno', 3.745, 24.29, 5.45],
    // Orion constellation
    ['Meissa', 5.585, 9.93, 3.33],
    ['Tabit', 4.853, 6.96, 3.19],
    ['Eta Orionis', 5.408, -2.40, 3.35],
    ['Hatysa', 5.591, -5.91, 2.77],
    // Ursa Major
    ['Megrez', 12.257, 57.03, 3.31],
    ['Muscida', 8.504, 60.72, 3.35],
    ['Talitha', 8.987, 48.04, 3.14],
    ['Tania Borealis', 10.285, 42.91, 3.45],
    ['Tania Australis', 10.372, 41.50, 3.06],
    ['Alula Borealis', 11.309, 33.09, 3.49],
    ['Alula Australis', 11.182, 31.53, 3.78],
    // Cassiopeia
    ['Segin', 1.907, 63.67, 3.37],
    ['Achird', 0.818, 57.82, 3.46],
    // Cygnus
    ['Gienah Cygni', 20.770, 33.97, 2.48],
    ['Fawaris', 19.750, 45.13, 2.87],
    ['Azelfafage', 21.254, 30.23, 4.02],
    ['Albireo', 19.512, 27.96, 3.05],
    // Lyra
    ['Sheliak', 18.835, 33.36, 3.52],
    ['Sulafat', 18.982, 32.69, 3.25],
    // Perseus
    ['Atik', 3.715, 32.29, 2.85],
    ['Menkib', 3.983, 35.79, 3.80],
    ['Miram', 4.239, 48.41, 4.04],
    // Leo
    ['Chertan', 11.237, 15.43, 3.33],
    ['Zosma', 11.235, 20.52, 2.56],
    ['Adhafera', 10.278, 23.42, 3.44],
    ['Ras Elased Australis', 9.764, 23.77, 2.98],
    ['Subra', 9.685, 9.89, 3.52],
    // Gemini
    ['Mebsuta', 6.732, 25.13, 3.06],
    ['Tejat', 6.383, 22.51, 2.87],
    ['Propus', 6.248, 22.51, 3.31],
    ['Wasat', 7.335, 21.98, 3.53],
    ['Alzirr', 6.754, 12.90, 3.36],
    // Scorpius
    ['Lesath', 17.530, -37.29, 2.69],
    ['Sargas', 17.622, -42.99, 1.87],
    ['Jabbah', 16.199, -19.46, 4.00],
    ['Iklil', 15.981, -29.21, 3.00],
    ['Paikauhale', 16.836, -34.29, 2.89],
    ['Wei', 16.837, -34.29, 2.29],
    // Sagittarius
    ['Kaus Media', 18.350, -29.83, 2.70],
    ['Kaus Borealis', 18.467, -25.42, 2.81],
    ['Polis', 18.175, -21.06, 3.84],
    ['Alnasl', 18.097, -30.42, 2.99],
    ['Arkab Prior', 19.398, -44.46, 3.96],
    ['Rukbat', 19.398, -40.62, 3.96],
    // Aquila
    ['Tarazed', 19.771, 10.61, 2.72],
    ['Okab', 19.090, 13.86, 3.23],
    ['Deneb el Okab', 19.092, 13.86, 3.36],
    // Taurus
    ['Ain', 4.477, 19.18, 3.53],
    ['Hyadum I', 4.330, 15.63, 3.65],
    ['Hyadum II', 4.382, 17.54, 3.77],
    ['Prima Hyadum', 4.330, 15.63, 3.65],
    ['Chamukuy', 4.477, 19.18, 3.53],
    ['Tianguan', 5.438, 21.14, 3.00],
    // Aries
    ['Bharani', 1.911, 20.81, 2.64],
    ['Botein', 2.833, 19.73, 4.35],
    ['Mesarthim', 1.898, 19.29, 3.88],
    // Virgo
    ['Zavijava', 11.845, 1.76, 3.61],
    ['Zaniah', 12.332, -0.67, 3.89],
    ['Porrima', 12.694, -1.45, 2.74],
    ['Auva', 12.927, 3.40, 3.38],
    ['Heze', 13.578, -0.60, 3.37],
    ['Syrma', 14.268, -6.00, 4.08],
    ['Kang', 12.168, -10.27, 4.19],
    // Bootes
    ['Nekkar', 15.032, 40.39, 3.58],
    ['Seginus', 14.535, 38.31, 3.04],
    ['Xuange', 14.686, 13.73, 4.54],
    ['Princeps', 15.258, 33.31, 3.49],
    ['Muphrid', 13.911, 18.40, 2.68],
    // Corona Borealis
    ['Nusakan', 15.464, 29.11, 3.68],
    // Hercules
    ['Kornephoros', 16.503, 21.49, 2.78],
    ['Zeta Herculis', 16.688, 31.60, 2.81],
    ['Eta Herculis', 16.715, 38.92, 3.53],
    ['Pi Herculis', 17.251, 36.81, 3.16],
    ['Sarin', 17.251, 24.84, 3.14],
    ['Maasym', 17.511, 26.11, 4.40],
    ['Marfik', 16.520, 1.98, 3.82],
    // Draco
    ['Rastaban', 17.507, 52.30, 2.79],
    ['Eltanin', 17.943, 51.49, 2.24],
    ['Grumium', 17.892, 56.87, 3.75],
    ['Aldhibah', 17.147, 65.71, 3.17],
    ['Tyl', 19.209, 67.66, 4.01],
    ['Athebyne', 17.536, 68.76, 4.22],
    ['Alsafi', 19.333, 69.66, 3.17],
    ['Edasich', 15.416, 59.04, 3.29],
    ['Giausar', 11.523, 69.33, 3.85],
    // Ophiuchus
    ['Yed Posterior', 16.305, -4.69, 3.23],
    ['Marfik', 16.520, 1.98, 3.82],
    // Serpens
    ['Alya', 18.937, 4.20, 4.62],
    // Libra
    ['Brachium', 15.068, -25.28, 3.29],
    // Centaurus
    ['Menkent', 14.111, -36.37, 2.06],
    ['Ke Kwan', 14.987, -42.10, 3.13],
    // Crux
    ['Imai', 12.252, -58.75, 2.80],
    ['Ginan', 12.360, -60.40, 4.00],
    // Vela
    ['Markeb', 9.368, -55.01, 2.45],
    ['Suhail al Muhlif', 9.948, -54.57, 3.60],
    // Puppis
    ['Naos', 8.060, -40.00, 2.25],
    ['Tureis', 8.126, -24.30, 2.81],
    ['Asmidiske', 7.822, -38.31, 3.61],
    // Carina
    ['Aspidiske', 9.285, -59.28, 2.21],
    ['Avior', 8.375, -59.51, 1.86],
    // Columba
    ['Wazn', 5.849, -35.77, 3.12],
    // Lepus
    ['Nihal', 5.471, -20.76, 2.84],
    // Canis Major
    ['Furud', 6.337, -30.06, 3.02],
    ['Muliphein', 7.063, -15.63, 4.11],
    // Canis Minor
    ['Gomeisa', 7.453, 8.29, 2.90],
    // Monoceros
    ['Lucida', 6.248, -7.03, 3.93],
    // Hydra
    ['Minchir', 9.858, -14.85, 3.11],
    ['Ukdah', 9.460, -8.66, 3.38],
    // Crater
    ['Alkes', 10.996, -18.30, 4.08],
    ['Labrum', 11.322, -14.78, 3.56],
    // Corvus
    ['Minkar', 12.176, -22.62, 3.02],
    // Cancer
    ['Acubens', 8.975, 11.86, 4.25],
    ['Tarf', 8.275, 9.19, 3.52],
    ['Asellus Australis', 8.745, 18.15, 3.94],
    ['Asellus Borealis', 8.722, 21.47, 4.66],
    // Lynx
    ['Alsciaukat', 9.351, 36.80, 3.14],
    // Camelopardalis
    ['CS Cam', 4.901, 66.34, 4.21],
    // Auriga
    ['Almaaz', 5.033, 43.82, 2.99],
    ['Haedus I', 5.108, 41.23, 3.17],
    ['Haedus II', 5.100, 41.08, 3.75],
    ['Hassaleh', 4.950, 33.17, 2.69],
    ['Kabdhilinan', 5.278, 45.99, 0.08],
    // Triangulum
    ['Mothallah', 1.885, 29.58, 3.41],
    ['Deltotum', 2.289, 34.23, 3.00],
    // Andromeda
    ['Adhil', 1.639, 45.53, 4.87],
    ['Nembus', 0.656, 30.86, 3.27],
    ['Titawin', 1.613, 41.41, 4.09],
    // Pegasus
    ['Algenib', 0.220, 15.18, 2.84],
    ['Homam', 22.717, 10.83, 3.41],
    ['Biham', 22.711, 6.20, 3.53],
    ['Sadalbari', 22.833, 24.60, 3.51],
    // Pisces
    ['Alpherg', 1.525, 15.35, 3.62],
    ['Torcular', 2.034, 2.76, 4.27],
    ['Fumalsamakah', 23.988, 3.82, 4.52],
    // Cetus
    ['Menkar', 3.038, 4.09, 2.53],
    ['Kaffaljidhma', 2.722, 3.24, 3.47],
    ['Baten Kaitos', 1.858, -10.34, 3.74],
    ['Deneb Kaitos', 0.726, -17.99, 2.02],
    ['Mira', 2.322, -2.98, 3.04],
    // Eridanus
    ['Cursa', 5.131, -5.09, 2.78],
    ['Zaurak', 3.967, -13.51, 2.95],
    ['Rana', 3.721, -9.76, 3.54],
    ['Azha', 2.941, -8.90, 3.89],
    ['Acamar', 2.971, -40.30, 2.88],
    ['Angetenar', 2.845, -21.00, 4.80],
    ['Theemin', 3.037, -23.62, 4.46],
    ['Sceptrum', 4.198, -6.84, 4.27],
    ['Beid', 4.194, -6.84, 3.16],
    ['Keid', 4.254, -7.65, 4.43],
    // Fornax
    ['Dalim', 3.201, -28.99, 3.87],
    // Sculptor
    ['Fum al Samakah', 0.977, -29.36, 4.37],
    // Phoenix
    ['Ankaa', 0.438, -42.31, 2.37],
    ['Wurren', 1.473, -43.32, 3.94],
    // Grus
    ['Al Nair', 22.137, -46.96, 1.74],
    ['Tiaki', 22.711, -46.88, 2.15],
    ['Al Dhanab', 22.487, -43.50, 3.01],
    // Piscis Austrinus
    ['Fomalhaut', 22.961, -29.62, 1.16],
    // Aquarius
    ['Skat', 22.910, -15.82, 3.27],
    ['Ancha', 22.294, -7.78, 4.16],
    ['Situla', 22.054, -4.23, 5.03],
    ['Sadachbia', 22.361, -1.39, 3.84],
    ['Albali', 20.794, -9.50, 3.77],
    // Capricornus
    ['Algedi', 20.294, -12.51, 3.57],
    ['Dabih', 20.350, -14.78, 3.08],
    ['Nashira', 21.668, -16.66, 3.69],
    ['Deneb Algedi', 21.784, -16.13, 2.85],
    // Delphinus
    ['Sualocin', 20.660, 15.91, 3.77],
    ['Rotanev', 20.626, 14.60, 3.64],
    // Equuleus
    ['Kitalpha', 21.264, 5.25, 3.92],
    // Sagitta
    ['Sham', 19.684, 18.01, 4.37],
    // Vulpecula
    ['Anser', 19.478, 24.66, 4.44],
    // Lacerta
    ['Alpha Lacertae', 22.522, 50.28, 3.77],
    // Cepheus
    ['Errai', 23.656, 77.63, 3.21],
    ['Alfirk', 21.478, 70.56, 3.23],
    ['Kurhah', 21.756, 61.84, 4.29],
    // Ursa Minor
    ['Polaris', 2.530, 89.26, 1.98],
    ['Kochab', 14.845, 74.16, 2.08],
    ['Pherkad', 15.346, 71.83, 3.05],
    ['Yildun', 17.537, 86.59, 4.36],
    // Additional faint stars to reach ~1000
    ...generateFaintStars(600)
];

// Generate additional faint stars with realistic distribution
function generateFaintStars(count) {
    const faintStars = [];
    // Use seeded random for consistency
    let seed = 12345;
    function seededRandom() {
        seed = (seed * 1103515245 + 12345) & 0x7fffffff;
        return seed / 0x7fffffff;
    }
    
    for (let i = 0; i < count; i++) {
        // Random RA (0-24 hours)
        const ra = seededRandom() * 24;
        // Random Dec with preference for visible latitudes (-60 to +90 for northern hemisphere viewers)
        const dec = (seededRandom() * 150 - 60);
        // Magnitude between 3.5 and 5.5 (fainter stars)
        const mag = 3.5 + seededRandom() * 2;
        // Generic names for faint stars
        const name = `Star ${i + 1}`;
        faintStars.push([name, ra, dec, mag]);
    }
    return faintStars;
}

// Planets data will be updated dynamically
let planetMeshes = {};

// Sundial settings
let sundialGnomonAngle = 54; // Frombork latitude; a horizontal gnomon is wrong this far north
let sundialRotation = 0; // Rotation of the sundial base in degrees

// ID Mode for identifying celestial objects
let idModeEnabled = false;
let raycaster, mouse;
let tooltip;

// Meridian display
let meridianGroup = null;
let meridianVisible = false;

// Visual perception mode (makes celestial objects appear larger like human perception)
let visualPerceptionEnabled = true;
const SUN_MOON_MULTIPLIER = 5;
const PLANET_MULTIPLIER = 3;
const STAR_MULTIPLIER = 0.3; // Smaller, almost points

// Helper function to create text sprites
function createTextSprite(text, color, fontSize) {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.width = 256;
    canvas.height = 64;
    
    context.fillStyle = color;
    context.font = `Bold ${fontSize}px Arial`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(text, 128, 32);
    
    const texture = new THREE.CanvasTexture(canvas);
    const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
    const sprite = new THREE.Sprite(spriteMaterial);
    
    return sprite;
}

// Keyboard controls for flying
const keysPressed = {
    w: false,
    s: false,
    a: false,
    d: false,
    space: false,
    c: false
};
const flySpeed = 0.5; // Movement speed

// Initialize 3D scene
function init3DScene() {
    const container = document.getElementById('canvas-container');
    if (!container) return;

    // Scene setup
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87CEEB); // Sky blue

    // Camera setup - use window dimensions for full screen
    camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        10000
    );
    camera.position.set(0, 2, 0); // Start at origin, 2m above ground

    // Renderer setup
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    if (THREE.sRGBEncoding !== undefined) {
        renderer.outputEncoding = THREE.sRGBEncoding;
    }
    if (THREE.ACESFilmicToneMapping !== undefined) {
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;
    }
    container.appendChild(renderer.domElement);

    // OrbitControls for mouse interaction - centered on camera position
    if (typeof THREE.OrbitControls !== 'undefined') {
        controls = new THREE.OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.05;
        controls.minDistance = 0.1; // Very small to rotate around camera
        controls.maxDistance = 0.1; // Lock distance so we rotate in place
        controls.enableZoom = false; // Disable zoom since we're rotating in place
        const forward = new THREE.Vector3();
        camera.getWorldDirection(forward);
        controls.target.copy(camera.position).add(forward.multiplyScalar(0.1));
    } else {
        console.warn('OrbitControls not loaded. Mouse controls disabled.');
    }

    // Metric yard, house, lagoon, and cathedral hill
    createGround();

    // Eye height in the south of the yard, looking north toward the cathedral
    camera.position.set(2.2, 1.65, 6.4);
    camera.lookAt(16, 8, -50);
    initialCameraSet = true;
    if (controls) {
        const lookDir = new THREE.Vector3();
        camera.getWorldDirection(lookDir);
        controls.target.copy(camera.position).add(lookDir.multiplyScalar(0.1));
        controls.update();
    }

    // Create compass
    createCompass();

    // Create grid
    createGrid();

    // Create stick
    createStick();

    // Create scene objects (trees, table)
    createSceneObjects();

    // Create sun (will be positioned by updateSunPosition)
    createSun();
    
    // Create moon and celestial objects
    createMoon();
    createCelestialObjects();
    // Fog is for the lagoon. The sky bodies stay sharp.
    [sunMesh, moonMesh, celestialGroup].forEach(disableFog);

    // Handle window resize
    window.addEventListener('resize', onWindowResize);

    // Keyboard controls for flying
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    
    // Initialize raycaster for ID mode
    raycaster = new THREE.Raycaster();
    mouse = new THREE.Vector2();
    tooltip = document.getElementById('celestialTooltip');
    
    // Mouse move event for ID mode
    renderer.domElement.addEventListener('mousemove', onMouseMove);

    // Start animation loop
    animate();
}

// Handle key press
function onKeyDown(event) {
    switch (event.code) {
        case 'KeyW':
            keysPressed.w = true;
            break;
        case 'KeyS':
            keysPressed.s = true;
            break;
        case 'KeyA':
            keysPressed.a = true;
            break;
        case 'KeyD':
            keysPressed.d = true;
            break;
        case 'Space':
            keysPressed.space = true;
            event.preventDefault(); // Prevent page scroll
            break;
        case 'KeyC':
            keysPressed.c = true;
            break;
    }
}

// Handle key release
function onKeyUp(event) {
    switch (event.code) {
        case 'KeyW':
            keysPressed.w = false;
            break;
        case 'KeyS':
            keysPressed.s = false;
            break;
        case 'KeyA':
            keysPressed.a = false;
            break;
        case 'KeyD':
            keysPressed.d = false;
            break;
        case 'Space':
            keysPressed.space = false;
            break;
        case 'KeyC':
            keysPressed.c = false;
            break;
    }
}

// Handle mouse move for ID mode
function onMouseMove(event) {
    if (!idModeEnabled || !camera || !renderer) return;
    
    // Calculate mouse position in normalized device coordinates
    const rect = renderer.domElement.getBoundingClientRect();
    const mouseX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const mouseY = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    
    let closestObject = null;
    let closestDistance = Infinity;
    const proximityThreshold = 0.05; // Screen-space distance threshold
    
    // Helper to check proximity of an object
    function checkProximity(obj, name, type) {
        if (!obj.visible) return;
        
        // Get world position
        const worldPos = new THREE.Vector3();
        obj.getWorldPosition(worldPos);
        
        // Project to screen space
        const screenPos = worldPos.clone().project(camera);
        
        // Check if in front of camera
        if (screenPos.z > 1) return;
        
        // Calculate screen-space distance
        const dx = screenPos.x - mouseX;
        const dy = screenPos.y - mouseY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < proximityThreshold && distance < closestDistance) {
            closestDistance = distance;
            closestObject = { name, type, obj };
        }
    }
    
    // Check sun
    if (sunMesh && sunMesh.visible) {
        checkProximity(sunMesh, 'Sun', 'sun');
    }
    
    // Check moon
    if (moonMesh && moonMesh.visible) {
        checkProximity(moonMesh, 'Moon', 'moon');
    }
    
    // Check stars and planets from celestial group
    if (celestialGroup && celestialGroup.visible) {
        celestialGroup.children.forEach(obj => {
            if (!obj.visible) return;
            
            const userData = obj.userData;
            if (userData && userData.type === 'star') {
                // Only show named stars (not generated "Star X" names)
                const name = obj.name;
                if (name && !name.startsWith('Star ')) {
                    checkProximity(obj, name, 'star');
                }
            } else if (userData && userData.type === 'planet') {
                checkProximity(obj, obj.name, 'planet');
            }
        });
    }
    
    if (closestObject) {
        // Calculate altitude and azimuth from object position
        const worldPos = new THREE.Vector3();
        closestObject.obj.getWorldPosition(worldPos);
        
        // Calculate horizontal distance
        const horizontalDist = Math.sqrt(worldPos.x * worldPos.x + worldPos.z * worldPos.z);
        
        // Altitude: angle above horizon (0° = horizon, 90° = zenith)
        const altitudeRad = Math.atan2(worldPos.y, horizontalDist);
        const altitudeDeg = altitudeRad * (180 / Math.PI);
        
        // Azimuth: angle from North, clockwise (0° = North, 90° = East, 180° = South, 270° = West)
        // In our coordinate system: North = -Z, East = +X
        let azimuthRad = Math.atan2(worldPos.x, -worldPos.z);
        if (azimuthRad < 0) azimuthRad += 2 * Math.PI;
        const azimuthDeg = azimuthRad * (180 / Math.PI);
        
        let displayName = `${closestObject.name}\nAlt: ${altitudeDeg.toFixed(1)}°  Az: ${azimuthDeg.toFixed(1)}°`;
        
        // Add moon phase info
        if (closestObject.type === 'moon') {
            const phaseName = getMoonPhaseName(currentMoonPhase);
            const illumination = Math.round(currentMoonFraction * 100);
            displayName += `\n${phaseName} (${illumination}% illuminated)`;
        }
        
        showTooltip(displayName, event.clientX, event.clientY);
    } else {
        hideTooltip();
    }
}

// Get moon phase name from phase value
function getMoonPhaseName(phase) {
    if (phase < 0.03 || phase > 0.97) return 'New Moon';
    if (phase < 0.22) return 'Waxing Crescent';
    if (phase < 0.28) return 'First Quarter';
    if (phase < 0.47) return 'Waxing Gibbous';
    if (phase < 0.53) return 'Full Moon';
    if (phase < 0.72) return 'Waning Gibbous';
    if (phase < 0.78) return 'Last Quarter';
    return 'Waning Crescent';
}

// Show tooltip at position
function showTooltip(text, x, y) {
    if (!tooltip) return;
    tooltip.textContent = text;
    tooltip.style.left = (x + 15) + 'px';
    tooltip.style.top = (y + 15) + 'px';
    tooltip.classList.add('visible');
}

// Hide tooltip
function hideTooltip() {
    if (!tooltip) return;
    tooltip.classList.remove('visible');
}

// Toggle ID mode
function toggleSurveyMarks() {
    surveyMarksVisible = !surveyMarksVisible;
    if (compassGroup) compassGroup.visible = surveyMarksVisible;
    if (gridGroup) gridGroup.visible = surveyMarksVisible;
    if (surveyMarksVisible) {
        updateSunAzimuthLabel(lastNavAzimuth);
    } else {
        const label = scene && scene.getObjectByName('sunAzimuthLabel');
        if (label) scene.remove(label);
    }
    const btn = document.getElementById('surveyMarksBtn');
    if (btn) {
        btn.textContent = surveyMarksVisible ? 'Survey marks: ON' : 'Survey marks: OFF';
        btn.classList.toggle('active', surveyMarksVisible);
    }
}

function toggleIdMode() {
    idModeEnabled = !idModeEnabled;
    const btn = document.getElementById('idModeBtn');
    if (btn) {
        btn.textContent = idModeEnabled ? 'ID Mode: ON' : 'ID Mode: OFF';
        btn.classList.toggle('active', idModeEnabled);
    }
    if (!idModeEnabled) {
        hideTooltip();
    }
}

// Create meridian arc with angle scale
function createMeridian() {
    meridianGroup = new THREE.Group();
    
    const radius = 900; // Same distance as celestial sphere (stars)
    const segments = 180; // Smooth arc
    
    // Create the main meridian arc (from South horizon through zenith to North horizon)
    const arcGeometry = new THREE.BufferGeometry();
    const arcPoints = [];
    
    // Arc from South (0°) through Zenith (90°) to North (180°)
    for (let i = 0; i <= segments; i++) {
        const angle = (i / segments) * Math.PI; // 0 to PI (180 degrees)
        const x = 0; // Meridian is on the N-S plane (x=0)
        const y = radius * Math.sin(angle);
        const z = radius * Math.cos(angle); // South (+Z) to North (-Z)
        arcPoints.push(x, y, z);
    }
    
    arcGeometry.setAttribute('position', new THREE.Float32BufferAttribute(arcPoints, 3));
    const arcMaterial = new THREE.LineBasicMaterial({ 
        color: 0xffaa00, 
        linewidth: 2,
        transparent: true,
        opacity: 0.8
    });
    const arc = new THREE.Line(arcGeometry, arcMaterial);
    meridianGroup.add(arc);
    
    // Add tick marks every degree and labels every 10 degrees
    // Use BoxGeometry for visible ticks since LineBasicMaterial linewidth doesn't work in WebGL
    for (let deg = 0; deg <= 180; deg += 1) {
        const angle = (deg * Math.PI) / 180;
        
        // Tick mark - different sizes for different intervals (like a ruler/scale)
        let tickLength, tickWidth;
        if (deg % 30 === 0) {
            tickLength = 50; // Major ticks at 30° intervals
            tickWidth = 3;
        } else if (deg % 10 === 0) {
            tickLength = 35; // Large ticks at 10° intervals
            tickWidth = 2.5;
        } else if (deg % 5 === 0) {
            tickLength = 20; // Medium ticks at 5° intervals
            tickWidth = 2;
        } else {
            tickLength = 10; // Small ticks every 1°
            tickWidth = 1;
        }
        
        // Create tick as a thin box
        const tickGeometry = new THREE.BoxGeometry(tickWidth, tickLength, tickWidth);
        const tickMaterial = new THREE.MeshBasicMaterial({ color: 0xffaa00 });
        const tick = new THREE.Mesh(tickGeometry, tickMaterial);
        
        // Position at the outer edge of the arc
        const tickRadius = radius - tickLength / 2;
        tick.position.set(0, tickRadius * Math.sin(angle), tickRadius * Math.cos(angle));
        
        // Rotate tick to align with the arc (perpendicular to the arc surface)
        tick.rotation.x = -angle + Math.PI / 2;
        
        meridianGroup.add(tick);
        
        // Label every 10 degrees
        if (deg % 10 === 0) {
            const labelRadius = radius + 60;
            const labelY = labelRadius * Math.sin(angle);
            const labelZ = labelRadius * Math.cos(angle);
            
            // Altitude angle (0° at horizon, 90° at zenith)
            let altitudeLabel;
            if (deg <= 90) {
                altitudeLabel = deg + '°'; // South side: 0° to 90°
            } else {
                altitudeLabel = (180 - deg) + '°'; // North side: 90° down to 0°
            }
            
            const label = createMeridianLabel(altitudeLabel);
            label.scale.set(50, 25, 1); // Scaled for celestial sphere
            label.position.set(10, labelY, labelZ);
            meridianGroup.add(label);
        }
    }
    
    // Add cardinal direction labels
    const southLabel = createMeridianLabel('S', 0xffaa00, 48);
    southLabel.scale.set(80, 40, 1);
    southLabel.position.set(0, -30, radius + 80);
    meridianGroup.add(southLabel);
    
    const northLabel = createMeridianLabel('N', 0xffaa00, 48);
    northLabel.scale.set(80, 40, 1);
    northLabel.position.set(0, -30, -radius - 80);
    meridianGroup.add(northLabel);
    
    const zenithLabel = createMeridianLabel('Zenith', 0xffaa00, 36);
    zenithLabel.scale.set(100, 50, 1);
    zenithLabel.position.set(0, radius + 60, 0);
    meridianGroup.add(zenithLabel);
    
    meridianGroup.visible = false;
    scene.add(meridianGroup);
}

// Create a text label for the meridian
function createMeridianLabel(text, color = 0xffaa00, fontSize = 32) {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.width = 128;
    canvas.height = 64;
    
    context.fillStyle = 'transparent';
    context.fillRect(0, 0, canvas.width, canvas.height);
    
    context.font = `bold ${fontSize}px Arial`;
    context.fillStyle = '#ffaa00';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(text, canvas.width / 2, canvas.height / 2);
    
    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.SpriteMaterial({ 
        map: texture, 
        transparent: true,
        depthTest: false
    });
    const sprite = new THREE.Sprite(material);
    sprite.scale.set(4, 2, 1);
    
    return sprite;
}

// Toggle meridian visibility
function toggleMeridian() {
    // Recreate meridian if it doesn't exist or needs updating
    if (meridianGroup) {
        scene.remove(meridianGroup);
        meridianGroup = null;
    }
    
    meridianVisible = !meridianVisible;
    
    if (meridianVisible) {
        createMeridian();
        meridianGroup.visible = true;
    }
    
    const btn = document.getElementById('meridianBtn');
    if (btn) {
        btn.textContent = meridianVisible ? 'Meridian: ON' : 'Meridian: OFF';
        btn.classList.toggle('active', meridianVisible);
    }
}

// Toggle visual perception mode
function toggleVisualPerception() {
    visualPerceptionEnabled = !visualPerceptionEnabled;
    
    const btn = document.getElementById('visualPerceptionBtn');
    if (btn) {
        btn.textContent = visualPerceptionEnabled ? 'Visual Perception: ON' : 'Visual Perception: OFF';
        btn.classList.toggle('active', visualPerceptionEnabled);
    }
    
    // Update all celestial object sizes
    updateCelestialSizes();
}

// Update all celestial object sizes based on perception mode
function updateCelestialSizes() {
    const sunMoonMult = visualPerceptionEnabled ? SUN_MOON_MULTIPLIER : 1;
    const planetMult = visualPerceptionEnabled ? PLANET_MULTIPLIER : 1;
    const starMult = visualPerceptionEnabled ? STAR_MULTIPLIER : 1;
    
    // Update sun
    if (sunMesh) {
        const sunDistance = 1000;
        const sunAngularSize = 0.533 * Math.PI / 180;
        const sunRadius = sunDistance * Math.tan(sunAngularSize / 2) * sunMoonMult;
        sunMesh.geometry.dispose();
        sunMesh.geometry = new THREE.SphereGeometry(sunRadius, 32, 32);
    }
    
    // Update moon
    if (moonMesh) {
        const moonDistance = 800;
        const moonAngularSize = 0.518 * Math.PI / 180;
        const moonRadius = moonDistance * Math.tan(moonAngularSize / 2) * sunMoonMult;
        moonMesh.geometry.dispose();
        moonMesh.geometry = new THREE.SphereGeometry(moonRadius, 32, 32);
    }
    
    // Update stars and planets in celestial group
    if (celestialGroup) {
        celestialGroup.children.forEach(obj => {
            if (obj.userData && obj.userData.type === 'star') {
                const mag = obj.userData.magnitude || 0;
                
                // Update star core
                obj.children.forEach(child => {
                    if (child.userData && child.userData.isStarCore) {
                        const baseSize = Math.max(0.3, 1.5 - mag * 0.3);
                        const size = baseSize * starMult;
                        child.geometry.dispose();
                        child.geometry = new THREE.SphereGeometry(size, 8, 8);
                    }
                    // Remove or add glow based on mode
                    if (child.userData && child.userData.isStarGlow) {
                        child.visible = visualPerceptionEnabled;
                    }
                });
                
                // Add glow if it doesn't exist and perception is enabled
                if (visualPerceptionEnabled) {
                    const hasGlow = obj.children.some(c => c.userData && c.userData.isStarGlow);
                    if (!hasGlow) {
                        const glowSprite = createStarGlow(mag);
                        glowSprite.userData = { isStarGlow: true };
                        obj.add(glowSprite);
                    }
                }
            } else if (obj.userData && obj.userData.type === 'planet') {
                const baseSizes = { 'Venus': 2, 'Mars': 1.5, 'Jupiter': 2.5, 'Saturn': 2 };
                const baseSize = baseSizes[obj.name] || 2;
                const size = baseSize * planetMult;
                obj.geometry.dispose();
                obj.geometry = new THREE.SphereGeometry(size, 16, 16);
            }
        });
    }
}

// Create ground with grass texture
function createGround() {
    createFromborkWorld(scene);
}

function disableFog(object) {
    if (!object) return;
    object.traverse(function(child) {
        const materials = child.material
            ? (Array.isArray(child.material) ? child.material : [child.material])
            : [];
        materials.forEach(function(material) {
            material.fog = false;
        });
    });
}

// Create compass with 8 directions
function createCompass() {
    compassGroup = new THREE.Group();
    const radius = 50;

    // Create compass circle
    const circleGeometry = new THREE.RingGeometry(radius - 0.5, radius + 0.5, 64);
    const circleMaterial = new THREE.MeshStandardMaterial({ 
        color: 0xffffff,
        emissive: 0x222222
    });
    const circle = new THREE.Mesh(circleGeometry, circleMaterial);
    circle.rotation.x = -Math.PI / 2;
    circle.position.y = 0.01;
    compassGroup.add(circle);

    // Directions: N, NE, E, SE, S, SW, W, NW
    // Using navigation azimuth convention: 0° = North, 90° = East, 180° = South, 270° = West
    // Coordinate system: North = -Z, East = +X, South = +Z, West = -X
    const directions = [
        { label: 'N', angle: 0 },                 // 0° North
        { label: 'NE', angle: Math.PI / 4 },      // 45° NE
        { label: 'E', angle: Math.PI / 2 },       // 90° East at +X
        { label: 'SE', angle: 3 * Math.PI / 4 },  // 135° SE
        { label: 'S', angle: Math.PI },           // 180° South at +Z
        { label: 'SW', angle: 5 * Math.PI / 4 },  // 225° SW
        { label: 'W', angle: 3 * Math.PI / 2 },   // 270° West at -X
        { label: 'NW', angle: 7 * Math.PI / 4 }   // 315° NW
    ];

    directions.forEach(dir => {
        // Position calculation uses same formula as sun position:
        // x = r * sin(angle) → East (+X) when angle = π/2
        // z = -r * cos(angle) → North (-Z) when angle = 0
        const x = radius * Math.sin(dir.angle);
        const z = -radius * Math.cos(dir.angle);

        // Create text sprite for label
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 256;
        canvas.height = 64;
        context.fillStyle = '#000000';
        context.font = 'Bold 48px Arial';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(dir.label, 128, 32);

        const texture = new THREE.CanvasTexture(canvas);
        const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
        const sprite = new THREE.Sprite(spriteMaterial);
        sprite.scale.set(8, 2, 1);
        sprite.position.set(x, 3, z);
        compassGroup.add(sprite);
    });

    compassGroup.position.y = 0.02;
    compassGroup.visible = surveyMarksVisible;
    scene.add(compassGroup);
}

// Create latitude/longitude grid with labels
function createGrid() {
    gridGroup = new THREE.Group();
    const gridSize = 200;
    const gridDivisions = 20;
    const spacing = gridSize / gridDivisions;

    // Grid helper removed - was creating vertical lines going into the sky

    // Latitude lines (East-West, along X-axis)
    // Origin is at user's current location
    for (let i = -gridDivisions/2; i <= gridDivisions/2; i++) {
        if (i === 0) continue; // Skip center line
        
        const lineGeometry = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(-gridSize/2, 0.02, i * spacing),
            new THREE.Vector3(gridSize/2, 0.02, i * spacing)
        ]);
        const lineMaterial = new THREE.LineBasicMaterial({ color: 0x666666 });
        const line = new THREE.Line(lineGeometry, lineMaterial);
        gridGroup.add(line);

        // Label for latitude line
        // Calculate actual latitude: currentLat + offset
        // Each unit in -Z direction (North) increases latitude
        // Approximate: 1 unit ≈ 0.00001 degrees (roughly 1 meter)
        const latOffset = -i * spacing * 0.00001; // Negative because North is -Z
        const latValue = currentLat + latOffset;
        
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 256;
        canvas.height = 64;
        context.fillStyle = '#0000ff';
        context.font = '24px Arial';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(latValue.toFixed(4) + '°', 128, 32);

        const texture = new THREE.CanvasTexture(canvas);
        const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
        const sprite = new THREE.Sprite(spriteMaterial);
        sprite.scale.set(4, 1, 1);
        sprite.position.set(0, 2, i * spacing);
        gridGroup.add(sprite);
    }

    // Longitude lines (North-South, along Z-axis)
    for (let i = -gridDivisions/2; i <= gridDivisions/2; i++) {
        if (i === 0) continue; // Skip center line
        
        const lineGeometry = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(i * spacing, 0.02, -gridSize/2),
            new THREE.Vector3(i * spacing, 0.02, gridSize/2)
        ]);
        const lineMaterial = new THREE.LineBasicMaterial({ color: 0x666666 });
        const line = new THREE.Line(lineGeometry, lineMaterial);
        gridGroup.add(line);

        // Label for longitude line
        // Each unit in +X direction (East) increases longitude
        const lonOffset = i * spacing * 0.00001;
        const lonValue = currentLon + lonOffset;
        
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 256;
        canvas.height = 64;
        context.fillStyle = '#ff0000';
        context.font = '24px Arial';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(lonValue.toFixed(4) + '°', 128, 32);

        const texture = new THREE.CanvasTexture(canvas);
        const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
        const sprite = new THREE.Sprite(spriteMaterial);
        sprite.scale.set(4, 1, 1);
        sprite.position.set(i * spacing, 2, 0);
        gridGroup.add(sprite);
    }

    gridGroup.visible = surveyMarksVisible;
    scene.add(gridGroup);
}

// Create 1m stick (plumb with ground)
function createStick() {
    stickGroup = new THREE.Group();
    
    // Stick geometry (1m tall, 5cm diameter)
    const stickGeometry = new THREE.CylinderGeometry(0.025, 0.025, 1, 16);
    const stickMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513 });
    const stick = new THREE.Mesh(stickGeometry, stickMaterial);
    stick.position.y = 0.5; // Half the height above ground
    stick.castShadow = true;
    stick.receiveShadow = true;
    stickGroup.add(stick);

    // Shadow - elongated dark shape on ground
    // Create a visible shadow strip that will be scaled and positioned
    const shadowGeometry = new THREE.PlaneGeometry(0.15, 1); // Width x Length (will be scaled)
    // Translate geometry so one end is at origin (shadow starts at stick base)
    shadowGeometry.translate(0, 0.5, 0); // Move so bottom edge is at origin
    const shadowMaterial = new THREE.MeshBasicMaterial({ 
        color: 0x222222,
        transparent: true,
        opacity: 0.7,
        side: THREE.DoubleSide
    });
    const shadowPlane = new THREE.Mesh(shadowGeometry, shadowMaterial);
    shadowPlane.rotation.x = -Math.PI / 2; // Lay flat on ground
    shadowPlane.position.y = 0.03; // Slightly above ground to avoid z-fighting
    shadowPlane.name = 'shadowPlane';
    stickGroup.add(shadowPlane);

    stickGroup.position.set(0, 0, 0);
    scene.add(stickGroup);
}

// Create a tree at specified position
function createTree(x, z) {
    const treeGroup = new THREE.Group();
    
    // Trunk - brown cylinder
    const trunkGeometry = new THREE.CylinderGeometry(0.15, 0.2, 2, 8);
    const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513 });
    const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
    trunk.position.y = 1;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    treeGroup.add(trunk);
    
    // Foliage - green cone layers for a pine tree look
    const foliageMaterial = new THREE.MeshStandardMaterial({ color: 0x228B22 });
    
    const foliage1 = new THREE.Mesh(new THREE.ConeGeometry(1.5, 2, 8), foliageMaterial);
    foliage1.position.y = 2.5;
    foliage1.castShadow = true;
    treeGroup.add(foliage1);
    
    const foliage2 = new THREE.Mesh(new THREE.ConeGeometry(1.2, 1.5, 8), foliageMaterial);
    foliage2.position.y = 3.5;
    foliage2.castShadow = true;
    treeGroup.add(foliage2);
    
    const foliage3 = new THREE.Mesh(new THREE.ConeGeometry(0.8, 1, 8), foliageMaterial);
    foliage3.position.y = 4.3;
    foliage3.castShadow = true;
    treeGroup.add(foliage3);
    
    treeGroup.position.set(x, 0, z);
    scene.add(treeGroup);
    return treeGroup;
}

// Create a picnic table at specified position
function createTable(x, z, rotation = 0) {
    const tableGroup = new THREE.Group();
    const woodMaterial = new THREE.MeshStandardMaterial({ color: 0xDEB887, roughness: 0.9 });
    
    // Table top
    const topGeometry = new THREE.BoxGeometry(1.5, 0.08, 0.8);
    const tableTop = new THREE.Mesh(topGeometry, woodMaterial);
    tableTop.position.y = 0.75;
    tableTop.castShadow = true;
    tableTop.receiveShadow = true;
    tableGroup.add(tableTop);
    
    // Four legs
    const legGeometry = new THREE.BoxGeometry(0.08, 0.75, 0.08);
    const legPositions = [
        [-0.6, 0.375, -0.3],
        [0.6, 0.375, -0.3],
        [-0.6, 0.375, 0.3],
        [0.6, 0.375, 0.3]
    ];
    
    legPositions.forEach(pos => {
        const leg = new THREE.Mesh(legGeometry, woodMaterial);
        leg.position.set(pos[0], pos[1], pos[2]);
        leg.castShadow = true;
        leg.receiveShadow = true;
        tableGroup.add(leg);
    });
    
    // Add cross braces for stability look
    const braceGeometry = new THREE.BoxGeometry(1.3, 0.05, 0.05);
    const brace1 = new THREE.Mesh(braceGeometry, woodMaterial);
    brace1.position.set(0, 0.5, -0.3);
    tableGroup.add(brace1);
    
    const brace2 = new THREE.Mesh(braceGeometry, woodMaterial);
    brace2.position.set(0, 0.5, 0.3);
    tableGroup.add(brace2);
    
    tableGroup.position.set(x, 0, z);
    tableGroup.rotation.y = rotation;
    scene.add(tableGroup);
    return tableGroup;
}

// Create sundial on the ground
function createSundial() {
    sundialGroup = new THREE.Group();
    
    // Stone slab base (circular, flat) - 4x scale: 0.6 * 4 = 2.4 radius
    const slabGeometry = new THREE.CylinderGeometry(2.4, 2.4, 0.1, 32);
    const stoneMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x808080,
        roughness: 0.9,
        metalness: 0.1
    });
    const slab = new THREE.Mesh(slabGeometry, stoneMaterial);
    slab.position.y = 0.05;
    slab.receiveShadow = true;
    slab.castShadow = true;
    sundialGroup.add(slab);
    
    // Hour number labels carved into the stone
    for (let hour = 6; hour <= 18; hour++) {
        const angle = ((hour - 12) * 15) * (Math.PI / 180); // 15 degrees per hour
        
        // Create carved number using a thin dark box recessed into the slab
        const numX = Math.sin(angle) * 1.8;
        const numZ = -Math.cos(angle) * 1.8;
        
        // Create carved text effect using canvas on a plane
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 128;
        canvas.height = 128;
        
        // Dark carved look with subtle shadow effect
        context.fillStyle = '#555555'; // Dark gray for carved shadow
        context.font = 'Bold 72px Times New Roman';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        // Offset shadow for depth
        context.fillText(hour.toString(), 66, 66);
        
        // Slightly lighter inset
        context.fillStyle = '#444444';
        context.fillText(hour.toString(), 64, 64);
        
        const texture = new THREE.CanvasTexture(canvas);
        const carvedMaterial = new THREE.MeshBasicMaterial({ 
            map: texture, 
            transparent: true,
            depthWrite: false
        });
        
        // Flat plane lying on the slab surface
        const carvedGeometry = new THREE.PlaneGeometry(0.6, 0.6);
        const carvedNumber = new THREE.Mesh(carvedGeometry, carvedMaterial);
        carvedNumber.rotation.x = -Math.PI / 2; // Lay flat
        carvedNumber.position.set(numX, 0.11, numZ); // Just above slab surface
        sundialGroup.add(carvedNumber);
    }
    
    // Gnomon (the angled post that casts the shadow)
    // 80cm tall (20cm * 4), angled toward north (for northern hemisphere)
    const gnomonGroup = new THREE.Group();
    const gnomonGeometry = new THREE.BoxGeometry(0.08, 0.8, 0.08);
    const gnomonMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x4a3520,
        roughness: 0.7
    });
    sundialGnomon = new THREE.Mesh(gnomonGeometry, gnomonMaterial);
    sundialGnomon.position.y = 0.4; // Half height
    sundialGnomon.castShadow = true;
    gnomonGroup.add(sundialGnomon);
    
    // Position gnomon pivot at base and rotate
    gnomonGroup.position.y = 0.1; // On top of slab
    gnomonGroup.rotation.x = -(sundialGnomonAngle * Math.PI / 180); // Tilt toward north
    sundialGroup.add(gnomonGroup);
    gnomonGroup.name = 'gnomonGroup';
    
    // East side of the measuring yard, clear of the post at the origin
    sundialGroup.position.set(6.2, 0, -2.4);
    sundialGroup.rotation.y = sundialRotation * (Math.PI / 180);
    
    scene.add(sundialGroup);
    return sundialGroup;
}

// Update sundial gnomon angle
function updateSundialGnomonAngle(angleDeg) {
    sundialGnomonAngle = angleDeg;
    if (sundialGroup) {
        const gnomonGroup = sundialGroup.getObjectByName('gnomonGroup');
        if (gnomonGroup) {
            gnomonGroup.rotation.x = -(angleDeg * Math.PI / 180);
        }
    }
}

// Update sundial rotation
function updateSundialRotation(rotationDeg) {
    sundialRotation = rotationDeg;
    if (sundialGroup) {
        sundialGroup.rotation.y = rotationDeg * (Math.PI / 180);
    }
}

// Create scene objects (trees, tables, etc.)
function createSceneObjects() {
    // Trees, the house, and the yard are built in world.js.
    // The sundial stays here because its angle is driven by the panel.
    createSundial();
}

// Create sun mesh and light
function createSun() {
    // Sun mesh - sized for correct angular diameter
    // Angular size: 0.533 degrees, distance: 1000 units
    // radius = distance * tan(angular_size / 2)
    const sunDistance = 1000;
    const sunAngularSize = 0.533 * Math.PI / 180; // Convert to radians
    const baseRadius = sunDistance * Math.tan(sunAngularSize / 2); // ≈ 4.65
    const sunRadius = baseRadius * (visualPerceptionEnabled ? SUN_MOON_MULTIPLIER : 1);
    const sunGeometry = new THREE.SphereGeometry(sunRadius, 32, 32);
    const sunMaterial = new THREE.MeshBasicMaterial({ 
        color: 0xffff00,
        emissive: 0xffff00,
        fog: false
    });
    sunMesh = new THREE.Mesh(sunGeometry, sunMaterial);
    // Initialize sun at a default position (will be updated by updateSunPosition)
    sunMesh.position.set(0, 500, -500); // Default position in sky
    scene.add(sunMesh);

    // Directional light for sun shadows
    sunLight = new THREE.DirectionalLight(0xffffff, 1.5);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 4096;
    sunLight.shadow.mapSize.height = 4096;
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 400;
    sunLight.shadow.camera.left = -70;
    sunLight.shadow.camera.right = 70;
    sunLight.shadow.camera.top = 70;
    sunLight.shadow.camera.bottom = -70;
    sunLight.shadow.bias = -0.0004;
    if ('normalBias' in sunLight.shadow) {
        sunLight.shadow.normalBias = 0.02;
    }
    // Initialize light at default position (closer than sun mesh for better shadows)
    sunLight.position.set(0, 100, -100);
    sunLight.target.position.set(0, 0, 0);
    scene.add(sunLight.target);
    scene.add(sunLight);
    
    // Add ambient light for softer shadows
    const ambientLight = new THREE.AmbientLight(0x404040, 0.22);
    ambientLight.name = 'ambientLight';
    scene.add(ambientLight);
}

// Create moon
// Store current moon phase for rendering
let currentMoonPhase = 0.5;
let currentMoonFraction = 1;

function createMoon() {
    // Moon sized for correct angular diameter
    // Angular size: 0.518 degrees (similar to sun), distance: 800 units
    // radius = distance * tan(angular_size / 2)
    const moonDistance = 800;
    const moonAngularSize = 0.518 * Math.PI / 180; // Convert to radians
    const baseRadius = moonDistance * Math.tan(moonAngularSize / 2); // ≈ 3.62
    const moonRadius = baseRadius * (visualPerceptionEnabled ? SUN_MOON_MULTIPLIER : 1);
    const moonGeometry = new THREE.SphereGeometry(moonRadius, 32, 32);
    
    // Create moon texture with phase
    const moonTexture = createMoonPhaseTexture(currentMoonPhase);
    const moonMaterial = new THREE.MeshBasicMaterial({ 
        map: moonTexture,
        transparent: true,
        fog: false
    });
    moonMesh = new THREE.Mesh(moonGeometry, moonMaterial);
    moonMesh.visible = false; // Hidden during day
    scene.add(moonMesh);
}

// Create a texture showing the moon phase
function createMoonPhaseTexture(phase) {
    const canvas = document.createElement('canvas');
    const size = 128;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    
    const centerX = size / 2;
    const centerY = size / 2;
    const radius = size / 2 - 2;
    
    // Draw the full moon (light side)
    ctx.fillStyle = '#ffffee';
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fill();
    
    // Add some subtle crater details
    ctx.fillStyle = 'rgba(200, 200, 190, 0.3)';
    ctx.beginPath();
    ctx.arc(centerX - radius * 0.3, centerY - radius * 0.2, radius * 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(centerX + radius * 0.2, centerY + radius * 0.3, radius * 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(centerX + radius * 0.4, centerY - radius * 0.1, radius * 0.08, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw the shadow based on phase
    // Phase: 0 = new moon (all dark), 0.5 = full moon (all lit)
    // 0-0.5: waxing (shadow on left, shrinking)
    // 0.5-1: waning (shadow on right, growing)
    
    ctx.fillStyle = '#111115';
    
    if (phase < 0.5) {
        // Waxing: shadow on the left side
        // At phase 0: full shadow, at phase 0.5: no shadow
        const shadowPhase = 1 - (phase * 2); // 1 at new moon, 0 at full moon
        
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, Math.PI * 0.5, Math.PI * 1.5); // Left semicircle
        
        if (shadowPhase < 1) {
            // Draw ellipse to create crescent effect
            const ellipseWidth = radius * (1 - shadowPhase * 2);
            ctx.ellipse(centerX, centerY, Math.abs(ellipseWidth), radius, 0, Math.PI * 1.5, Math.PI * 0.5, shadowPhase > 0.5);
        }
        ctx.fill();
    } else {
        // Waning: shadow on the right side  
        // At phase 0.5: no shadow, at phase 1: full shadow
        const shadowPhase = (phase - 0.5) * 2; // 0 at full moon, 1 at new moon
        
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, -Math.PI * 0.5, Math.PI * 0.5); // Right semicircle
        
        if (shadowPhase < 1) {
            // Draw ellipse to create crescent effect
            const ellipseWidth = radius * (1 - shadowPhase * 2);
            ctx.ellipse(centerX, centerY, Math.abs(ellipseWidth), radius, 0, Math.PI * 0.5, -Math.PI * 0.5, shadowPhase > 0.5);
        }
        ctx.fill();
    }
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
}

// Update moon phase texture
function updateMoonPhase(phase, fraction) {
    currentMoonPhase = phase;
    currentMoonFraction = fraction;
    
    if (moonMesh && moonMesh.material) {
        const newTexture = createMoonPhaseTexture(phase);
        if (moonMesh.material.map) {
            moonMesh.material.map.dispose();
        }
        moonMesh.material.map = newTexture;
        moonMesh.material.needsUpdate = true;
    }
}

// Create a glow sprite for a star
function createStarGlow(magnitude) {
    const canvas = document.createElement('canvas');
    const size = 64;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    
    // Create radial gradient for glow effect
    const gradient = ctx.createRadialGradient(size/2, size/2, 0, size/2, size/2, size/2);
    
    // Brightness based on magnitude (lower mag = brighter)
    const brightness = Math.max(0.3, 1 - magnitude * 0.15);
    
    gradient.addColorStop(0, `rgba(255, 255, 255, ${brightness})`);
    gradient.addColorStop(0.1, `rgba(200, 220, 255, ${brightness * 0.7})`);
    gradient.addColorStop(0.3, `rgba(150, 180, 255, ${brightness * 0.3})`);
    gradient.addColorStop(0.6, `rgba(100, 150, 255, ${brightness * 0.1})`);
    gradient.addColorStop(1, 'rgba(50, 100, 200, 0)');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    
    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });
    
    const sprite = new THREE.Sprite(material);
    // Size based on magnitude (brighter stars have larger glow)
    const glowSize = Math.max(8, 25 - magnitude * 6);
    sprite.scale.set(glowSize, glowSize, 1);
    
    return sprite;
}

// Create stars and planets group
function createCelestialObjects() {
    celestialGroup = new THREE.Group();
    celestialGroup.visible = false; // Hidden during day
    
    // Create star meshes
    brightestStars.forEach((star, index) => {
        const [name, ra, dec, mag] = star;
        
        // Create a group for the star point and its glow
        const starGroup = new THREE.Group();
        starGroup.name = name;
        starGroup.userData = { ra, dec, type: 'star', magnitude: mag };
        
        // Star point - small bright core
        const baseSize = Math.max(0.3, 1.5 - mag * 0.3);
        const pointSize = baseSize * (visualPerceptionEnabled ? STAR_MULTIPLIER : 1);
        const starGeometry = new THREE.SphereGeometry(pointSize, 8, 8);
        const starMaterial = new THREE.MeshBasicMaterial({ 
            color: 0xffffff,
            fog: false
        });
        const starPoint = new THREE.Mesh(starGeometry, starMaterial);
        starPoint.userData = { isStarCore: true };
        starGroup.add(starPoint);
        
        // Glow/haze effect using a sprite
        if (visualPerceptionEnabled) {
            const glowSprite = createStarGlow(mag);
            glowSprite.userData = { isStarGlow: true };
            starGroup.add(glowSprite);
        }
        
        celestialGroup.add(starGroup);
    });
    
    // Create planet meshes (approximate positions)
    const planets = [
        { name: 'Venus', color: 0xffffcc, size: 2 },
        { name: 'Mars', color: 0xff6644, size: 1.5 },
        { name: 'Jupiter', color: 0xffddaa, size: 2.5 },
        { name: 'Saturn', color: 0xffffaa, size: 2 }
    ];
    
    planets.forEach(planet => {
        const planetSize = planet.size * (visualPerceptionEnabled ? PLANET_MULTIPLIER : 1);
        const planetGeometry = new THREE.SphereGeometry(planetSize, 16, 16);
        const planetMaterial = new THREE.MeshBasicMaterial({ color: planet.color, fog: false });
        const planetMesh = new THREE.Mesh(planetGeometry, planetMaterial);
        planetMesh.name = planet.name;
        planetMesh.userData = { type: 'planet' };
        planetMesh.visible = false; // Will be shown when above horizon
        planetMeshes[planet.name] = planetMesh;
        celestialGroup.add(planetMesh);
    });
    
    scene.add(celestialGroup);
}

// Convert Right Ascension and Declination to Altitude and Azimuth
function raDecToAltAz(ra, dec, date, lat, lon) {
    // Convert RA from hours to degrees
    const raD = ra * 15;
    
    // Calculate Local Sidereal Time
    const jd = getJulianDate(date);
    const t = (jd - 2451545.0) / 36525;
    let lst = 280.46061837 + 360.98564736629 * (jd - 2451545.0) + 
              0.000387933 * t * t - t * t * t / 38710000;
    lst = lst + lon;
    lst = ((lst % 360) + 360) % 360;
    
    // Hour Angle
    let ha = lst - raD;
    ha = ((ha % 360) + 360) % 360;
    const haRad = ha * Math.PI / 180;
    const decRad = dec * Math.PI / 180;
    const latRad = lat * Math.PI / 180;
    
    // Calculate altitude
    const sinAlt = Math.sin(decRad) * Math.sin(latRad) + 
                   Math.cos(decRad) * Math.cos(latRad) * Math.cos(haRad);
    const altitude = Math.asin(sinAlt);
    
    // Calculate azimuth
    const cosAz = (Math.sin(decRad) - Math.sin(altitude) * Math.sin(latRad)) / 
                  (Math.cos(altitude) * Math.cos(latRad));
    let azimuth = Math.acos(Math.max(-1, Math.min(1, cosAz)));
    
    if (Math.sin(haRad) > 0) {
        azimuth = 2 * Math.PI - azimuth;
    }
    
    return { altitude, azimuth };
}

// Get Julian Date
function getJulianDate(date) {
    const y = date.getUTCFullYear();
    const m = date.getUTCMonth() + 1;
    const d = date.getUTCDate() + date.getUTCHours() / 24 + 
              date.getUTCMinutes() / 1440 + date.getUTCSeconds() / 86400;
    
    let jy = y;
    let jm = m;
    if (m <= 2) {
        jy = y - 1;
        jm = m + 12;
    }
    
    const a = Math.floor(jy / 100);
    const b = 2 - a + Math.floor(a / 4);
    
    return Math.floor(365.25 * (jy + 4716)) + 
           Math.floor(30.6001 * (jm + 1)) + d + b - 1524.5;
}

// Update sky color based on sun altitude
function updateSkyColor(sunAltitude) {
    const altDeg = sunAltitude * 180 / Math.PI;
    
    let skyColor;
    if (altDeg > 10) {
        // Daytime - blue sky
        skyColor = new THREE.Color(0x87CEEB);
    } else if (altDeg > 0) {
        // Sunset/sunrise - orange to blue gradient
        const t = altDeg / 10;
        skyColor = new THREE.Color().lerpColors(
            new THREE.Color(0xff7744), 
            new THREE.Color(0x87CEEB), 
            t
        );
    } else if (altDeg > -6) {
        // Civil twilight - dark blue
        const t = (altDeg + 6) / 6;
        skyColor = new THREE.Color().lerpColors(
            new THREE.Color(0x1a1a3a), 
            new THREE.Color(0xff7744), 
            t
        );
    } else if (altDeg > -12) {
        // Nautical twilight
        const t = (altDeg + 12) / 6;
        skyColor = new THREE.Color().lerpColors(
            new THREE.Color(0x0a0a1a), 
            new THREE.Color(0x1a1a3a), 
            t
        );
    } else {
        // Night - black
        skyColor = new THREE.Color(0x0a0a1a);
    }
    
    scene.background = skyColor;

    if (scene.fog) {
        scene.fog.color.copy(skyColor).lerp(new THREE.Color(0x9aa6ab), altDeg > 0 ? 0.4 : 0.15);
    }

    const hemi = scene.getObjectByName('hemisphereLight');
    if (hemi) {
        hemi.color.copy(skyColor);
        hemi.intensity = altDeg > 0 ? 0.42 : 0.06;
    }

    if (sunLight) {
        const warm = new THREE.Color(0xfff1d6);
        const low = new THREE.Color(0xff7a3c);
        if (altDeg >= 8) {
            sunLight.color.copy(warm);
            sunLight.intensity = 1.2;
        } else if (altDeg > 0) {
            sunLight.color.copy(low).lerp(warm, altDeg / 8);
            sunLight.intensity = 0.7 + 0.5 * (altDeg / 8);
        } else {
            sunLight.color.set(0x223044);
            sunLight.intensity = 0.02;
        }
    }
    
    // Show/hide celestial objects based on sun altitude
    const isNight = altDeg < -6;
    if (celestialGroup) celestialGroup.visible = isNight;
    if (moonMesh) moonMesh.visible = true; // Moon can be visible day or night
    
    // Adjust ambient light for night
    const ambientLight = scene.getObjectByName('ambientLight');
    if (ambientLight) {
        ambientLight.intensity = isNight ? 0.05 : 0.22;
    }
}

// Update moon position
function updateMoonPosition(date, lat, lon) {
    if (!moonMesh || typeof SunCalc === 'undefined') return;
    
    const moonPos = SunCalc.getMoonPosition(date, lat, lon);
    
    // Only show moon if above horizon
    if (moonPos.altitude < 0) {
        moonMesh.visible = false;
        return;
    }
    
    moonMesh.visible = true;
    
    // Convert to navigation azimuth (0 = North)
    let navAzimuth = moonPos.azimuth + Math.PI;
    if (navAzimuth > 2 * Math.PI) navAzimuth -= 2 * Math.PI;
    
    // Position moon
    const distance = 800;
    const x = distance * Math.cos(moonPos.altitude) * Math.sin(navAzimuth);
    const y = distance * Math.sin(moonPos.altitude);
    const z = -distance * Math.cos(moonPos.altitude) * Math.cos(navAzimuth);
    
    moonMesh.position.set(x, y, z);
    
    // Adjust moon brightness based on phase
    const moonIllum = SunCalc.getMoonIllumination(date);
    const brightness = 0.5 + moonIllum.fraction * 0.5;
    moonMesh.material.color.setRGB(brightness, brightness, brightness * 0.95);
}

// Update star positions
function updateStarPositions(date, lat, lon) {
    if (!celestialGroup) return;
    
    celestialGroup.children.forEach(obj => {
        if (obj.userData.type === 'star') {
            const { ra, dec } = obj.userData;
            const pos = raDecToAltAz(ra, dec, date, lat, lon);
            
            // Only show if above horizon
            if (pos.altitude < 0) {
                obj.visible = false;
                return;
            }
            
            obj.visible = true;
            
            // Position star
            const distance = 900;
            const x = distance * Math.cos(pos.altitude) * Math.sin(pos.azimuth);
            const y = distance * Math.sin(pos.altitude);
            const z = -distance * Math.cos(pos.altitude) * Math.cos(pos.azimuth);
            
            obj.position.set(x, y, z);
        }
    });
}

// Update planet positions (simplified - uses approximate positions)
function updatePlanetPositions(date, lat, lon) {
    if (!celestialGroup || typeof SunCalc === 'undefined') return;
    
    // Simplified planet positions based on approximate orbital periods
    // This is not astronomically accurate but gives reasonable positions
    const dayOfYear = Math.floor((date - new Date(date.getFullYear(), 0, 0)) / 86400000);
    const year = date.getFullYear();
    
    // Approximate Right Ascension for each planet (very simplified)
    const planetData = {
        'Venus': { ra: ((dayOfYear * 1.6 + year * 225) % 360) / 15, dec: 0 },
        'Mars': { ra: ((dayOfYear * 0.52 + year * 190) % 360) / 15, dec: 5 },
        'Jupiter': { ra: ((dayOfYear * 0.083 + year * 30) % 360) / 15, dec: -10 },
        'Saturn': { ra: ((dayOfYear * 0.033 + year * 12) % 360) / 15, dec: -15 }
    };
    
    Object.entries(planetMeshes).forEach(([name, mesh]) => {
        const data = planetData[name];
        if (!data) return;
        
        const pos = raDecToAltAz(data.ra, data.dec, date, lat, lon);
        
        // Only show if above horizon and it's night
        const sunAlt = sunAltitudeRad * 180 / Math.PI;
        if (pos.altitude < 0 || sunAlt > -6) {
            mesh.visible = false;
            return;
        }
        
        mesh.visible = true;
        
        const distance = 850;
        const x = distance * Math.cos(pos.altitude) * Math.sin(pos.azimuth);
        const y = distance * Math.sin(pos.altitude);
        const z = -distance * Math.cos(pos.altitude) * Math.cos(pos.azimuth);
        
        mesh.position.set(x, y, z);
    });
}

// Update sun position based on altitude and navigation azimuth
function updateSunPosition(altitudeRad, navAzimuthRad) {
    if (!sunMesh || !sunLight) {
        console.warn('Sun mesh or light not initialized');
        return;
    }
    
    // Validate inputs
    if (isNaN(altitudeRad) || isNaN(navAzimuthRad)) {
        console.warn('Invalid altitude or azimuth:', { altitudeRad, navAzimuthRad });
        return;
    }
    
    sunAltitudeRad = altitudeRad;
    
    // navAzimuthRad is already in navigation format (0 = North, clockwise positive)
    let navAzimuth = navAzimuthRad;
    if (navAzimuth < 0) navAzimuth += 2 * Math.PI;
    
    sunAzimuthDeg = navAzimuth * (180 / Math.PI);
    lastNavAzimuth = navAzimuth;
    
    // Calculate sun position
    // Coordinate system: North = -Z, East = +X, Up = +Y
    // For navigation azimuth: 0°=North, 90°=East, 180°=South, 270°=West
    // Must match compass formula: x = r*sin(angle), z = -r*cos(angle)
    const distance = 1000; // Distance from origin
    const x = distance * Math.cos(altitudeRad) * Math.sin(navAzimuth);
    const y = distance * Math.sin(altitudeRad);
    const z = -distance * Math.cos(altitudeRad) * Math.cos(navAzimuth);
    
    // Debug logging
    console.log('Updating sun position:', {
        altitudeRad: altitudeRad.toFixed(4),
        altitudeDeg: (altitudeRad * 180 / Math.PI).toFixed(2),
        navAzimuthRad: navAzimuthRad.toFixed(4),
        navAzimuthDeg: sunAzimuthDeg.toFixed(2),
        position: { x: x.toFixed(2), y: y.toFixed(2), z: z.toFixed(2) },
        distance: distance
    });
    
    // Validate calculated position
    if (isNaN(x) || isNaN(y) || isNaN(z)) {
        console.error('Invalid sun position calculated:', { x, y, z });
        return;
    }
    
    // Position sun mesh (far away for visual appearance)
    sunMesh.position.set(x, y, z);
    
    // Position light closer for proper shadow rendering
    // Use same direction but at a closer distance
    const lightDistance = 100;
    const lightX = lightDistance * Math.cos(altitudeRad) * Math.sin(navAzimuth);
    const lightY = Math.max(lightDistance * Math.sin(altitudeRad), 10); // Keep light above ground
    const lightZ = -lightDistance * Math.cos(altitudeRad) * Math.cos(navAzimuth);
    
    sunLight.position.set(lightX, lightY, lightZ);
    sunLight.target.position.set(0, 0, 0);
    sunLight.target.updateMatrixWorld();
    
    // Update shadow camera to follow the light
    sunLight.shadow.camera.updateProjectionMatrix();
    
    // Update shadow plane position and rotation
    updateShadow(altitudeRad, navAzimuth);
    
    // Update sun azimuth label
    updateSunAzimuthLabel(navAzimuth);
    
    // Position camera to look at sun initially (only on first update)
    // Camera should be 2m above ground, 2m back from the stick (at origin), facing the sun
    if (camera && !initialCameraSet) {
        // Stick is at origin (0, 0, 0)
        // Camera should be 2m back from stick in the direction opposite to the sun
        const backDistance = 2; // 2 meters back from stick
        
        // Calculate normalized horizontal direction vector from stick to sun
        const horizontalDist = Math.sqrt(x * x + z * z);
        if (horizontalDist > 0) {
            const dirX = x / horizontalDist;
            const dirZ = z / horizontalDist;
            
            // Position camera 2m back from stick (opposite direction from sun), 2m above ground
            const cameraX = 0 - (dirX * backDistance);
            const cameraY = 2; // 2m above ground
            const cameraZ = 0 - (dirZ * backDistance);
            
            camera.position.set(cameraX, cameraY, cameraZ);
        }
        
        // Set orbit target to the ORIGIN (stick position), not the sun
        // Set target in front of camera for first-person rotation
        if (controls) {
            const lookDir = new THREE.Vector3(0, 0, -1);
            lookDir.applyQuaternion(camera.quaternion);
            controls.target.copy(camera.position).add(lookDir.multiplyScalar(0.1));
            controls.update();
        }
        
        initialCameraSet = true;
        console.log('Camera positioned initially, orbiting around origin');
    }
    // Note: Camera position is NOT updated on subsequent sun position changes
    
    // Update sky color based on sun altitude
    updateSkyColor(altitudeRad);
    
    // Update moon and celestial objects
    if (currentDate) {
        updateMoonPosition(currentDate, currentLat, currentLon);
        updateStarPositions(currentDate, currentLat, currentLon);
        updatePlanetPositions(currentDate, currentLat, currentLon);
    }
}

// Update shadow position based on sun
function updateShadow(altitudeRad, navAzimuth) {
    if (!stickGroup) return;
    
    const shadowPlane = stickGroup.getObjectByName('shadowPlane');
    if (!shadowPlane) return;
    
    // Calculate shadow based on sun position
    // Shadow extends in the direction OPPOSITE to the sun
    // Shadow length = stick height / tan(altitude)
    if (altitudeRad > 0.01) { // Sun must be above horizon
        const stickHeight = 1;
        const shadowLength = Math.min(stickHeight / Math.tan(altitudeRad), 30); // Cap at 30m
        
        // Calculate sun's ground direction (same formula as sun position, but on ground)
        // Sun: x = sin(navAzimuth), z = -cos(navAzimuth)
        const sunDirX = Math.sin(navAzimuth);
        const sunDirZ = -Math.cos(navAzimuth);
        
        // Shadow points opposite to sun
        const shadowDirX = -sunDirX;
        const shadowDirZ = -sunDirZ;
        
        // Calculate the rotation angle using atan2
        // The plane after x-rotation extends along -Z (North)
        // We need to rotate it to point toward (shadowDirX, shadowDirZ)
        // atan2(x, -z) gives the angle from North in Three.js coordinates
        const rotationAngle = Math.atan2(shadowDirX, -shadowDirZ);
        
        shadowPlane.visible = true;
        
        // Shadow starts at stick base (0, 0, 0) - geometry already translated
        // Position at stick base (y slightly above ground)
        shadowPlane.position.set(0, 0.03, 0);
        
        // Scale: length matches shadow length (Y axis of geometry)
        shadowPlane.scale.set(1, shadowLength, 1);
        
        // Apply rotations
        // After rotation.x = -π/2, the local Z axis becomes the global Y (up) axis
        // So we rotate around local Z to spin the shadow on the ground
        shadowPlane.rotation.x = -Math.PI / 2; // Lay flat on ground
        shadowPlane.rotation.y = 0;
        shadowPlane.rotation.z = -rotationAngle; // Spin on ground (negative because local Z points up)
    } else {
        shadowPlane.visible = false;
    }
}

// Update sun azimuth label on ground
function updateSunAzimuthLabel(navAzimuth) {
    // Remove existing label if any
    const existingLabel = scene.getObjectByName('sunAzimuthLabel');
    if (existingLabel) {
        scene.remove(existingLabel);
    }

    if (!surveyMarksVisible) return;
    
    // Create label
    const labelDistance = 30;
    const labelX = labelDistance * Math.sin(navAzimuth);
    const labelZ = -labelDistance * Math.cos(navAzimuth);
    
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.width = 256;
    canvas.height = 64;
    context.fillStyle = '#ff6600';
    context.font = 'Bold 32px Arial';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(sunAzimuthDeg.toFixed(1) + '°', 128, 32);
    
    const texture = new THREE.CanvasTexture(canvas);
    const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
    const sprite = new THREE.Sprite(spriteMaterial);
    sprite.name = 'sunAzimuthLabel';
    sprite.scale.set(6, 1.5, 1);
    sprite.position.set(labelX, 1, labelZ);
    scene.add(sprite);
}

// Update grid labels when coordinates change
function updateGridLabels(lat, lon) {
    currentLat = lat;
    currentLon = lon;
    
    // Remove old grid and create new one
    if (gridGroup) {
        scene.remove(gridGroup);
    }
    createGrid();
}

// Handle window resize
function onWindowResize() {
    if (!camera || !renderer) return;
    
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    
    // Handle flying controls
    if (camera) {
        updateCameraPosition();
    }
    
    if (controls && controls.enabled) {
        controls.update();
    }
    
    if (renderer && scene && camera) {
        renderer.render(scene, camera);
    }
}

// Update camera position based on keyboard input
function updateCameraPosition() {
    if (!camera || !controls) return;
    
    // Get camera's forward and right directions (on the horizontal plane)
    const forward = new THREE.Vector3();
    camera.getWorldDirection(forward);
    forward.y = 0; // Keep movement horizontal
    forward.normalize();
    
    const right = new THREE.Vector3();
    right.crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
    
    // Calculate movement
    const movement = new THREE.Vector3();
    
    // Forward/Backward (W/S)
    if (keysPressed.w) {
        movement.add(forward.clone().multiplyScalar(flySpeed));
    }
    if (keysPressed.s) {
        movement.add(forward.clone().multiplyScalar(-flySpeed));
    }
    
    // Left/Right strafe (A/D)
    if (keysPressed.a) {
        movement.add(right.clone().multiplyScalar(-flySpeed));
    }
    if (keysPressed.d) {
        movement.add(right.clone().multiplyScalar(flySpeed));
    }
    
    // Up/Down (Space/C)
    if (keysPressed.space) {
        movement.y += flySpeed;
    }
    if (keysPressed.c) {
        movement.y -= flySpeed;
    }
    
    // Apply movement to camera and update target to stay in front
    if (movement.length() > 0) {
        camera.position.add(movement);
        // Keep target slightly in front of camera
        const lookDir = new THREE.Vector3(0, 0, -1);
        lookDir.applyQuaternion(camera.quaternion);
        controls.target.copy(camera.position).add(lookDir.multiplyScalar(0.1));
    }
}

// Initialize scene when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    // Listen for sun position updates from main script (register immediately)
    window.addEventListener('sunPositionUpdated', function(event) {
        const { altitudeRad, navAzimuthRad, latitude, longitude, date, moonPhase, moonFraction } = event.detail;
        // Only update if scene is initialized
        if (scene && sunMesh && sunLight) {
            // Store current values for celestial calculations
            currentDate = date;
            currentLat = latitude;
            currentLon = longitude;
            
            updateSunPosition(altitudeRad, navAzimuthRad);
            updateGridLabels(latitude, longitude);
            
            // Update moon phase if data is available
            if (moonPhase !== undefined && moonFraction !== undefined) {
                updateMoonPhase(moonPhase, moonFraction);
            }
        }
    });
    
    // Wait a bit for the container to be ready, then initialize scene
    setTimeout(() => {
        init3DScene();
        
        // After scene is ready, request a sun position update by triggering recalculation
        // This ensures the sun is positioned correctly even if the first event was missed
        window.dispatchEvent(new Event('scene3dReady'));
    }, 100);
});

