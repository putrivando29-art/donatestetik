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
  glaze3d: string
  light: string
  /** Warna topping 3D (bukan teks). */
  toppings: string[]
}

export const flavors: Flavor[] = [
  {
    id: 'chocolate',
    index: '01',
    name: 'Belgian Dark Melt',
    short: 'Dark Melt',
    note: 'Ganache cokelat Belgia 70% yang lumer di atas brioche mentega, ditabur serpihan cokelat sangrai.',
    notes: ['Kakao 70%', 'Brioche mentega', 'Serpihan cokelat'],
    price: 32000,
    heroBg: '#F2DFCE',
    melt: '#3B1F14',
    cta: '#6B2F1A',
    ctaHover: '#4E2010',
    text: '#1E120C',
    glaze3d: '#3B1F14',
    light: '#F4C382',
    toppings: ['#24130B', '#4A2716', '#6B3D22', '#E9D6BD'],
  },
  {
    id: 'berry',
    index: '02',
    name: 'Raspberry Glaze',
    short: 'Raspberry',
    note: 'Glasir raspberry asam-manis dengan potongan stroberi kering beku yang renyah di setiap gigitan.',
    notes: ['Raspberry', 'Stroberi kering beku', 'Vanila'],
    price: 30000,
    heroBg: '#FADFE6',
    melt: '#D95376',
    cta: '#B2284B',
    ctaHover: '#8F1E3B',
    text: '#1E120C',
    glaze3d: '#D95376',
    light: '#FFB3C6',
    toppings: ['#A3213F', '#C83A57', '#E7A0B1'],
  },
  {
    id: 'matcha',
    index: '03',
    name: 'Kyoto Matcha',
    short: 'Matcha',
    note: 'Matcha upacara Kyoto yang pahit lembut, dipadu krim cokelat putih dan remah pistachio.',
    notes: ['Matcha Kyoto', 'Cokelat putih', 'Pistachio'],
    price: 34000,
    heroBg: '#E2F0E4',
    melt: '#4F7D55',
    cta: '#2D5A36',
    ctaHover: '#21452A',
    text: '#162B1B',
    glaze3d: '#4F7D55',
    light: '#B7DFBA',
    toppings: ['#5F8A35', '#86A94A', '#A8B86A', '#9C7A4E'],
  },
  {
    id: 'caramel',
    index: '04',
    name: 'Salted Caramel',
    short: 'Caramel',
    note: 'Karamel mentega yang dimasak perlahan, ditutup kristal garam laut untuk akhir rasa yang gurih.',
    notes: ['Karamel mentega', 'Garam laut', 'Gula aren'],
    price: 31000,
    heroBg: '#FAE8D2',
    melt: '#C67229',
    cta: '#9E4B0C',
    ctaHover: '#7C3A08',
    text: '#1E120C',
    glaze3d: '#C67229',
    light: '#F7C98B',
    toppings: ['#FFFFFF', '#F5EEE4', '#EADFCF'],
  },
]

export const flavorById = Object.fromEntries(flavors.map((f) => [f.id, f])) as Record<FlavorId, Flavor>

export const boxSizes = [4, 6, 12] as const
export type BoxSize = (typeof boxSizes)[number]

export const boxLabel: Record<BoxSize, string> = { 4: 'Box of 4', 6: 'Box of 6', 12: 'Party Box 12' }

export const formatIDR = (n: number) => 'Rp' + n.toLocaleString('id-ID')

export const renderSrc = (id: FlavorId, view: 'top' | 'angle') => `/renders/${id}-${view}.webp`
