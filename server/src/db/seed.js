import 'dotenv/config'
import { db } from './index.js'
import { products } from './schema.js'

const seedProducts = [
  {
    slug: 'cactus',
    name: 'Cactus',
    description: 'A sculptural, sun-loving form that brings quiet character to bright corners.',
    basePrice: 499,
    imageUrl: '/plants/cactus.png',
    petFriendly: false,
    stock: 25,
    backdropHex: '#D8C7B6',
    careTips: [
      { title: 'Watering', text: 'Water every 2–3 weeks in spring and summer after the soil dries; reduce to every 4–6 weeks in winter.' },
      { title: 'Light', text: 'Provide 4–6 hours of direct sun near a south- or west-facing window.' },
      { title: 'Soil', text: 'Use a fast-draining cactus mix amended with pumice or perlite.' },
      { title: 'Temperature', text: 'Keep between 18–30°C and protect from cold drafts and temperatures below 10°C.' },
      { title: 'Fertilizing', text: 'Feed monthly with diluted cactus fertilizer in spring and summer.' },
      { title: 'Repotting', text: 'Repot every 2–3 years in a container with drainage; remove damaged growth with protective gloves.' },
    ],
  },
  {
    slug: 'echeveria',
    name: 'Echeveria',
    description: 'A softly layered rosette with a composed silhouette for a bright, considered space.',
    basePrice: 499,
    imageUrl: '/plants/echeveria.png',
    petFriendly: true,
    stock: 20,
    backdropHex: '#DFC8C4',
    careTips: [
      { title: 'Watering', text: 'Water every 2–3 weeks only after the soil has dried fully; keep water out of the rosette.' },
      { title: 'Light', text: 'Choose a bright east- or south-facing window with gentle morning sun.' },
      { title: 'Soil', text: 'Plant in a porous succulent mix with extra perlite or pumice and reliable drainage.' },
      { title: 'Temperature', text: 'Keep around 18–27°C and away from cold glass and drafts.' },
      { title: 'Fertilizing', text: 'Feed monthly with diluted succulent fertilizer through spring and summer.' },
      { title: 'Repotting', text: 'Remove dry lower leaves and repot every 2 years or when roots fill the pot.' },
    ],
  },
  {
    slug: 'haworthia',
    name: 'Haworthia',
    description: 'Textural leaves and an easy-care silhouette for softly lit rooms, shelves, and desks.',
    basePrice: 499,
    imageUrl: '/plants/haworthia.png',
    petFriendly: true,
    stock: 18,
    backdropHex: '#B8C8B8',
    careTips: [
      { title: 'Watering', text: 'Water every 2–3 weeks in the growing season once the mix dries, then sparingly in winter.' },
      { title: 'Light', text: 'Place in bright filtered light near an east- or north-facing window; avoid hot midday sun.' },
      { title: 'Soil', text: 'Use an airy succulent mix with added pumice and free drainage.' },
      { title: 'Temperature', text: 'Average indoor humidity and 18–26°C suit it well; keep away from cold drafts.' },
      { title: 'Fertilizing', text: 'Apply weak balanced fertilizer every 4–6 weeks in spring and summer.' },
      { title: 'Repotting', text: 'Separate offsets when needed and refresh the pot every 2–3 years.' },
    ],
  },
  {
    slug: 'grapto',
    name: 'Grapto',
    description: 'A powder-soft rosette that adds a quietly distinctive note to bright interiors.',
    basePrice: 499,
    imageUrl: '/plants/grapto.png',
    petFriendly: false,
    stock: 15,
    backdropHex: '#CFCAD8',
    careTips: [
      { title: 'Watering', text: 'Water every 2–3 weeks once the soil is completely dry; reduce frequency in winter.' },
      { title: 'Light', text: 'Provide at least 5 hours of bright light, ideally gentle morning sun.' },
      { title: 'Soil', text: 'Choose a gritty succulent blend with pumice or perlite and excellent drainage.' },
      { title: 'Temperature', text: 'Keep around 18–29°C and protect from frost and cold drafts.' },
      { title: 'Fertilizing', text: 'Feed monthly with diluted balanced fertilizer during spring and summer growth.' },
      { title: 'Repotting', text: 'Trim leggy stems and repot every 2–3 years or when root-bound.' },
    ],
  },
]

try {
  await db.insert(products).values(seedProducts).onConflictDoNothing({ target: products.slug })
  console.log('Plantora products seeded.')
} catch (error) {
  console.error('Plantora product seed failed:', error instanceof Error ? error.message : 'Unknown error')
  process.exitCode = 1
}
