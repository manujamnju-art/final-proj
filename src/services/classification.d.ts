export type ClassificationResult = {
  category: string
  reason: string
  confidence: 'high' | 'medium' | 'low'
  verificationStatus: 'verified' | 'verification-needed' | 'excluded' | 'unverified'
}

export function classifyDestination(tags?: Record<string, unknown>): ClassificationResult
export function deduplicatePlaces(places?: any[]): any[]
export function geofencePlace(place: { lat:number; lng:number }, bounds?: { south:number; north:number; west:number; east:number }): boolean
