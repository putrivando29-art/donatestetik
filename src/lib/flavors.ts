export type FlavorId = 'chocolate' | 'berry' | 'matcha' | 'caramel'

export interface Flavor {
  id: FlavorId
  index: string
  name: string
  short: string
  note: string
  notes: string[]
  /** Harga dummy untuk demo (Rupiah). */
  price: number
  heroBg: string
  melt: string
  cta: string
  ctaHover: string
  text: string
  /** Warna glasir 3D = warna luberan SVG & latar seksi "Crafted to Melt". */
  glaze3d: string
  /** Teks di atas warna luberan (kontras >= 6:1, dihitung). */
  meltText: string
  meltBorder: string
  light: string
  toppingType: ToppingType
  /** Warna topping 3D (bukan teks). */
  toppings: string[]
}

export type ToppingType = 'shavings' | 'sprinkles' | 'pistachio' | 'biscoff'

export const flavors: Flavor[] = [
  {
    id: 'chocolate',
    index: '01',
    name: 'Belgian Dark Melt',
    short: 'Dark Melt',
    note: '70% Belgian chocolate ganache melting over buttery brioche, finished with chocolate shavings and golden crumbs.',
    notes: ['70% cacao', 'Butter brioche', 'Chocolate shavings'],
    price: 32000,
    heroBg: '#F2DFCE',
    melt: '#3B1F14',
    cta: '#6B2F1A',
    ctaHover: '#4E2010',
    text: '#1E120C',
    glaze3d: '#3B1F14',
    meltText: '#FAF3EB',
    meltBorder: 'rgba(250, 243, 235, 0.18)',
    light: '#F4C382',
    toppingType: 'shavings',
    toppings: ['#1E0E08', '#5C331F', '#F4C382'],
  },
  {
    id: 'berry',
    index: '02',
    name: 'Raspberry Glaze',
    short: 'Raspberry Pink',
    note: 'A sweet-tart pink raspberry glaze showered with crunchy rainbow sprinkles in every bite.',
    notes: ['Raspberry', 'Vanilla', 'Sprinkles'],
    price: 30000,
    heroBg: '#FADFE6',
    melt: '#F48FB1',
    cta: '#B2284B',
    ctaHover: '#8F1E3B',
    text: '#1E120C',
    glaze3d: '#F48FB1',
    meltText: '#2B0D18',
    meltBorder: 'rgba(43, 13, 24, 0.16)',
    light: '#FFB3C6',
    toppingType: 'sprinkles',
    toppings: ['#FFFFFF', '#FFE066', '#FF5C8A', '#7BDFF2', '#C9184A'],
  },
  {
    id: 'matcha',
    index: '03',
    name: 'Kyoto Matcha',
    short: 'Matcha',
    note: 'Gently bitter Kyoto ceremonial matcha with white chocolate cream and pistachio crumbs.',
    notes: ['Kyoto matcha', 'White chocolate', 'Pistachio'],
    price: 34000,
    heroBg: '#E2F0E4',
    melt: '#78B071',
    cta: '#2D5A36',
    ctaHover: '#21452A',
    text: '#162B1B',
    glaze3d: '#78B071',
    meltText: '#102412',
    meltBorder: 'rgba(16, 36, 18, 0.16)',
    light: '#B7DFBA',
    toppingType: 'pistachio',
    toppings: ['#95C66B', '#D9ED92', '#FFFDF7'],
  },
  {
    id: 'caramel',
    index: '04',
    name: 'Salted Caramel',
    short: 'Caramel',
    note: 'Slow-cooked butter caramel topped with caramel biscuit crumbs and flaky sea salt crystals.',
    notes: ['Butter caramel', 'Biscuit crumbs', 'Sea salt'],
    price: 31000,
    heroBg: '#FAE8D2',
    melt: '#E0913E',
    cta: '#9E4B0C',
    ctaHover: '#7C3A08',
    text: '#1E120C',
    glaze3d: '#E0913E',
    meltText: '#241306',
    meltBorder: 'rgba(36, 19, 6, 0.16)',
    light: '#F7C98B',
    toppingType: 'biscoff',
    toppings: ['#A45A2A', '#7F3F16', '#FFFFFF'],
  },
]

export const flavorById = Object.fromEntries(flavors.map((f) => [f.id, f])) as Record<FlavorId, Flavor>

export const boxSizes = [4, 6, 12] as const
export type BoxSize = (typeof boxSizes)[number]

export const boxLabel: Record<BoxSize, string> = { 4: 'Box of 4', 6: 'Box of 6', 12: 'Party Box 12' }

export const formatIDR = (n: number) => 'Rp' + n.toLocaleString('en-US')

export const renderSrc = (id: FlavorId, view: 'top' | 'angle') => `/renders/${id}-${view}.webp`
