import type { cities } from '@/lib/catalog-data'

export type CityImageKey = typeof cities[number]['imageKey']

export const cityImageAttributions: {
  imageKey: CityImageKey
  city: string
  file: string
  author: string
  license: string
  licenseUrl: string
  sourceUrl: string
}[] = [
  { imageKey: 'yaounde', city: 'Yaoundé', file: 'Prime Minister Building, Yaoundé, Cameroon.jpg', author: 'Ryanvanhuyssteen', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Prime_Minister_Building,_Yaound%C3%A9,_Cameroon.jpg' },
  { imageKey: 'douala', city: 'Douala', file: 'Gicambuilding Bonanjo Douala.jpg', author: 'Minette Lontsie', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Gicambuilding_Bonanjo_Douala.jpg' },
  { imageKey: 'bertoua', city: 'Bertoua', file: 'Hotel de ville de Bertoua.jpg', author: 'Serieminou', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Hotel_de_ville_de_Bertoua.jpg' },
  { imageKey: 'maroua', city: 'Maroua', file: 'Mairie de Maroua 3ème.jpg', author: 'Ivan Nouemsi', license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Mairie_de_Maroua_3%C3%A8me.jpg' },
  { imageKey: 'buea', city: 'Buea', file: 'University of Buea Main Street.jpg', author: 'Adesolive', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:University_of_Buea_Main_Street.jpg' },
  { imageKey: 'garoua', city: 'Garoua', file: 'Garoua mosque (outside).jpg', author: 'Unknown author', license: 'CC0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Garoua_mosque_(outside).jpg' },
  { imageKey: 'bamenda', city: 'Bamenda', file: 'Up view of bamenda city north west region Cameroon.jpg', author: 'Nikimustakid', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Up_view_of_bamenda_city_north_west_region_Cameroon.jpg' },
  { imageKey: 'ebolowa', city: 'Ebolowa', file: 'Ebolowa, Hotel du comice - Bengo hotel.jpg', author: 'Serieminou', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Ebolowa,_Hotel_du_comice_-_Bengo_hotel.jpg' },
  { imageKey: 'bafoussam', city: 'Bafoussam', file: '6. Vue aérienne de la ville de Bafoussam.jpg', author: 'PENdjeng', license: 'CC0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:6._Vue_a%C3%A9rienne_de_la_ville_de_Bafoussam.jpg' },
  { imageKey: 'ngaoundere', city: 'Ngaoundéré', file: 'Université de Ngaoundéré.jpg', author: 'Minette Lontsie', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Universit%C3%A9_de_Ngaound%C3%A9r%C3%A9.jpg' },
  { imageKey: 'limbe', city: 'Limbe', file: 'Dusk off the coast of the Atlantic Ocean beside the Limbe Botanical Garden.jpg', author: 'Black Lyn', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Dusk_off_the_coast_of_the_Atlantic_Ocean_beside_the_Limbe_Botanical_Garden.jpg' },
] as const

export function getCityImageUrl(key: CityImageKey) {
  return `/city-imagery/${key}.jpg`
}
