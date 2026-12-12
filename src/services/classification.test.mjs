import test from 'node:test'
import assert from 'node:assert/strict'
import { classifyDestination, deduplicatePlaces, geofencePlace } from './classification.js'

const examples = [
  [{ historic:'fort', name:'Bangalore Fort' }, 'monument-or-historical'],
  [{ historic:'palace', name:'Bangalore Palace' }, 'historical'],
  [{ amenity:'place_of_worship', religion:'hindu', name:'ISKCON Temple' }, 'devotional'],
  [{ amenity:'museum', name:'National Gallery' }, 'museum'],
  [{ shop:'mall', name:'UB City' }, 'mall'],
  [{ shop:'clothes', name:'Clothing Store' }, 'unclassified'],
  [{ natural:'beach', name:'Gokarna Beach' }, 'beach'],
  [{ natural:'lake', name:'Ulsoor Lake' }, 'nature'],
  [{ leisure:'park', name:'Cubbon Park' }, 'nature'],
  [{ amenity:'school', name:'Ordinary School' }, 'unclassified']
]

test('strict positive and negative category examples', () => {
  assert.equal(classifyDestination(examples[0][0]).category, 'monument')
  assert.equal(classifyDestination(examples[1][0]).category, 'monument')
  assert.equal(classifyDestination(examples[2][0]).category, 'devotional')
  assert.equal(classifyDestination(examples[3][0]).category, 'museum')
  assert.equal(classifyDestination(examples[4][0]).category, 'mall')
  assert.equal(classifyDestination(examples[5][0]).category, 'unclassified')
  assert.equal(classifyDestination(examples[6][0]).category, 'beach')
  assert.equal(classifyDestination(examples[7][0]).category, 'nature')
  assert.equal(classifyDestination(examples[8][0]).category, 'nature')
  assert.equal(classifyDestination(examples[9][0]).category, 'unclassified')
})

test('mall requires explicit mall or shopping-centre tag', () => {
  assert.equal(classifyDestination({ shop:'mall', name:'Phoenix Marketcity' }).category, 'mall')
  assert.equal(classifyDestination({ shop:'clothes', name:'Retail Shop' }).category, 'unclassified')
})

test('lake is not a beach', () => {
  assert.notEqual(classifyDestination({ natural:'lake', name:'Ulsoor Lake' }).category, 'beach')
})

test('deduplicate places by Wikidata or OSM stable identifier', () => {
  const places = [{ sourceId:'node/1', name:'A' }, { sourceId:'node/1', name:'A duplicate' }, { wikidata:'Q123', name:'B' }, { wikidata:'Q123', name:'B duplicate' }]
  assert.equal(deduplicatePlaces(places).length, 2)
})

test('geofence uses Karnataka coordinates', () => {
  const bounds = { south:11.5, north:18.5, west:74, east:78.6 }
  assert.equal(geofencePlace({ lat:12.97, lng:77.59 }, bounds), true)
  assert.equal(geofencePlace({ lat:28.61, lng:77.20 }, bounds), false)
})
