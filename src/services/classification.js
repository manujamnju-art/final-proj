export function classifyDestination(tags = {}) {
  const t = Object.fromEntries(Object.entries(tags).map(([key, value]) => [key, String(value ?? '').toLowerCase().trim()]))

  const result = (category, reason, confidence, verificationStatus='verified') => ({ category, reason, confidence, verificationStatus })

  if (t.natural === 'beach') return result('beach', 'natural=beach', 'high')
  if (t.tourism === 'beach') return result('beach', 'tourism=beach', 'high')

  if (t.shop === 'mall' || t.amenity === 'shopping_centre') {
    return t.shop === 'mall' || t.name || t['name:en']
      ? result('mall', 'explicit mall or shopping-centre tag', 'high')
      : result('unclassified', 'Shopping facility lacks a destination name', 'low', 'unverified')
  }
  if (t.shop && t.shop !== 'mall') return result('unclassified', 'Individual retail shop; not a mall', 'high', 'excluded')

  if (t.amenity === 'place_of_worship') {
    return result('devotional', 'amenity=place_of_worship', 'high')
  }

  if (t.amenity === 'museum' || t.tourism === 'museum') return result('museum', 'explicit museum tag', 'high')

  if (t.historic === 'fort' || t.historic === 'palace' || t.historic === 'castle' || t.historic === 'archaeological_site' || t.historic === 'monument' || t.historic === 'memorial')
    return result('monument', `historic=${t.historic}`, 'high')
  if (t.tourism === 'attraction' && (t.historic || t.heritage || t.man_made === 'monument'))
    return result('monument', 'tourism=attraction combined with historic/heritage/monument tag', 'high')
  if (t.tourism === 'attraction') return result('unclassified', 'Generic tourism=attraction without explicit category evidence', 'low', 'unverified')

  if (t.leisure === 'nature_reserve' || t.leisure === 'park' || t.leisure === 'garden' || t.boundary === 'protected_area') {
    if (t.name || t['name:en']) return result('nature', 'explicit named nature, park or protected-area tag', 'high')
  }
  if (t.natural === 'peak' || t.natural === 'waterfall' || t.natural === 'lake' || t.natural === 'spring' || t.natural === 'wood')
    return result('nature', `natural=${t.natural}`, 'high')
  if (t.landuse === 'forest') return result('nature', 'landuse=forest', 'high')

  if (t.leisure === 'park' || t.leisure === 'garden') return result('park', `leisure=${t.leisure}`, 'high')

  if (t.amenity === 'restaurant' || t.amenity === 'cafe' || t.amenity === 'fast_food')
    return result('restaurant', `amenity=${t.amenity}`, 'high')
  if (t.amenity === 'cinema' || t.amenity === 'theatre' || t.tourism === 'theme_park')
    return result('entertainment', 'explicit entertainment tag', 'high')

  return result('unclassified', 'No explicit TOURRANK category tag matched', 'low', 'unverified')
}

export function deduplicatePlaces(places = []) {
  const unique = new Map()
  for (const place of places) {
    const identifier = place.wikidata ? `wikidata:${place.wikidata}` : place.sourceId ? `osm:${place.sourceId}` : `name:${String(place.name || '').trim().toLowerCase()}`
    if (!unique.has(identifier)) unique.set(identifier, place)
  }
  return [...unique.values()]
}

export function geofencePlace(place, bounds) {
  if (!bounds) return true
  return place.lat >= bounds.south && place.lat <= bounds.north && place.lng >= bounds.west && place.lng <= bounds.east
}
