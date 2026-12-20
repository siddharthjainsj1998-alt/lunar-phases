/**
 * SELENE — Curated Selenographic Data, Named Full Moons, 2026 Events & Lunar History
 */

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const FULL_MOON_NAMES = [
  { month: 0, name: 'Wolf Moon', lore: 'Named for winter nights when wolves howled near snow-dusted villages.' },
  { month: 1, name: 'Snow Moon', lore: 'Honoring the deepest snowfalls of late winter across the Northern Hemisphere.' },
  { month: 2, name: 'Worm Moon', lore: 'As the soil thaws at the edge of spring, life stirs quietly beneath the ground.' },
  { month: 3, name: 'Pink Moon', lore: 'Inspired by early-blooming creeping phlox carpeting spring meadows in soft pink.' },
  { month: 4, name: 'Flower Moon', lore: 'Celebrating the lush burst of wildflowers under lengthening warm evenings.' },
  { month: 5, name: 'Strawberry Moon', lore: 'The short, sweet season when wild strawberries ripen beneath the summer sky.' },
  { month: 6, name: 'Buck Moon', lore: 'When young bucks grow new antlers in velvet as midsummer peaks.' },
  { month: 7, name: 'Sturgeon Moon', lore: 'Marking the abundance of giant lake sturgeon in North American waters.' },
  { month: 8, name: 'Harvest Moon', lore: 'The luminous amber moon closest to the autumn equinox that guided late harvests.' },
  { month: 9, name: 'Hunter’s Moon', lore: 'Rising low and bright shortly after sunset, casting long silver trails across fields.' },
  { month: 10, name: 'Beaver Moon', lore: 'As autumn frost settles in and beavers finish fortifying their winter lodges.' },
  { month: 11, name: 'Cold Moon', lore: 'The high, radiant December moon presiding over the longest nights of the year.' },
];

export const SPECIAL_EVENTS_2026 = {
  '2026-01-03': { badge: 'Supermoon', type: 'supermoon', label: 'Wolf Supermoon', note: 'First Full Moon supermoon of 2026 near lunar perigee.' },
  '2026-03-03': { badge: 'Total Eclipse', type: 'eclipse', label: 'Total Lunar Eclipse (Blood Moon)', note: 'The Moon passes fully into Earth’s umbra for nearly an hour, glowing copper-red.' },
  '2026-05-01': { badge: 'Flower Moon', type: 'full-special', label: 'Flower Moon', note: 'First of two full moons in May 2026.' },
  '2026-05-31': { badge: 'Blue Moon', type: 'bluemoon', label: 'Blue Micromoon', note: 'Second full moon in a single calendar month, coinciding near apogee.' },
  '2026-08-28': { badge: 'Partial Eclipse', type: 'eclipse', label: 'Partial Lunar Eclipse', note: 'A dramatic shadowed bite sweeps across the lunar disc in Earth’s umbra.' },
  '2026-11-24': { badge: 'Supermoon', type: 'supermoon', label: 'Beaver Supermoon', note: 'Bright perigee full moon appearing larger and more luminous than average.' },
  '2026-12-24': { badge: 'Peak Supermoon', type: 'supermoon', label: 'Cold Supermoon — Closest of 2026', note: 'Peaks Dec 24 UTC (Dec 23 evening in the Americas) — the closest and largest Full Moon of 2026!' },
};

export const EIGHT_PHASES_GUIDE = [
  {
    id: 'new',
    name: 'New Moon',
    elongation: 0,
    illumination: '0%',
    ageRange: 'Day 0',
    tagline: 'Hidden in the Sun’s glare',
    description: 'The Moon lies directly between Earth and the Sun. Its sunlit face turns away from us, leaving the sky velvety dark—the finest night of the month for stargazing and deep-sky photography.',
    selenophileNote: 'Look near the western horizon right after sunset on the following evening to hunt the razor-thin young crescent.',
  },
  {
    id: 'waxing-crescent',
    name: 'Waxing Crescent',
    elongation: 45,
    illumination: '1% – 49%',
    ageRange: 'Days 1–6',
    tagline: 'The silver sliver returns',
    description: 'A luminous arc emerges along the Moon’s western limb. Sunlight reflected from Earth illuminates the shadowy portion with a delicate bluish glow known as Earthshine, or "the old Moon in the new Moon’s arms."',
    selenophileNote: 'Best viewed in twilight when Mare Crisium and the eastern craters pop with sharp dramatic relief.',
  },
  {
    id: 'first-quarter',
    name: 'First Quarter',
    elongation: 90,
    illumination: '50%',
    ageRange: 'Day 7.4',
    tagline: 'Half lit, balanced in twilight',
    description: 'One-quarter of the way through its orbit around Earth, the Moon forms a 90° angle with the Sun and Earth. The terminator line slices cleanly across the center, revealing breathtaking mountain shadows.',
    selenophileNote: 'A favorite for telescopes: look along the terminator for the Apennine Mountains and the Lunar X optical illusion.',
  },
  {
    id: 'waxing-gibbous',
    name: 'Waxing Gibbous',
    elongation: 135,
    illumination: '51% – 99%',
    ageRange: 'Days 8–14',
    tagline: 'Swelling toward radiance',
    description: 'More than half of the near side gleams brightly. Rising in mid-afternoon and glowing late into the night, the swelling Moon illuminates crater walls across Oceanus Procellarum and Tycho.',
    selenophileNote: 'Watch the bright ray system of crater Copernicus come alive as the Sun climbs overhead.',
  },
  {
    id: 'full',
    name: 'Full Moon',
    elongation: 180,
    illumination: '100%',
    ageRange: 'Day 14.8',
    tagline: 'Opposite the Sun, completely unveiled',
    description: 'Earth rests between the Sun and the Moon, flooding the entire visible hemisphere with direct sunlight. Because of the opposition surge in lunar dust, a Full Moon shines far brighter than twice a quarter Moon.',
    selenophileNote: 'Catch moonrise just as the Sun sets—the low horizon glow gives it a warm amber halo and triggers the Moon Illusion.',
  },
  {
    id: 'waning-gibbous',
    name: 'Waning Gibbous',
    elongation: 225,
    illumination: '99% – 51%',
    ageRange: 'Days 15–21',
    tagline: 'Quiet after the peak',
    description: 'Gradually retreating from fullness, the Moon rises later each evening. Shadows return along the eastern rim, sculpting Mare Crisium and the Langrenus crater in crisp golden-silver contrast.',
    selenophileNote: 'Still bright in the pre-dawn sky—lovely to spot hanging above morning mist beside the rising Sun.',
  },
  {
    id: 'last-quarter',
    name: 'Last Quarter',
    elongation: 270,
    illumination: '50%',
    ageRange: 'Day 22.1',
    tagline: 'The dawn sentinel',
    description: 'Three-quarters through its synodic cycle, the opposite half glows cleanly. Rising near midnight and standing high at sunrise, it drifts across the morning blue sky like a translucent porcelain coin.',
    selenophileNote: 'Early risers see dramatic morning shadows carved across Tycho, Clavius, and the cratered southern highlands.',
  },
  {
    id: 'waning-crescent',
    name: 'Waning Crescent',
    elongation: 315,
    illumination: '49% – 1%',
    ageRange: 'Days 23–29',
    tagline: 'A fading whisper before dawn',
    description: 'The final fragile curve before the cycle resets. Hanging low in the eastern pre-dawn glow, Earthshine softly returns across the dark face before the Moon vanishes once more into solar light.',
    selenophileNote: 'Pair binoculars with the eastern sky 45 minutes before sunrise to catch planet conjunctions near the crescent.',
  },
];

/**
 * Notable Selenographic Features & Apollo Landing Sites (normalized disc coords x, y in -1..1)
 * x: -1 left (west as seen from N-hemisphere), +1 right (east)
 * y: -1 top (north), +1 bottom (south)
 */
export const LUNAR_LANDMARKS = [
  { name: 'Apollo 11', type: 'apollo', x: 0.36, y: 0.01, year: '1969', note: 'Sea of Tranquility — First human footsteps on the Moon (Armstrong & Aldrin).' },
  { name: 'Apollo 12', type: 'apollo', x: -0.44, y: 0.08, year: '1969', note: 'Ocean of Storms — Precision landing beside the Surveyor 3 probe.' },
  { name: 'Apollo 14', type: 'apollo', x: -0.22, y: 0.14, year: '1971', note: 'Fra Mauro Highlands — Ancient ejecta blanket samples returned to Earth.' },
  { name: 'Apollo 15', type: 'apollo', x: 0.06, y: -0.43, year: '1971', note: 'Hadley-Apennine — First Lunar Roving Vehicle drove through towering peaks.' },
  { name: 'Apollo 16', type: 'apollo', x: 0.28, y: 0.22, year: '1972', note: 'Descartes Highlands — Explored ancient bright volcanic highland terrain.' },
  { name: 'Apollo 17', type: 'apollo', x: 0.36, y: -0.40, year: '1972', note: 'Taurus-Littrow Valley — Final Apollo mission & longest lunar stay.' },
  { name: 'Tycho', type: 'crater', x: -0.10, y: 0.65, year: '108 Ma', note: 'Dramatic young impact crater with dazzling rays stretching over 1,500 km.' },
  { name: 'Copernicus', type: 'crater', x: -0.34, y: -0.18, year: '800 Ma', note: 'Iconic 93 km terraced crater with central peaks in Oceanus Procellarum.' },
  { name: 'Clavius', type: 'crater', x: -0.13, y: 0.85, year: '4 Ga', note: 'One of the largest craters on the near side (231 km) containing water ice traces.' },
  { name: 'Mare Crisium', type: 'mare', x: 0.78, y: -0.18, year: '3.8 Ga', note: 'The "Sea of Crises" — an isolated dark basalt plain framing the eastern limb.' },
  { name: 'Mare Imbrium', type: 'mare', x: -0.22, y: -0.52, year: '3.9 Ga', note: 'The "Sea of Showers" — vast 1,145 km ancient impact basin flooded with lava.' },
];

export const HISTORY_TIMELINE = [
  {
    era: '4.53 Billion Years Ago',
    title: 'A Violent Birth: The Giant Impact',
    subtitle: 'From wandering planetesimal to Earth’s twin',
    tag: 'Theia Collision',
    summary: 'In the chaotic early Solar System, a Mars-sized protoplanet named Theia struck young, molten proto-Earth at a glancing angle. The colossal collision vaporized mantle rock and hurled trillions of tons of glowing debris into orbit.',
    details: 'Isotopic fingerprints in Apollo moon rocks match Earth’s mantle almost identically—powerful proof that the Moon was forged from the shared flesh of early Earth and Theia. Without this glancing impact, Earth’s axial tilt and stable climate seasons would look utterly different.',
    metric: 'Impact speed: ~40,000 km/h',
  },
  {
    era: '4.50 Billion Years Ago',
    title: 'Ring of Fire & Rapid Accretion',
    subtitle: 'Grains of rock fusing into a glowing orb',
    tag: 'Accretion',
    summary: 'Within hours to months, the white-hot ring of pulverized silicate rock cooled slightly and began clumping together by gravity outside Earth’s Roche limit—birthing a blazing, magma-covered baby Moon just ~22,500 km away.',
    details: 'From early Earth’s surface, the newly formed Moon would have filled nearly 15 times more of the sky than it does today, glowing deep orange-red and churning colossal 100-meter tides across Earth’s steaming primeval oceans.',
    metric: 'Initial distance: ~22,500 km',
  },
  {
    era: '4.4 – 4.1 Billion Years Ago',
    title: 'The Lunar Magma Ocean',
    subtitle: 'Forging the pale highland crust',
    tag: 'Differentiation',
    summary: 'Wrapped in a global ocean of molten rock hundreds of kilometers deep, the Moon slowly cooled. Dense iron sank to form a compact metallic core, while lighter pale feldspar floated upward to crystallize into the bright highlands we see today.',
    details: 'Even before life took hold on Earth, the Moon’s crust solidified into ancient gray mountains—preserving a pristine geological time capsule that Earth’s tectonic plates and weather erased long ago.',
    metric: 'Magma ocean depth: ~500 km',
  },
  {
    era: '4.1 – 3.8 Billion Years Ago',
    title: 'Late Heavy Bombardment & Dark Maria',
    subtitle: 'Carving the iconic "face" of the Moon',
    tag: 'Volcanic Seas',
    summary: 'An intense wave of asteroids battered the young Moon, excavating colossal basins like Imbrium, Serenitatis, and Tranquillitatis. Soon after, vast volcanic eruptions flooded these basins with dark iron-rich basalt lava, hardening into the smooth dark "seas" (maria).',
    details: 'Early astronomers imagined those dark plains were actual oceans and named them Mare ("sea"). Because the near side’s crust is thinner than the far side’s, lava flooded primarily the face that greets us every night.',
    metric: 'Maria cover: ~16% of surface',
  },
  {
    era: '3.5 Billion Years Ago – Present',
    title: 'Tidal Locking & The Endless Drift',
    subtitle: 'Why one faithful face always watches Earth',
    tag: 'Tidal Lock',
    summary: 'Earth’s gravitational tug slowed the Moon’s rotation until its spin matched its orbit exactly: one lunar day equals one lunar month. Ever since, humanity has only ever seen the Near Side from the ground.',
    details: 'At the same time, ocean tidal friction gently transfers energy outward, pushing the Moon away from Earth at about 3.8 cm per year—roughly the rate your fingernails grow—and subtly lengthening Earth’s day over eons.',
    metric: 'Recession rate: +3.8 cm / year',
  },
  {
    era: 'Ancient History – 1968',
    title: 'Myths, Telescopes & First Sight of the Far Side',
    subtitle: 'From celestial calendars to the Space Age',
    tag: 'Discovery',
    summary: 'Every ancient culture tracked time by the Moon’s silver pulse. In 1609, Galileo sketched jagged lunar craters through a spyglass; in 1959, Luna 3 revealed the hidden Far Side for the first time in human history.',
    details: 'Then, in December 1968, Apollo 8 became the first crewed voyage to circle another world—capturing the immortal "Earthrise" photograph that transformed how humanity saw our fragile blue planet.',
    metric: 'First Far Side photo: Oct 1959',
  },
  {
    era: '1969 – 1972 & Future',
    title: 'Apollo Footprints & The Artemis Return',
    subtitle: 'Humanity’s next home among the stars',
    tag: 'Exploration',
    summary: 'Between 1969 and 1972, twelve astronauts walked on lunar dust and returned 382 kg of rocks that unlocked the Moon’s fiery origin story. Today, the Artemis program prepares to establish humanity’s first sustainable foothold at the icy South Pole.',
    details: 'Permanently shadowed craters near the lunar South Pole harbor ancient water ice—a lifeline for future explorers and a launchpad to Mars and deeper space.',
    metric: 'Moon rocks returned: 382 kg',
  },
];

export const SELENOPHILE_FACTS = [
  { label: 'Word Origin', value: 'Selenophile', detail: 'From Greek Selene (goddess of the Moon) + philos (lover).' },
  { label: 'Mean Distance', value: '384,400 km', detail: 'Roughly 30 Earth diameters lined side-by-side.' },
  { label: 'Synodic Month', value: '29.53 days', detail: 'Full phase-to-phase cycle as seen from Earth.' },
  { label: 'Sidereal Orbit', value: '27.32 days', detail: 'One complete revolution relative to distant stars.' },
  { label: 'Orbital Tilt', value: '5.14°', detail: 'Why we don’t get eclipses every single month.' },
  { label: 'Max Libration', value: '59% visible', detail: 'Gentle wobble lets us peek slightly past the edges.' },
];
