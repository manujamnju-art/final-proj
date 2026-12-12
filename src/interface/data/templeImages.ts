export type TempleImageRecord = {
  url: string
  sourceUrl: string
  attribution: string
}

// Manually assigned primary/hero images. Add remaining temple records here.
export const MANUAL_TEMPLE_IMAGES: Record<string, TempleImageRecord> = {
  somnath: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/Somanath_mandir_%28cropped%29.jpg/500px-Somanath_mandir_%28cropped%29.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Somanath_mandir_(cropped).jpg',
    attribution: 'Wikimedia Commons — source and licence details available on the image page'
  },
  vaidyanath: {
    url: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQfamg49inbRqI2YV_un6sg-HECcTW5VrPH_pxXIkCd2g&s=10',
    sourceUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQfamg49inbRqI2YV_un6sg-HECcTW5VrPH_pxXIkCd2g&s=10',
    attribution: 'Manually supplied image URL — source licence details currently unavailable'
  },
  nageshwar: {
    url: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSga_SQO_5tLCnV_arXf_pxF6qJKNLZqFFKQ_7ss0cXZA&s=10',
    sourceUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSga_SQO_5tLCnV_arXf_pxF6qJKNLZqFFKQ_7ss0cXZA&s=10',
    attribution: 'Manually supplied image URL — source licence details currently unavailable'
  },
  mahakaleshwar: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/75/Mahakaleshwar_Temple%2C_Ujjain.jpg/1280px-Mahakaleshwar_Temple%2C_Ujjain.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Mahakaleshwar_Temple,_Ujjain.jpg',
    attribution: 'Wikimedia Commons — source and licence details available on the image page'
  }
}

export function getManualTempleImage(id: string): TempleImageRecord | undefined {
  return MANUAL_TEMPLE_IMAGES[id]
}
