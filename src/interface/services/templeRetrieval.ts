export type TemplePhotograph = {
  title: string
  thumb: string
  sourceUrl: string
  descriptionUrl: string
  artist: string
  license: string
  credit: string
}

export type TempleRetrieval = {
  introduction: string
  significance: string
  history: string
  architecture: string
  traditions: string
  officialWebsite: string
  wikipediaUrl: string
  wikidataId: string
  photographs: TemplePhotograph[]
  informationStatus: 'loading' | 'loaded' | 'error'
  photographStatus: 'loading' | 'loaded' | 'error'
  informationError: string
  photographError: string
  lastSuccessfulUpdate: string
}

const CACHE_KEY = 'tourrank-temple-retrieval-v1'

function readCache(id: string): Partial<TempleRetrieval> | null {
  try {
    const cache = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}')
    return cache[id] || null
  } catch {
    return null
  }
}

function writeCache(id: string, value: Partial<TempleRetrieval>) {
  try {
    const cache = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}')
    cache[id] = value
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache))
  } catch {
    // Storage failure must not prevent live retrieval.
  }
}

async function httpJson(url: string, timeout = 15000) {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeout)
  try {
    const response = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    return await response.json()
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw new Error('Request timeout')
    throw error
  } finally {
    window.clearTimeout(timer)
  }
}

export async function fetchWikipediaTempleInfo(template: {
  id: string
  name: string
  wikipediaTitle: string
  wikipediaUrl: string
  description: string
  significance: string
  history: string
  architecture?: string
  traditions?: string
  officialWebsite?: string
}) {
  const cached = readCache(template.id) as any
  if (cached?.introduction && cached?.informationStatus === 'loaded') {
    return cached
  }

  const title = encodeURIComponent(template.wikipediaTitle)
  const url = `https://en.wikipedia.org/w/api.php?action=query&prop=extracts|pageprops|coordinates|info&exintro=1&explaintext=1&inprop=url&ppprop=wikibase_item&redirects=1&titles=${title}&format=json&origin=*`

  try {
    const data = await httpJson(url)
    const pages = data?.query?.pages ? Object.values(data.query.pages) as any[] : []
    const page = pages.find((item) => item && item.pageid && !item.missing)
    if (!page) throw new Error('Wikipedia article not found')

    const wikidataId = typeof page.pageprops?.wikibase_item === 'string' ? page.pageprops.wikibase_item : ''
    const extract = typeof page.extract === 'string' ? page.extract.trim() : ''

    const result = {
      introduction: extract || template.description || 'Information currently unavailable.',
      significance: template.significance || 'Information currently unavailable.',
      history: template.history || 'Information currently unavailable.',
      architecture: template.architecture || 'Information currently unavailable.',
      traditions: template.traditions || 'Information currently unavailable.',
      officialWebsite: template.officialWebsite || '',
      wikipediaUrl: page.fullurl || template.wikipediaUrl,
      wikidataId,
      informationStatus: 'loaded' as const,
      informationError: '',
      lastSuccessfulUpdate: new Date().toISOString().slice(0, 10)
    }

    const previous = readCache(template.id) || {}
    writeCache(template.id, { ...previous, ...result })
    if (import.meta.env.DEV) {
      console.log('[TOURRANK temple text]', {
        id: template.id, name: template.name, wikidataLookupStatus: wikidataId ? 'loaded' : 'missing',
        wikipediaLookupStatus: 'loaded', populatedFields: Object.values(result).filter((v) => typeof v === 'string' && v && v !== 'Information currently unavailable.' && v !== template.wikipediaUrl).length
      })
    }
    return result
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Wikipedia lookup failed'
    const result = {
      introduction: template.description || 'Information currently unavailable.',
      significance: template.significance || 'Information currently unavailable.',
      history: template.history || 'Information currently unavailable.',
      architecture: template.architecture || 'Information currently unavailable.',
      traditions: template.traditions || 'Information currently unavailable.',
      officialWebsite: template.officialWebsite || '',
      wikipediaUrl: template.wikipediaUrl,
      wikidataId: '',
      informationStatus: 'error' as const,
      informationError: message,
      lastSuccessfulUpdate: ''
    }
    if (import.meta.env.DEV) console.error('[TOURRANK temple text]', { id: template.id, name: template.name, wikipediaLookupStatus: 'error', apiError: message })
    return result
  }
}

function cleanMetadata(value: any): string {
  if (!value) return ''
  if (typeof value === 'string') return value.replace(/<[^>]*>/g, '').trim()
  if (typeof value.value === 'string') return value.value.replace(/<[^>]*>/g, '').trim()
  return ''
}

export async function fetchCommonsTemplePhotographs(template: {
  id: string
  name: string
  alternateNames: string[]
  address: string
  state: string
  imageQuery: string
}) {
  const cached = readCache(template.id) as any
  if (Array.isArray(cached?.photographs) && cached?.photographStatus === 'loaded') return cached

  const search = encodeURIComponent(`${template.imageQuery} temple`)
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${search}%20filetype:bitmap&gsrnamespace=6&gsrlimit=30&prop=imageinfo&iiprop=url%7Cextmetadata&iiextmetadatafilter=ImageDescription%7CArtist%7CLicenseShortName%7CLicenseUrl%7CCredit&iiurlwidth=1200&format=json&origin=*`

  try {
    const data = await httpJson(url)
    const pages = data?.query?.pages ? Object.values(data.query.pages) as any[] : []
    const allowedNames = [template.name, ...template.alternateNames, template.address, template.state]
      .filter(Boolean).map((value) => value.toLowerCase().replace(/[^a-z0-9]+/g, ' '))

    const photographs: TemplePhotograph[] = pages.flatMap((page: any) => {
      const info = page?.imageinfo?.[0]
      const thumb = info?.thumburl || info?.url
      if (!thumb) return []
      const title = String(page.title || '').replace(/^File:/, '')
      const ext = info?.extmetadata || {}
      const description = cleanMetadata(ext.ImageDescription)
      const haystack = `${title} ${description}`.toLowerCase().replace(/[^a-z0-9]+/g, ' ')
      const exactIdentity = allowedNames.some((name) => haystack.includes(name))
      if (!exactIdentity) return []
      return [{
        title,
        thumb,
        sourceUrl: `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title || '')}`,
        descriptionUrl: info.descriptionurl || '',
        artist: cleanMetadata(ext.Artist) || 'Attribution currently unavailable',
        license: cleanMetadata(ext.LicenseShortName) || 'Licence currently unavailable',
        credit: cleanMetadata(ext.Credit) || ''
      }]
    }).slice(0, 5)

    const result = {
      photographs,
      photographStatus: 'loaded' as const,
      photographError: ''
    }
    const previous = readCache(template.id) || {}
    writeCache(template.id, { ...previous, ...result })
    if (import.meta.env.DEV) console.log('[TOURRANK temple photos]', { id: template.id, name: template.name, commonsLookupStatus: 'loaded', verifiedPhotographs: photographs.length })
    return result
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Commons lookup failed'
    const result = { photographs: [], photographStatus: 'error' as const, photographError: message }
    if (import.meta.env.DEV) console.error('[TOURRANK temple photos]', { id: template.id, name: template.name, commonsLookupStatus: 'error', apiError: message })
    return result
  }
}
