export type TempleTransport = {
  bus: { terminal: string; city: string; distance: string }
  train: { station: string; code: string; distance: string }
  airport: { name: string; code: string; city: string; distance: string }
  road: { distance: string; duration: string; note: string }
}

export const TEMPLE_TRANSPORT: Record<string, TempleTransport> = {
  somnath: { bus:{terminal:'Veraval GSRTC Bus Station',city:'Veraval',distance:'Approximately 7 km'}, train:{station:'Veraval Junction',code:'VRL',distance:'Approximately 7 km'}, airport:{name:'Diu Airport',code:'DIU',city:'Diu',distance:'Approximately 75–80 km'}, road:{distance:'Approximately 7 km from Veraval',duration:'Approx. 15–20 minutes',note:'Reach Prabhas Patan by road from Veraval or nearby Saurashtra cities.'}},
  mallikarjuna: { bus:{terminal:'Srisailam Main Bus Stand',city:'Srisailam',distance:'Approximately 1–2 km'}, train:{station:'Markapur Road Junction',code:'MRK',distance:'Approximately 85–100 km'}, airport:{name:'Rajiv Gandhi International Airport',code:'HYD',city:'Hyderabad',distance:'Approximately 215–230 km'}, road:{distance:'Approximately 215–230 km by road from Hyderabad',duration:'Approx. 5–6 hours',note:'Hill roads and regulated ghat traffic may apply.'}},
  mahakaleshwar: { bus:{terminal:'Dewas Gate Bus Stand',city:'Ujjain',distance:'Approximately 2–3 km'}, train:{station:'Ujjain Junction',code:'UJN',distance:'Approximately 2 km'}, airport:{name:'Devi Ahilyabai Holkar Airport',code:'IDR',city:'Indore',distance:'Approximately 55–60 km'}, road:{distance:'Approximately 55–60 km from Indore',duration:'Approx. 1.5 hours',note:'Regular road and rail connections serve Ujjain.'}},
  omkareshwar: { bus:{terminal:'Omkareshwar Bus Stand',city:'Omkareshwar',distance:'Approximately 1–3 km'}, train:{station:'Omkareshwar Road',code:'OM',distance:'Approximately 12–15 km'}, airport:{name:'Devi Ahilyabai Holkar Airport',code:'IDR',city:'Indore',distance:'Approximately 75–80 km'}, road:{distance:'Approximately 75–80 km from Indore',duration:'Approx. 2 hours',note:'Local bridge/road access depends on the route and river conditions.'}},
  kedarnath: { bus:{terminal:'Rishikesh ISBT',city:'Rishikesh',distance:'Approximately 220 km to Gaurikund roadhead'}, train:{station:'Rishikesh Railway Station',code:'RKSH',distance:'Approximately 220 km to Gaurikund roadhead'}, airport:{name:'Jolly Grant Airport',code:'DED',city:'Dehradun',distance:'Approximately 250 km to Gaurikund roadhead'}, road:{distance:'Approximately 220–250 km to Gaurikund',duration:'Varies greatly by weather and road conditions',note:'Road travel ends at Gaurikund; the final trek to Kedarnath Temple is approximately 16–18 km and subject to seasonal access.'}},
  bhimashankar: { bus:{terminal:'Pune Shivajinagar Bus Stand',city:'Pune',distance:'Approximately 110–120 km'}, train:{station:'Pune Junction',code:'PUNE',distance:'Approximately 110–120 km'}, airport:{name:'Pune Airport',code:'PNQ',city:'Pune',distance:'Approximately 125–135 km'}, road:{distance:'Approximately 110–120 km from Pune',duration:'Approx. 3–4 hours',note:'The final approach includes forest and hill roads.'}},
  'kashi-vishwanath': { bus:{terminal:'Varanasi Cantt/ISBT Bus Terminal',city:'Varanasi',distance:'Approximately 4–8 km'}, train:{station:'Varanasi Junction',code:'BSB',distance:'Approximately 5–7 km'}, airport:{name:'Lal Bahadur Shastri Airport',code:'VNS',city:'Varanasi',distance:'Approximately 25–30 km'}, road:{distance:'Approximately 5–8 km from Varanasi city centre',duration:'Approx. 20–40 minutes',note:'Old-city pedestrian approaches may be required.'}},
  trimbakeshwar: { bus:{terminal:'Nashik Central Bus Stand',city:'Nashik',distance:'Approximately 28–32 km'}, train:{station:'Nashik Road Junction',code:'NK',distance:'Approximately 38–42 km'}, airport:{name:'Nashik Airport',code:'ISK',city:'Nashik',distance:'Approximately 55–60 km'}, road:{distance:'Approximately 28–32 km from Nashik',duration:'Approx. 45–60 minutes',note:'Regular bus and taxi connections operate via Trimbak Road.'}},
  vaidyanath: { bus:{terminal:'Deoghar Bus Stand',city:'Deoghar',distance:'Approximately 2–4 km'}, train:{station:'Jasidih Junction',code:'JSM',distance:'Approximately 7–10 km'}, airport:{name:'Deoghar Airport',code:'DGH',city:'Deoghar',distance:'Approximately 8–12 km'}, road:{distance:'Approximately 2–4 km from Deoghar centre',duration:'Approx. 10–20 minutes',note:'Shravan-season road traffic may be heavy.'}},
  nageshwar: { bus:{terminal:'Dwarka Bus Station',city:'Dwarka',distance:'Approximately 18–22 km'}, train:{station:'Dwarka Junction',code:'DWK',distance:'Approximately 18–22 km'}, airport:{name:'Jamnagar Airport',code:'JAM',city:'Jamnagar',distance:'Approximately 130–140 km'}, road:{distance:'Approximately 18–22 km from Dwarka',duration:'Approx. 30–45 minutes',note:'Local road transport is available from Dwarka.'}},
  ramanathaswamy: { bus:{terminal:'Rameswaram Bus Stand',city:'Rameswaram',distance:'Approximately 1–2 km'}, train:{station:'Rameswaram Railway Station',code:'RMM',distance:'Approximately 1–2 km'}, airport:{name:'Madurai Airport',code:'IXM',city:'Madurai',distance:'Approximately 170–175 km'}, road:{distance:'Approximately 170–175 km from Madurai',duration:'Approx. 3.5–4.5 hours',note:'Pamban road and rail bridges provide access to Rameswaram Island.'}},
  grishneshwar: { bus:{terminal:'Chhatrapati Sambhajinagar Central Bus Stand',city:'Chhatrapati Sambhajinagar',distance:'Approximately 28–32 km'}, train:{station:'Chhatrapati Sambhajinagar Railway Station',code:'AWB',distance:'Approximately 28–32 km'}, airport:{name:'Chhatrapati Sambhajinagar Airport',code:'IXU',city:'Chhatrapati Sambhajinagar',distance:'Approximately 35–40 km'}, road:{distance:'Approximately 28–32 km from the city',duration:'Approx. 45–60 minutes',note:'Regular road transport is available to Ellora/Verul.'}}
}

export function getTempleTransport(id: string): TempleTransport | undefined {
  return TEMPLE_TRANSPORT[id]
}

export function busBookingUrls(city: string) {
  const destination = encodeURIComponent(city)
  return {
    redBus: `https://www.redbus.in/bus-tickets/${destination}`,
    abhiBus: 'https://www.abhibus.com/'
  }
}

export function googleFlightsUrl(code: string, city: string) {
  const destination = encodeURIComponent(code || city)
  return `https://www.google.com/travel/flights?hl=en&curr=INR&destination=${destination}`
}

export function makeMyTripUrl(city: string) {
  return `https://www.makemytrip.com/flights/?source=google&city=${encodeURIComponent(city)}`
}
