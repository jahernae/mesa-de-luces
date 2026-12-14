import type { FixtureType } from '../model/types'

export interface CatalogItem {
  key: FixtureType
  /** Nombre corto para la lista de focos. */
  short: string
  name: string
  category: string
  beam: number
  intensity: number
  color: string
  zones: string[]
  description: string
}

const c = (
  key: string,
  short: string,
  name: string,
  category: string,
  beam: number,
  intensity: number,
  color: string,
  zones: string[],
  description: string,
): CatalogItem => ({ key, short, name, category, beam, intensity, color, zones, description })

export const CATALOG: readonly CatalogItem[] = [
  c(
    'fresnel',
    'Fresnel',
    'Proyector Fresnel',
    'Convencionales',
    25,
    80,
    '#ffd9a0',
    ['foh', 'vara', 'lateral'],
    'Luz suave de bordes difusos y haz regulable. El clásico de teatro.',
  ),
  c(
    'pc',
    'PC',
    'Proyector PC (plano convexo)',
    'Convencionales',
    20,
    80,
    '#ffe2b0',
    ['foh', 'vara', 'lateral'],
    'Haz más marcado que el Fresnel, con bordes algo suaves.',
  ),
  c(
    'perfil',
    'Perfil',
    'Recorte / perfil (ERS)',
    'Convencionales',
    14,
    85,
    '#fff0d0',
    ['foh', 'vara', 'lateral'],
    'Haz nítido con cuchillas y gobos para luz de precisión.',
  ),
  c(
    'par64',
    'PAR64',
    'PAR 64',
    'Convencionales',
    12,
    85,
    '#ffd9a0',
    ['vara', 'lateral', 'suelo'],
    'Haz potente y ovalado; muy usado en contras y efectos.',
  ),
  c(
    'blinder',
    'Blinder',
    'Blinder (molefay)',
    'Convencionales',
    50,
    100,
    '#fff0c0',
    ['foh', 'vara'],
    'Bloque de lámparas para deslumbrar o dar golpes de luz.',
  ),
  c(
    'asim',
    'Bañador',
    'Bañador asimétrico',
    'Cicloramas y fondos',
    45,
    70,
    '#ffffff',
    ['vara', 'cicl'],
    'Reparte la luz de forma pareja sobre el ciclorama.',
  ),
  c(
    'pano',
    'Panorama',
    'Panorama / cuarzo',
    'Cicloramas y fondos',
    55,
    70,
    '#fff4e0',
    ['cicl', 'suelo', 'vara'],
    'Foco de lavado amplio, también desde el suelo.',
  ),
  c(
    'ledcyc',
    'Bañador LED',
    'Bañador LED de ciclorama',
    'Cicloramas y fondos',
    45,
    70,
    '#4a7bff',
    ['vara', 'cicl'],
    'Color RGBW para cicloramas, sin filtros.',
  ),
  c(
    'ledbar',
    'Barra LED',
    'Barra LED / batten',
    'Cicloramas y fondos',
    40,
    60,
    '#ffffff',
    ['vara', 'suelo', 'cicl'],
    'Lavados de color desde varas o a ras de suelo.',
  ),
  c(
    'ledpar',
    'PAR LED',
    'PAR LED RGBW',
    'LED',
    22,
    80,
    '#ffffff',
    ['vara', 'lateral', 'suelo'],
    'Mezcla de colores sin filtros y bajo consumo.',
  ),
  c(
    'ledfres',
    'Fresnel LED',
    'Fresnel LED',
    'LED',
    25,
    80,
    '#ffd9a0',
    ['foh', 'vara', 'lateral'],
    'Fresnel con LED: color y temperatura regulables.',
  ),
  c(
    'ledprof',
    'Perfil LED',
    'Recorte LED',
    'LED',
    14,
    85,
    '#fff0d0',
    ['foh', 'vara', 'lateral'],
    'Perfil con LED: haz nítido sin cambiar lámparas.',
  ),
  c(
    'tira',
    'Tira LED',
    'Tira LED',
    'LED',
    60,
    50,
    '#ff7ab8',
    ['suelo', 'vara', 'lateral', 'cicl'],
    'Líneas de luz decorativas o de acento.',
  ),
  c(
    'mhspot',
    'MH Spot',
    'Cabeza móvil spot',
    'Cabezas móviles',
    12,
    85,
    '#ffffff',
    ['vara', 'foh'],
    'Haz definido, con gobos y color motorizados.',
  ),
  c('mhwash', 'MH Wash', 'Cabeza móvil wash', 'Cabezas móviles', 30, 80, '#ffffff', ['vara', 'foh'], 'Lavado suave de color motorizado.'),
  c(
    'mhbeam',
    'MH Beam',
    'Cabeza móvil beam',
    'Cabezas móviles',
    3,
    95,
    '#cfe0ff',
    ['vara', 'suelo'],
    'Haz muy estrecho y potente para efectos aéreos.',
  ),
  c('uv', 'UV', 'Luz negra (UV)', 'Efectos', 35, 60, '#7a3cff', ['vara', 'lateral', 'suelo'], 'Hace brillar materiales fluorescentes.'),
  c('estrobo', 'Estrobo', 'Estrobo', 'Efectos', 45, 90, '#ffffff', ['vara', 'suelo', 'foh'], 'Destellos rápidos para efectos.'),
  c(
    'gobo',
    'Gobo',
    'Proyector de gobos',
    'Efectos',
    14,
    70,
    '#cfe0ff',
    ['foh', 'vara', 'lateral'],
    'Proyecta formas o texturas sobre el escenario.',
  ),
  c(
    'seg',
    'Seguidor',
    'Seguidor (follow spot)',
    'Seguimiento y proscenio',
    6,
    90,
    '#fff3dc',
    ['cabina'],
    'Cañón de seguimiento manejado desde la cabina.',
  ),
  c(
    'cand',
    'Candilejas',
    'Candilejas',
    'Seguimiento y proscenio',
    45,
    50,
    '#ffd9a0',
    ['proscenio'],
    'Luz clásica desde el borde del escenario.',
  ),
]

export const ZONE_NAMES: Record<string, string> = {
  foh: 'Sala (FOH)',
  vara: 'Varas',
  lateral: 'Calles laterales',
  suelo: 'Suelo',
  cicl: 'Pie de ciclorama',
  proscenio: 'Proscenio',
  cabina: 'Cabina',
}

/** Minúsculas y sin tildes, para buscar. */
export function normalize(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
}

export function categories(): string[] {
  return [...new Set(CATALOG.map((i) => i.category))]
}

/** Filtra el catálogo por nombre, descripción, categoría o zona. Consulta vacía = todo. */
export function searchCatalog(query: string): CatalogItem[] {
  const q = normalize(query.trim())
  return CATALOG.filter((i) =>
    normalize([i.name, i.description, i.category, ...i.zones.map((z) => ZONE_NAMES[z] ?? z)].join(' ')).includes(q),
  )
}
