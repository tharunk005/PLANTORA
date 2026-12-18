export const sizes = [
  { id: 'XS', label: 'XS (0.5 – 1 ft)', price: 499 },
  { id: 'S', label: 'S (1 – 2 ft)', price: 799 },
  { id: 'M', label: 'M (2 – 3 ft)', price: 1099 },
  { id: 'L', label: 'L (3 – 4 ft)', price: 1399 },
  { id: 'XL', label: 'XL (4 – 5 ft)', price: 1699 },
  { id: 'XXL', label: 'XXL (5 – 6+ ft)', price: 1999 },
]

export function getProductPrice(product, size) {
  return product.basePrice + size.price - sizes[0].price
}

export const potColors = [
  { name: 'Matte Cream', hex: '#EAE4D7' },
  { name: 'Terracotta Clay', hex: '#C67D63' },
  { name: 'Deep Charcoal', hex: '#2C2E2B' },
  { name: 'Botanical Sage', hex: '#8FA38F' },
  { name: 'Slate Blue', hex: '#7A8B99' },
  { name: 'Warm Sand', hex: '#D8C7B6' },
  { name: 'Dusty Rose', hex: '#C9A9A6' },
  { name: 'Espresso Brown', hex: '#4E3B31' },
  { name: 'Stone Grey', hex: '#A3A39E' },
  { name: 'Ivory White', hex: '#FAF8F5' },
]

export const products = [
  {
    id: 'cactus',
    slug: 'cactus',
    name: 'Cactus',
    image: '/plants/cactus.png',
    backdrop: '#EDE8DF',
    detailBackdrop: '#D8C7B640',
    petFriendly: false,
    basePrice: 499,
    description:
      'Sculptural and sun-loving, this architectural cactus brings quiet character to bright corners with almost no fuss.',
    care: [
      { title: 'Watering', text: 'Water thoroughly every 2–3 weeks in spring and summer, then let the soil dry completely. Reduce to every 4–6 weeks in winter.' },
      { title: 'Light', text: 'Give it 4–6 hours of direct light; a south- or west-facing window is ideal.' },
      { title: 'Soil & drainage', text: 'Use a fast-draining cactus mix amended with pumice or perlite, in a pot with a drainage hole.' },
      { title: 'Humidity & temperature', text: 'It prefers dry air and 18–30°C. Protect it from cold drafts and temperatures below 10°C.' },
      { title: 'Fertilizing', text: 'Use diluted cactus fertilizer monthly from spring to early autumn, and pause through winter.' },
      { title: 'Pruning & repotting', text: 'Remove damaged growth with clean gloves; repot every 2–3 years when roots fill the pot.' },
    ],
  },
  {
    id: 'echeveria',
    slug: 'echeveria',
    name: 'Echeveria',
    image: '/plants/echeveria.png',
    backdrop: '#D8C7B640',
    detailBackdrop: '#DFC8C440',
    petFriendly: true,
    basePrice: 499,
    description:
      'A graceful rosette of softly layered leaves, Echeveria brings a composed, sculptural calm to a sunny sill.',
    care: [
      { title: 'Watering', text: 'Water every 2–3 weeks only after the soil has dried fully; pour at the soil line and keep water out of the rosette.' },
      { title: 'Light', text: 'Choose a bright east- or south-facing window with gentle morning sun and plenty of indirect light.' },
      { title: 'Soil & drainage', text: 'Plant in a porous succulent mix with extra perlite or pumice and reliable drainage.' },
      { title: 'Humidity & temperature', text: 'Keep it in dry to average humidity at 18–27°C, away from cold glass and drafts.' },
      { title: 'Fertilizing', text: 'Feed once a month with diluted succulent fertilizer through spring and summer.' },
      { title: 'Pruning & repotting', text: 'Gently remove dry lower leaves; repot every 2 years or when the rosette outgrows its container.' },
    ],
  },
  {
    id: 'haworthia',
    slug: 'haworthia',
    name: 'Haworthia',
    image: '/plants/haworthia.png',
    backdrop: '#B8C8B840',
    detailBackdrop: '#B8C8B840',
    petFriendly: true,
    basePrice: 499,
    description:
      'Textural leaves and a measured silhouette make Haworthia an easy-care accent for softly lit rooms and desks.',
    care: [
      { title: 'Watering', text: 'Water every 2–3 weeks in the growing season after the mix dries, then water sparingly through winter.' },
      { title: 'Light', text: 'Set it in bright, filtered light near an east- or north-facing window; avoid hot midday sun.' },
      { title: 'Soil & drainage', text: 'Use an airy succulent mix with added pumice and a pot that drains freely.' },
      { title: 'Humidity & temperature', text: 'Average indoor humidity and 18–26°C suit it well; keep it clear of cold drafts.' },
      { title: 'Fertilizing', text: 'Apply a weak, balanced fertilizer every 4–6 weeks in spring and summer.' },
      { title: 'Pruning & repotting', text: 'Remove spent leaves and separate offsets as needed; refresh the pot every 2–3 years.' },
    ],
  },
  {
    id: 'grapto',
    slug: 'grapto',
    name: 'Grapto',
    image: '/plants/grapto.png',
    backdrop: '#CFCAD840',
    detailBackdrop: '#CFCAD840',
    petFriendly: false,
    basePrice: 499,
    description:
      'With a delicate, powder-soft rosette, Grapto adds a quietly distinctive botanical note to bright interiors.',
    care: [
      { title: 'Watering', text: 'Water every 2–3 weeks once the soil is completely dry; keep water off the leaves and reduce in winter.' },
      { title: 'Light', text: 'Provide at least 5 hours of bright light, ideally gentle morning sun from an east- or south-facing window.' },
      { title: 'Soil & drainage', text: 'Choose a gritty succulent blend with pumice or perlite and excellent drainage.' },
      { title: 'Humidity & temperature', text: 'Keep it in dry air around 18–29°C and protect it from frost and cold drafts.' },
      { title: 'Fertilizing', text: 'Feed monthly with a diluted balanced fertilizer during spring and summer growth.' },
      { title: 'Pruning & repotting', text: 'Trim leggy stems and root healthy cuttings; repot every 2–3 years or when root-bound.' },
    ],
  },
]
