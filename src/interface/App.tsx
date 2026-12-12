/// <reference types="vite/client" />
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { MutableRefObject } from 'react'
import * as maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import {
  Bookmark, ChevronLeft, ChevronRight, Expand, LocateFixed,
  MapPin, Minus, Navigation, Plus, Search, SlidersHorizontal,
  X, Building2, ArrowUpRight,
  LogOut,
} from 'lucide-react'
import './App.css'
import { classifyDestination, deduplicatePlaces, geofencePlace } from '../services/classification.js'
import { JYOTIRLINGAS } from './data/jyotirlingas'
import { getManualTempleImage } from './data/templeImages'
import { fetchCommonsTemplePhotographs, fetchWikipediaTempleInfo } from './services/templeRetrieval'
import type { TemplePhotograph } from './services/templeRetrieval'
import { getTempleHistory } from './data/templeHistory'
import { getTempleTransport, busBookingUrls, googleFlightsUrl, makeMyTripUrl } from './data/templeTransport'

maplibregl.setWorkerUrl(maplibreWorkerUrl)

type Place = {
  id: string
  name: string
  lat: number
  lng: number
  category: string
  source: string
  tags?: Record<string, string>
  description?: string
  thumbnail?: string
  sourceUrl?: string
  sourceId?: string
  wikidata?: string
  classificationReason?: string
  classificationConfidence?: 'high'|'medium'|'low'
  verificationStatus?: 'verified'|'verification-needed'|'excluded'|'unverified'
  district?: string
  state?: string
  alternateNames?: string[]
  significance?: string
  history?: string
  traditionNote?: string
  officialWebsite?: string
  nearestRailway?: string
  nearestAirport?: string
  roadConnectivity?: string
  accessNote?: string
  railDistance?: string
  airportDistance?: string
  lastVerified?: string
  imageQuery?: string
  address?: string
}

type PhotonFeature = {
  properties: { name?: string; city?: string; state?: string; country?: string; osm_type?: string; osm_id?: number }
  geometry: { coordinates: [number, number] }
  bbox?: [number, number, number, number]
}

const categories = [
  ['DEVOTIONAL', 'devotional', Building2]
] as const

const categoryColors: Record<string, string> = {
  monument:'#A15F46', devotional:'#8C7955', nature:'#5E806A', mall:'#8A6C9B', museum:'#567A91',
  beach:'#4A8FA3', adventure:'#9A7045', entertainment:'#9A6A7D', restaurant:'#B0714E', historical:'#806A50', park:'#66885F'
}

const storage = {
  get: <T,>(key: string, fallback: T): T => { try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback } catch { return fallback } },
  set: (key: string, value: unknown) => localStorage.setItem(key, JSON.stringify(value))
}

function markerIcon(place: Place, selected: boolean) {
  const color = categoryColors[place.category] || '#9A8058'
  return `<div class="tourrank-marker ${selected ? 'selected' : ''}" style="--marker:${color}"><span></span></div><div class="marker-name ${selected ? 'selected' : ''}">${place.name.replace(/[<>&"']/g, '')}</div>`
}

function haversine(a: [number,number], b: [number,number]) {
  const rad = (n:number) => n * Math.PI / 180
  const dlat = rad(b[0]-a[0]), dlng = rad(b[1]-a[1])
  const x = Math.sin(dlat/2)**2 + Math.cos(rad(a[0]))*Math.cos(rad(b[0]))*Math.sin(dlng/2)**2
  return 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1-x))
}

async function photonSearch(query: string): Promise<PhotonFeature[]> {
  const matches = JYOTIRLINGAS.filter(t => `${t.name} ${t.alternateNames.join(' ')} ${t.address} ${t.state}`.toLowerCase().includes(query.toLowerCase()))
  return matches.map(t => ({ properties:{ name:t.name, city:t.address, state:t.state, country:'India' }, geometry:{ coordinates:[t.lng,t.lat] } }))
}

const attractionCache = new Map<string, Promise<Place[]>>()

async function fetchNominatimAttractions(lat:number,lng:number,radius:number,category:string): Promise<Place[]> {
  const searchTerms:Record<string,string> = {
    all:'tourist attraction', monument:'historic monument fort palace', devotional:'place of worship temple church mosque',
    mall:'shopping mall', museum:'museum', nature:'garden park lake waterfall nature reserve', beach:'beach',
    entertainment:'cinema theatre theme park', restaurant:'restaurant', park:'park garden'
  }
  const term = encodeURIComponent(searchTerms[category] || searchTerms.all)
  const left = lng - 0.35, right = lng + 0.35, top = lat + 0.35, bottom = lat - 0.35
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), 15000)
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${term}&bounded=1&viewbox=${left},${top},${right},${bottom}&limit=100&addressdetails=1&extratags=1&namedetails=1`
    const res = await fetch(url,{ signal:controller.signal, headers:{ Accept:'application/json' } })
    if (!res.ok) throw new Error(`Nominatim HTTP ${res.status}`)
    const records:any[] = await res.json()
    const seen = new Set<string>()
    const candidates = records.flatMap((record:any):Place[] => {
      const elLat = Number(record.lat), elLng = Number(record.lon)
      if (!Number.isFinite(elLat) || !Number.isFinite(elLng)) return []
      if (!geofencePlace({lat:elLat,lng:elLng},{south:11.5,north:18.5,west:74,east:78.6})) return []
      if (haversine([lat,lng],[elLat,elLng]) > radius/1000) return []
      const extratags = record.extratags || {}
      const tags:Record<string,string> = { name:record.namedetails?.name || record.display_name?.split(',')[0] || '', ...Object.fromEntries(Object.entries(extratags).map(([key,value])=>[key,String(value)])) }
      if (record.class) tags[record.class] = record.type || ''
      if (record.type === 'castle' || record.type === 'palace' || record.type === 'fort' || record.type === 'monument') tags.historic = record.type
      if (record.type === 'place_of_worship') tags.amenity = 'place_of_worship'
      if (record.type === 'mall') tags.shop = 'mall'
      if (record.type === 'shopping_centre') tags.amenity = 'shopping_centre'
      if (record.type === 'park') tags.leisure = 'park'
      if (record.type === 'garden') tags.leisure = 'garden'
      if (record.type === 'beach') tags.natural = 'beach'
      const classified = classifyDestination(tags)
      if (classified.category === 'unclassified' || classified.verificationStatus === 'excluded') return []
      if (category !== 'all' && classified.category !== category) return []
      const name = tags.name
      if (!name) return []
      const sourceId = `${record.osm_type}/${record.osm_id}`
      if (seen.has(sourceId)) return []
      seen.add(sourceId)
      return [{id:`osm/${sourceId}`,sourceId,wikidata:extratags.wikidata,name,lat:elLat,lng:elLng,category:classified.category,source:'OpenStreetMap/Nominatim',tags,classificationReason:classified.reason,classificationConfidence:classified.confidence as 'high'|'medium'|'low',verificationStatus:classified.verificationStatus as 'verified'|'verification-needed'|'excluded'|'unverified'}]
    })
    return deduplicatePlaces(candidates).sort((a:Place,b:Place)=>haversine([lat,lng],[a.lat,a.lng])-haversine([lat,lng],[b.lat,b.lng]))
  } finally { window.clearTimeout(timer) }
}

export async function fetchAttractions(lat:number, lng:number, radius=18000, category='all'): Promise<Place[]> {
  const key = `${lat.toFixed(3)},${lng.toFixed(3)},${radius},${category}`
  if (attractionCache.has(key)) return attractionCache.get(key)!

  const promise = (async () => {
    const counters = { raw:0, validCoordinates:0, insideKarnataka:0, classified:0, verificationPassed:0, enriched:0, duplicatesRemoved:0, final:0 }
    const query = `[out:json][timeout:18];(nwr["tourism"](around:${radius},${lat},${lng});nwr["historic"](around:${radius},${lat},${lng});nwr["natural"="beach"](around:${radius},${lat},${lng});nwr["leisure"="park"](around:${radius},${lat},${lng});nwr["amenity"="place_of_worship"](around:${radius},${lat},${lng});nwr["amenity"="museum"](around:${radius},${lat},${lng});nwr["shop"="mall"](around:${radius},${lat},${lng}););out center 300;`
    const endpoints = ['https://overpass.private.coffee/api/interpreter','https://overpass.kumi.systems/api/interpreter','https://overpass-api.de/api/interpreter']
    let data:any = null
    let lastError = ''

    for (const endpoint of endpoints) {
      const controller = new AbortController()
      const timer = window.setTimeout(() => controller.abort(), 12000)
      try {
        const res = await fetch(endpoint,{method:'POST',signal:controller.signal,body:new URLSearchParams({data:query})})
        if (!res.ok) { lastError = `HTTP ${res.status}`; continue }
        data = await res.json()
        if (Array.isArray(data?.elements)) break
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') lastError = 'Request timeout'
        else lastError = error instanceof Error ? error.message : 'Network error'
      } finally { window.clearTimeout(timer) }
    }

    if (data?.elements) {
      counters.raw = data.elements.length
      const placesRaw = (data.elements || []).flatMap((el:any):Place[] => {
        const name = el.tags?.name || el.tags?.['name:en']
        const elLat = el.lat ?? el.center?.lat
        const elLng = el.lon ?? el.center?.lon
        if (!name || !elLat || !elLng) return []
        counters.validCoordinates++
        if (!geofencePlace({ lat:elLat, lng:elLng } as Place, { south:11.5,north:18.5,west:74,east:78.6 })) return []
        counters.insideKarnataka++
        const classified = classifyDestination(el.tags)
        if (classified.category === 'unclassified' || classified.verificationStatus === 'excluded') return []
        counters.classified++
        counters.verificationPassed++
        const category = classified.category
        return [{id:`osm/${el.type}/${el.id}`,sourceId:`${el.type}/${el.id}`,wikidata:el.tags?.wikidata,name:name.trim(),lat:elLat,lng:elLng,category,source:'OpenStreetMap',tags:el.tags,classificationReason:classified.reason,classificationConfidence:classified.confidence as 'high'|'medium'|'low',verificationStatus:classified.verificationStatus as 'verified'|'verification-needed'|'excluded'|'unverified'}]
      })
      const places = deduplicatePlaces(placesRaw)
      counters.duplicatesRemoved = placesRaw.length - places.length
      const finalPlaces = places.sort((a:Place,b:Place) => haversine([lat,lng],[a.lat,a.lng]) - haversine([lat,lng],[b.lat,b.lng]))
      counters.final = finalPlaces.length
      console.log('[TOURRANK discovery counters]', {category, ...counters})
      if (finalPlaces.length) return finalPlaces
    }

    try {
      const fallbackPlaces = await fetchNominatimAttractions(lat,lng,radius,category)
      counters.final = fallbackPlaces.length
      console.log('[TOURRANK discovery counters]', {category, provider:'Nominatim', ...counters})
      return fallbackPlaces
    } catch (fallbackError) {
      const fallbackMessage = fallbackError instanceof Error ? fallbackError.message : 'Network error'
      throw new Error(lastError ? `Tourist attraction discovery unavailable (${lastError}; Nominatim fallback: ${fallbackMessage})` : `Tourist attraction discovery unavailable (${fallbackMessage})`)
    }
  })()

  attractionCache.set(key,promise)
  return promise
}

function App({ onLogout }: { onLogout: () => void }) {
  const [sidebarWidth,setSidebarWidth] = useState(330)
  const [sidebarCollapsed,setSidebarCollapsed] = useState(false)
  const [query,setQuery] = useState('')
  const [suggestions,setSuggestions] = useState<PhotonFeature[]>([])
  const [searchOpen,setSearchOpen] = useState(false)
  const [searchLoading,setSearchLoading] = useState(false)
  const [searchError,setSearchError] = useState('')
  const [places,setPlaces] = useState<Place[]>(() => JYOTIRLINGAS.map(t => ({
    id:t.id,name:t.name,lat:t.lat,lng:t.lng,category:'devotional',source:'Canonical Jyotirlinga record',sourceUrl:t.sourceUrl,
    description:t.description,alternateNames:t.alternateNames,address:t.address,district:t.district,state:t.state,significance:t.significance,history:t.history,
    traditionNote:t.traditionNote,officialWebsite:t.officialWebsite,nearestRailway:t.nearestRailway,nearestAirport:t.nearestAirport,roadConnectivity:t.roadConnectivity,
    accessNote:t.accessNote,railDistance:t.railDistance,airportDistance:t.airportDistance,lastVerified:t.lastVerified,imageQuery:t.imageQuery
  }) as Place))
  const [activeCategory,setActiveCategory] = useState('devotional')
  const [center,setCenter] = useState<[number,number]>([22.5,79])
  const [zoom,setZoom] = useState(4.6)
  const [panelState,setPanelState] = useState<'compact'|'expanded'|'maximized'>('expanded')
  const [tab,setTab] = useState('Details')
  const [saved,setSaved] = useState<Place[]>(() => storage.get('tourrank-saved',[]))
  const [recent,setRecent] = useState<Place[]>(() => storage.get('tourrank-recent',[]))
  const [loadingPlaces] = useState(false)
  const [discoveryError] = useState('')
  const [mapStyle,setMapStyle] = useState<'positron'|'liberty'>(() => localStorage.getItem('tourrank-map-style') === 'liberty' ? 'liberty' : 'positron')
  const [styleMenuOpen,setStyleMenuOpen] = useState(false)
  const [styleError,setStyleError] = useState('')
  const [styleLoading,setStyleLoading] = useState(true)
  const [selected,setSelected] = useState<Place|null>(null)

  useEffect(() => { storage.set('tourrank-saved',saved) }, [saved])
  useEffect(() => { storage.set('tourrank-recent',recent) }, [recent])
  useEffect(() => { localStorage.setItem('tourrank-map-style',mapStyle) }, [mapStyle])

  useEffect(() => {
    setPlaces(JYOTIRLINGAS.map(t => ({
      id:t.id,name:t.name,lat:t.lat,lng:t.lng,category:'devotional',source:'Canonical Jyotirlinga record',sourceUrl:t.sourceUrl,
      description:t.description,alternateNames:t.alternateNames,address:t.address,district:t.district,state:t.state,significance:t.significance,history:t.history,
      traditionNote:t.traditionNote,officialWebsite:t.officialWebsite,nearestRailway:t.nearestRailway,nearestAirport:t.nearestAirport,roadConnectivity:t.roadConnectivity,
      accessNote:t.accessNote,railDistance:t.railDistance,airportDistance:t.airportDistance,lastVerified:t.lastVerified,imageQuery:t.imageQuery
    }) as Place))
  }, [])

  useEffect(() => {
    if (query.trim().length < 2) { setSuggestions([]); setSearchOpen(false); return }
    setSearchLoading(true); setSearchError('')
    const timer = window.setTimeout(async () => {
      try { setSuggestions(await photonSearch(query)); setSearchOpen(true) }
      catch (e) { setSearchError(e instanceof Error ? e.message : 'Search unavailable') }
      finally { setSearchLoading(false) }
    }, 350)
    return () => window.clearTimeout(timer)
  }, [query])

  const filtered = useMemo(() => {
    if (activeCategory === 'all') return places
    return places.filter(p => p.category === activeCategory)
  }, [places,activeCategory])

  const selectFeature = async (feature:PhotonFeature) => {
    const [lng,lat] = feature.geometry.coordinates
    if (lat < 6.5 || lat > 35.5 || lng < 68 || lng > 97.5) {
      setSearchError('Search within the 12 Jyotirlinga locations across India.')
      setSearchOpen(true)
      return
    }
    const name = feature.properties.name || query
    const place = JYOTIRLINGAS.find(t => t.name === name || t.alternateNames.includes(name))
    setQuery(name); setSearchOpen(false)
    if (place) {
      const record = JYOTIRLINGAS.map(t => ({id:t.id,name:t.name,lat:t.lat,lng:t.lng,category:'devotional',source:'Canonical Jyotirlinga record',sourceUrl:t.sourceUrl,description:t.description,address:t.address,district:t.district,state:t.state,significance:t.significance,history:t.history,traditionNote:t.traditionNote,officialWebsite:t.officialWebsite,nearestRailway:t.nearestRailway,nearestAirport:t.nearestAirport,roadConnectivity:t.roadConnectivity,accessNote:t.accessNote,lastVerified:t.lastVerified,imageQuery:t.imageQuery}) as Place).find(p=>p.id===place.id)
      if(record){openPlace(record);setCenter([record.lat,record.lng]);setZoom(13)}
    }
  }

  const openPlace = (place:Place) => {
    setSelected(place); setPanelState('expanded'); setTab('Details')
    setRecent(prev => [place,...prev.filter(p => p.id !== place.id)].slice(0,30))
  }

  const isSaved = selected ? saved.some(p => p.id === selected.id) : false
  const toggleSaved = () => {
    if (!selected) return
    setSaved(prev => prev.some(p => p.id === selected.id) ? prev.filter(p => p.id !== selected.id) : [selected,...prev])
  }

  const mapRef = useRef<maplibregl.Map | null>(null)

  return (
    <div className="tourrank-app">
      <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''}`} style={{ width: sidebarCollapsed ? 72 : sidebarWidth }}>
        {!sidebarCollapsed && <>
          <header className="brand">
            <div className="brand-row"><div className="tr-mark">TR</div><div><div className="wordmark">TOURRANK</div><div className="tagline">Discover More. Explore Further.</div></div></div>
            <button className="logout-button" onClick={onLogout}><LogOut size={14}/> Log out</button>
          </header>
          <div className="search-wrap">
            <Search size={17}/>
            <input value={query} onChange={e=>setQuery(e.target.value)} onFocus={()=>suggestions.length && setSearchOpen(true)} onKeyDown={e=>{ if(e.key==='Enter' && suggestions[0]) selectFeature(suggestions[0]) }} placeholder="Search the 12 Jyotirlingas..." aria-label="Search Jyotirlingas across India" />
            {query && <button className="clear-search" onClick={()=>{setQuery('');setSuggestions([]);setSearchOpen(false)}} aria-label="Clear search"><X size={14}/></button>}
            {searchLoading && <span className="search-spinner"/>}
            {searchOpen && <div className="suggestions">
              {searchError ? <div className="suggestion-empty">{searchError}</div> : suggestions.map((s,i)=>{
                const p=s.properties
                return <button key={`${p.osm_id}-${i}`} onClick={()=>selectFeature(s)}>
                  <span className="suggestion-icon"><MapPin size={16}/></span>
                  <span><strong>{p.name || 'Unnamed place'}</strong><small>{[p.city,p.state,p.country].filter(Boolean).join(', ')}</small></span>
                </button>
              })}
              {!searchLoading && !suggestions.length && <div className="suggestion-empty">No matching locations found</div>}
            </div>}
          </div>
          <div className="sidebar-content">
            <div className="section-heading"><span>12 Jyotirlingas</span><small>{filtered.length} temples</small></div>
            {loadingPlaces && <div className="sidebar-loading"><span/> Finding places nearby</div>}
            {discoveryError && <div className="inline-error">{discoveryError}</div>}
            <div className="ranked-list">
              {filtered.length === 0 && !loadingPlaces && !discoveryError && <div className="empty-mini">No destinations found in this area.</div>}
              {filtered.slice(0,30).map((place,i)=><button key={place.id} className={selected?.id===place.id?'selected':''} onClick={()=>{openPlace(place);setCenter([place.lat,place.lng]);setZoom(15)}}>
                <span className="rank-number">{String(i+1).padStart(2,'0')}</span><div><strong>{place.name}</strong><small><span className="category-dot" style={{background:categoryColors[place.category]}}/> {place.category}</small></div><ChevronRight size={15}/>
              </button>)}
            </div>
          </div>
        </>}
        {sidebarCollapsed && <button className="collapsed-brand" onClick={()=>setSidebarCollapsed(false)}><div className="tr-mark">TR</div></button>}
        {!sidebarCollapsed && <div className="resize-line" onPointerDown={(e)=>{e.preventDefault();const start=e.clientX;const width=sidebarWidth;const move=(ev:PointerEvent)=>setSidebarWidth(Math.min(480,Math.max(260,width+(ev.clientX-start))));const up=()=>{window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up)};window.addEventListener('pointermove',move);window.addEventListener('pointerup',up)}}/>}
        <button className="collapse-btn" onClick={()=>setSidebarCollapsed(v=>!v)} aria-label={sidebarCollapsed?'Expand sidebar':'Collapse sidebar'}>{sidebarCollapsed?<ChevronRight size={16}/>:<ChevronLeft size={16}/>}</button>
      </aside>

      <main className="map-area">
        <div className="map-area-content">
          <OpenFreeMap mapRef={mapRef} center={center} zoom={zoom} places={filtered} selected={selected} onSelect={openPlace} styleName={mapStyle} onStyleLoading={setStyleLoading} onStyleError={(message)=>setStyleError(message)} />
        </div>

        {styleLoading && <div className="style-loading" role="status"><span/>Loading {mapStyle}</div>}
        {styleError && <div className="style-error" role="status">{styleError}<button onClick={()=>{setMapStyle(mapStyle==='positron'?'liberty':'positron');setStyleError('')}}>Try other style</button></div>}
        <div className={`style-switcher ${styleMenuOpen?'open':''}`}>
          <button className="style-toggle" onClick={()=>setStyleMenuOpen(v=>!v)} aria-expanded={styleMenuOpen}><SlidersHorizontal size={15}/><span>{mapStyle==='positron'?'Positron':'Liberty'}</span></button>
          {styleMenuOpen && <div className="style-options">
            <button className={mapStyle==='positron'?'active':''} onClick={()=>{setMapStyle('positron');localStorage.setItem('tourrank-map-style','positron');setStyleError('');setStyleMenuOpen(false)}}><span className="style-preview positron"/><span><strong>Positron</strong><small>Light & editorial</small></span></button>
            <button className={mapStyle==='liberty'?'active':''} onClick={()=>{setMapStyle('liberty');localStorage.setItem('tourrank-map-style','liberty');setStyleError('');setStyleMenuOpen(false)}}><span className="style-preview liberty"/><span><strong>Liberty</strong><small>Detailed streets</small></span></button>
          </div>}
        </div>

        <div className="category-bar"><div className="category-scroll">{categories.map(([name,key,Icon])=><button key={key} className="active" onClick={()=>{setActiveCategory('devotional');setPlaces(JYOTIRLINGAS.map(t=>({id:t.id,name:t.name,lat:t.lat,lng:t.lng,category:'devotional',source:'Canonical Jyotirlinga record',sourceUrl:t.sourceUrl,description:t.description,address:t.address,district:t.district,state:t.state,significance:t.significance,history:t.history,traditionNote:t.traditionNote,officialWebsite:t.officialWebsite,nearestRailway:t.nearestRailway,nearestAirport:t.nearestAirport,roadConnectivity:t.roadConnectivity,accessNote:t.accessNote,lastVerified:t.lastVerified,imageQuery:t.imageQuery}) as Place));setCenter([22.5,79]);setZoom(4.6);mapRef.current?.fitBounds([[6.5,68],[35,97]],{padding:50,duration:900})}}><Icon size={14}/>{name}</button>)}</div></div>
        <div className="map-controls"><button onClick={()=>mapRef.current?.zoomIn()} aria-label="Zoom in"><Plus size={19}/></button><button onClick={()=>mapRef.current?.zoomOut()} aria-label="Zoom out"><Minus size={19}/></button><span/><button onClick={()=>{if(navigator.geolocation)navigator.geolocation.getCurrentPosition(pos=>{setCenter([pos.coords.latitude,pos.coords.longitude]);setZoom(14);mapRef.current?.flyTo({center:[pos.coords.longitude,pos.coords.latitude],zoom:14})})}} aria-label="Use my location"><LocateFixed size={18}/></button><button onClick={()=>mapRef.current?.flyTo({center:[77.5946,12.9716],zoom:12,bearing:0,pitch:0})} aria-label="Reset map"><Navigation size={18}/></button></div>

        {loadingPlaces && <div className="map-status">Discovering attractions…</div>}

        {selected && <DestinationPanel place={selected} state={panelState} setState={setPanelState} tab={tab} setTab={setTab} saved={isSaved} toggleSaved={toggleSaved} close={()=>setSelected(null)}/>} 
      </main>
    </div>
  )
}

function DestinationPanel({place,state,setState,tab,setTab,saved,toggleSaved,close}:{place:Place;state:'compact'|'expanded'|'maximized';setState:(s:'compact'|'expanded'|'maximized')=>void;tab:string;setTab:(t:string)=>void;saved:boolean;toggleSaved:()=>void;close:()=>void}) {
  const [wiki,setWiki]=useState<{extract:string;thumbnail?:string;source?:string}|null>(null)
  const [wikiLoading,setWikiLoading] = useState(true)
  const [wikiError,setWikiError] = useState('')
  const [photos,setPhotos] = useState<TemplePhotograph[]>([])
  const [photosLoading,setPhotosLoading] = useState(true)
  const [photosError,setPhotosError] = useState('')
  const [manualHeroFailed,setManualHeroFailed] = useState(false)
  const [origin,setOrigin] = useState<[number,number]|null>(null)
  const [geoMessage,setGeoMessage] = useState('')
  const [panelPosition,setPanelPosition] = useState<{left:number;top:number}|null>(null)
  const [expandedPhoto,setExpandedPhoto] = useState<string|null>(null)
  const panelRef = useRef<HTMLElement|null>(null)
  const historyTimeline = getTempleHistory(place.id)
  const manualHero = getManualTempleImage(place.id)
  const manualHeroUrl = manualHero && !manualHeroFailed ? manualHero.url : undefined

  useEffect(()=>{
    let active=true
    setWikiLoading(true)
    setWikiError('')
    setWiki(null)
    setPhotosLoading(true)
    setPhotosError('')
    setPhotos([])
    setManualHeroFailed(false)
    setExpandedPhoto(null)

    if (import.meta.env.DEV) console.log('[TOURRANK selection]', { selectedTempleId:place.id, selectedTempleName:place.name })

    const canonical = JYOTIRLINGAS.find((temple)=>temple.id===place.id)
    if (!canonical) {
      setWikiLoading(false)
      setWikiError('Temple identity record unavailable.')
      setPhotosLoading(false)
      setPhotosError('Temple identity record unavailable.')
      return
    }

    fetchWikipediaTempleInfo({
      id:canonical.id,name:canonical.name,wikipediaTitle:canonical.wikipediaTitle,wikipediaUrl:canonical.sourceUrl,
      description:canonical.description,significance:canonical.significance,history:canonical.history,
      architecture:canonical.architecture,traditions:canonical.traditions,officialWebsite:canonical.officialWebsite
    }).then((result)=>{
      if (!active) return
      setWiki({
        extract:result.introduction,
        source:result.wikipediaUrl
      })
      setWikiLoading(false)
      setWikiError(result.informationStatus==='error'?result.informationError:'')
    }).catch((error)=>{
      if (!active) return
      setWikiLoading(false)
      setWikiError(error instanceof Error?error.message:'Information retrieval failed')
    })

    fetchCommonsTemplePhotographs({
      id:canonical.id,name:canonical.name,alternateNames:canonical.alternateNames,
      address:canonical.address,state:canonical.state,imageQuery:canonical.imageQuery
    }).then((result)=>{
      if (!active) return
      setPhotos(result.photographs)
      setPhotosLoading(false)
      setPhotosError(result.photographStatus==='error'?result.photographError:'')
      if (import.meta.env.DEV) console.log('[TOURRANK final panel rendering]', { id:place.id, status:'rendered', photographs:result.photographs.length })
    }).catch((error)=>{
      if (!active) return
      setPhotos([])
      setPhotosLoading(false)
      setPhotosError(error instanceof Error?error.message:'Photograph retrieval failed')
    })

    return()=>{active=false}
  },[place])

  const useLocation=()=>{
    setGeoMessage('Requesting location permission…')
    navigator.geolocation.getCurrentPosition(pos=>{setOrigin([pos.coords.latitude,pos.coords.longitude]);setGeoMessage('Current location obtained.')},err=>setGeoMessage(err.code===1?'Location permission was not granted. Enter a starting location instead.':'Unable to obtain your location. Enter a starting location instead.'),{enableHighAccuracy:true,timeout:10000})
  }

  const startPanelDrag=(event:React.PointerEvent<HTMLDivElement>)=>{
    if(window.innerWidth<=600 || !panelRef.current) return
    event.preventDefault(); event.stopPropagation()
    const panelRect=panelRef.current.getBoundingClientRect()
    const mapArea=panelRef.current.parentElement
    if(!mapArea) return
    const mapRect=mapArea.getBoundingClientRect()
    const offsetX=event.clientX-panelRect.left
    const offsetY=event.clientY-panelRect.top
    const target=event.currentTarget
    target.setPointerCapture(event.pointerId)
    const move=(pointerEvent:PointerEvent)=>{
      if(!panelRef.current) return
      const rect=panelRef.current.getBoundingClientRect()
      const left=Math.max(8,Math.min(mapRect.width-rect.width-8,pointerEvent.clientX-mapRect.left-offsetX))
      const top=Math.max(8,Math.min(mapRect.height-rect.height-8,pointerEvent.clientY-mapRect.top-offsetY))
      setPanelPosition({left,top})
    }
    const end=()=>{target.removeEventListener('pointermove',move);target.removeEventListener('pointerup',end);target.removeEventListener('pointercancel',end)}
    target.addEventListener('pointermove',move);target.addEventListener('pointerup',end);target.addEventListener('pointercancel',end)
  }

  const transport=getTempleTransport(place.id)
  const transportBusUrls=transport?busBookingUrls(transport.bus.city):null
  const googleFlights=transport?googleFlightsUrl(transport.airport.code,transport.airport.city):''
  const makeMyTrip=transport?makeMyTripUrl(transport.airport.city):''
  const googleMapsUrl=origin
    ? `https://www.google.com/maps/dir/?api=1&origin=${origin[0]},${origin[1]}&destination=${place.lat},${place.lng}&travelmode=driving`
    : `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}&travelmode=driving`

  const tabs=['Details','History','Photos','How to Reach']
  return <section className={`destination-panel ${state}`} ref={panelRef} style={panelPosition?{left:panelPosition.left,top:panelPosition.top,bottom:'auto',right:'auto',transform:'none'}:undefined}>
    <div className="panel-drag" onPointerDown={(event)=>{if((event.target as HTMLElement).closest('button')) return;startPanelDrag(event)}}><span/><button className="panel-expand-button" type="button" aria-label={state==='maximized'?'Collapse panel':'Expand panel'} title={state==='maximized'?'Collapse panel':'Expand panel'} onPointerDown={event=>event.stopPropagation()} onClick={event=>{event.stopPropagation();setState(state==='maximized'?'expanded':'maximized')}}><Expand size={14}/><span>{state==='maximized'?'Collapse':'Expand'}</span></button></div>
    <button className="panel-close" onClick={close} aria-label="Close destination panel"><X size={18}/></button>
    <div className="panel-header">
      <div className="panel-title-wrap">
        <div className="panel-header-photo">{manualHeroUrl?<img src={manualHeroUrl} alt={`Photograph of ${place.name}`} onError={()=>setManualHeroFailed(true)}/>:photosLoading?<div className="image-placeholder"><MapPin size={22}/></div>:photos[0]?.thumb?<img src={photos[0].thumb} alt={`Photograph of ${place.name}`} onError={()=>setPhotos([])}/>:<div className="image-placeholder"><MapPin size={22}/><span>Photograph unavailable</span></div>}</div>
        <div><div className="panel-eyebrow">DEVOTIONAL · {place.source}</div><h2>{place.name}</h2><p><MapPin size={14}/> {place.address || `${place.lat.toFixed(4)}, ${place.lng.toFixed(4)}`}</p></div>
      </div>
      <div className="panel-actions"><button className={saved?'saved':''} onClick={toggleSaved} aria-label="Bookmark place"><Bookmark size={18} fill={saved?'currentColor':'none'}/></button></div>
    </div>
    <div className="panel-tabs">{tabs.map(t=><button key={t} className={tab===t?'active':''} onClick={()=>setTab(t)}>{t}</button>)}</div>
    <div className="panel-scroll">
      {tab==='Details' && <div className="overview-grid">
        <div className="destination-image">{manualHeroUrl?<img src={manualHeroUrl} alt={`Photograph of ${place.name}`} onError={()=>setManualHeroFailed(true)}/>:manualHero&&manualHeroFailed?<div className="image-placeholder"><MapPin size={32}/><span>Photographs currently unavailable.</span></div>:photosLoading?<div className="image-placeholder"><MapPin size={32}/><span>Loading photographs…</span></div>:photos[0]?.thumb?<img src={photos[0].thumb} alt={`Verified photograph of ${place.name}`} onError={()=>setPhotos([])}/>:<div className="image-placeholder"><MapPin size={32}/><span>Photographs currently unavailable.</span></div>}</div>
        <div className="overview-copy">{wikiLoading?<p>Loading temple information…</p>:<><h3>About this temple</h3><p>{wiki?.extract || place.description || 'Information currently unavailable.'}</p><h3>Religious significance</h3><p>{place.significance || 'Information currently unavailable.'}</p>{place.traditionNote&&<p className="source-note">Tradition note: {place.traditionNote}</p>}{manualHero&&manualHeroUrl&&<a className="source-link" href={manualHero.sourceUrl} target="_blank" rel="noreferrer">{manualHero.attribution} <ArrowUpRight size={13}/></a>}{wikiError&&<p className="source-note">Text source issue: {wikiError}</p>}<h3>Darshan timings</h3><p>Darshan timings not currently verified. Please check the official temple website before visiting.</p>{place.officialWebsite&&<a className="source-link" href={place.officialWebsite} target="_blank" rel="noreferrer">Official temple website <ArrowUpRight size={13}/></a>}<p className="source-note">Last verified: {place.lastVerified || 'Not available'}</p></>}</div>
      </div>}
      {tab==='History' && <div className="history-content"><h3>Historical timeline</h3><div className="timeline">{historyTimeline.map((event,index)=><article className="timeline-entry" key={`${event.title}-${index}`}><div className="timeline-marker"/><div className="timeline-copy"><small>{event.period}</small><h4>{event.title}</h4><p>{event.explanation}</p><div className="timeline-meta"><span>{event.verificationStatus}</span><a href={event.sourceUrl} target="_blank" rel="noreferrer">Source <ArrowUpRight size={12}/></a></div></div></article>)}</div>{wikiError&&<p className="source-note">Additional text source issue: {wikiError}</p>}</div>}
      {tab==='How to Reach' && <div className="route-tab">
        <h3>How to reach {place.name}</h3>
        {transport ? <div className="transport-grid">
          <article className="transport-card">
            <div className="transport-card-heading"><Navigation size={16}/><span><small>BY BUS</small><strong>{transport.bus.terminal}</strong></span></div>
            <p>Destination city: {transport.bus.city}<br/>Approximate distance: {transport.bus.distance}</p>
            <div className="transport-actions"><a href={transportBusUrls?.redBus} target="_blank" rel="noreferrer">Book on redBus <ArrowUpRight size={12}/></a><a href={transportBusUrls?.abhiBus} target="_blank" rel="noreferrer">Book on AbhiBus <ArrowUpRight size={12}/></a></div>
          </article>
          <article className="transport-card">
            <div className="transport-card-heading"><Building2 size={16}/><span><small>BY TRAIN</small><strong>{transport.train.station}</strong></span></div>
            <p>Station code: <b>{transport.train.code}</b><br/>Approximate distance: {transport.train.distance}</p>
            <div className="transport-actions"><a href="https://www.irctc.co.in/nget/train-search" target="_blank" rel="noreferrer">Book on IRCTC <ArrowUpRight size={12}/></a></div>
            <small className="transport-note">Destination station is shown above; IRCTC requires source and journey date to be entered.</small>
          </article>
          <article className="transport-card">
            <div className="transport-card-heading"><LocateFixed size={16}/><span><small>BY FLIGHT</small><strong>{transport.airport.name}</strong></span></div>
            <p>Airport code: <b>{transport.airport.code}</b><br/>Approximate distance: {transport.airport.distance}</p>
            <div className="transport-actions"><a href={googleFlights} target="_blank" rel="noreferrer">Search Google Flights <ArrowUpRight size={12}/></a><a href={makeMyTrip} target="_blank" rel="noreferrer">Search MakeMyTrip <ArrowUpRight size={12}/></a></div>
          </article>
          <article className="transport-card">
            <div className="transport-card-heading"><MapPin size={16}/><span><small>BY ROAD</small><strong>{transport.road.distance}</strong></span></div>
            <p>Estimated duration: {transport.road.duration}<br/>{transport.road.note}</p>
            <div className="transport-actions"><button className="primary-route-btn" onClick={useLocation}><LocateFixed size={14}/> Use My Location</button><a href={googleMapsUrl} target="_blank" rel="noreferrer">Get Directions <ArrowUpRight size={12}/></a></div>
            <p className="route-message">{geoMessage || 'Google Maps will use the temple coordinates as the destination.'}</p>
          </article>
        </div> : <p>Verified transport information currently unavailable.</p>}
      </div>}
      {tab==='Photos' && <div className="photo-tab"><h3>Image gallery</h3>{photosLoading?<p>Loading photographs…</p>:photos.length?<><div className="photo-grid">{photos.map((photo,index)=><button key={`${photo.title}-${index}`} type="button" className={`photo-card ${index===0?'primary-photo':''}`} onClick={()=>setExpandedPhoto(photo.thumb)} aria-label={`Expand ${photo.title}`}><img src={photo.thumb} alt={photo.title} onError={(event)=>{event.currentTarget.parentElement?.remove()}}/><div className="photo-info"><h4>{photo.title}</h4><small>{photo.license} · {photo.artist}</small><a href={photo.descriptionUrl||photo.sourceUrl} target="_blank" rel="noreferrer" onClick={(event)=>event.stopPropagation()}>Source <ArrowUpRight size={11}/></a></div></button>)}</div>{expandedPhoto&&<div className="photo-lightbox" role="dialog" aria-modal="true" onClick={()=>setExpandedPhoto(null)}><button aria-label="Close photograph" onClick={()=>setExpandedPhoto(null)}><X size={18}/></button><img src={expandedPhoto} alt={`Expanded photograph of ${place.name}`} onClick={(event)=>event.stopPropagation()} onError={()=>setExpandedPhoto(null)}/></div>}</>:<div className="empty-tab"><p>Photographs currently unavailable.</p>{photosError&&<p className="source-note">Commons lookup issue: {photosError}</p>}</div>}</div>}
    </div>
  </section>
}

function OpenFreeMap({ mapRef, center, zoom, places, selected, onSelect, styleName, onStyleError, onStyleLoading }:{ mapRef:MutableRefObject<maplibregl.Map|null>; center:[number,number]; zoom:number; places:Place[]; selected:Place|null; onSelect:(place:Place)=>void; styleName:'positron'|'liberty'; onStyleError:(message:string)=>void; onStyleLoading:(loading:boolean)=>void }) {
  const containerRef = useRef<HTMLDivElement|null>(null)
  const markerRef = useRef<maplibregl.Marker[]>([])
  const initialStyle = useRef(styleName)
  const lastStyle = useRef(styleName)

  useEffect(() => {
    if (!containerRef.current) return
    let cancelled = false
    onStyleLoading(true)

    const initialize = async () => {
      let url = `https://tiles.openfreemap.org/styles/${initialStyle.current}`
      let response = await fetch(url, { cache:'no-store' })

      if (!response.ok && initialStyle.current === 'positron') {
        url = 'https://tiles.openfreemap.org/styles/liberty'
        response = await fetch(url, { cache:'no-store' })
      }
      if (!response.ok) throw new Error(`OpenFreeMap style returned HTTP ${response.status}`)
      await response.json()
      if (cancelled || !containerRef.current) return

      const map = new maplibregl.Map({
        container: containerRef.current,
        style: url,
        center: [center[1], center[0]],
        zoom,
        attributionControl: { compact:true },
        pitchWithRotate:true
      })
      mapRef.current = map

      map.once('load', () => onStyleLoading(false))
      map.once('style.load', () => onStyleLoading(false))
      map.on('error', (event:any) => {
        console.error('[TOURRANK map resource error]', event?.error || event)
      })

      const resize = () => map.resize()
      const observer = new ResizeObserver(resize)
      observer.observe(containerRef.current)
      window.addEventListener('resize', resize)

      ;(containerRef.current as any).__tourrankCleanup = () => {
        observer.disconnect()
        window.removeEventListener('resize', resize)
        markerRef.current.forEach(marker => marker.remove())
        markerRef.current = []
        map.remove()
        mapRef.current = null
      }
    }

    initialize().catch(error => {
      if (cancelled) return
      console.error('[TOURRANK OpenFreeMap]', error)
      onStyleLoading(false)
      onStyleError('OpenFreeMap could not load. The fallback style is available.')
    })

    return () => {
      cancelled = true
      const cleanup = (containerRef.current as any)?.__tourrankCleanup
      if (cleanup) cleanup()
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    markerRef.current.forEach(marker => marker.remove())
    markerRef.current = []
    places.forEach(place => {
      const el = document.createElement('div')
      el.className = 'tourrank-marker-wrap'
      el.innerHTML = markerIcon(place, selected?.id === place.id)
      el.onclick = () => onSelect(place)
      markerRef.current.push(new maplibregl.Marker({ element:el, anchor:'bottom' }).setLngLat([place.lng,place.lat]).addTo(map))
    })
  }, [places, selected, onSelect])

  useEffect(() => {
    const map = mapRef.current
    if (!map || lastStyle.current === styleName) return

    const applyStyle = async () => {
      onStyleLoading(true)
      onStyleError('')
      const url = `https://tiles.openfreemap.org/styles/${styleName}`
      try {
        const response = await fetch(url, { cache:'no-store' })
        if (!response.ok) throw new Error(`OpenFreeMap style returned HTTP ${response.status}`)
        await response.json()

        lastStyle.current = styleName
        const camera = { center:map.getCenter(), zoom:map.getZoom(), bearing:map.getBearing(), pitch:map.getPitch() }
        map.once('style.load', () => {
          map.jumpTo({ center:camera.center, zoom:camera.zoom, bearing:camera.bearing, pitch:camera.pitch })
          onStyleLoading(false)
        })
        map.setStyle(url, { diff:false })
      } catch (error) {
        console.error('[TOURRANK style switch]', error)
        onStyleLoading(false)
        onStyleError(`Unable to load ${styleName}. Try the alternate map style.`)
      }
    }

    applyStyle()
  }, [styleName])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    map.flyTo({ center:[center[1],center[0]], zoom, duration:900 })
  }, [center, zoom])

  return <div ref={containerRef} className="tourrank-map" aria-label="Interactive map of Karnataka" />
}

export default App
