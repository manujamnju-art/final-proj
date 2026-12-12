export type Jyotirlinga = {
  id: string
  name: string
  alternateNames: string[]
  lat: number
  lng: number
  address: string
  district: string
  state: string
  description: string
  significance: string
  history: string
  traditionNote?: string
  officialWebsite?: string
  sourceUrl: string
  wikipediaTitle: string
  wikidataId?: string
  architecture?: string
  traditions?: string
  imageQuery: string
  lastVerified: string
  nearestRailway?: string
  nearestAirport?: string
  railDistance?: string
  airportDistance?: string
  roadConnectivity?: string
  accessNote?: string
}

export const JYOTIRLINGAS: Jyotirlinga[] = [
  {
    id:'somnath', name:'Somnath Jyotirlinga', alternateNames:['Somnath Temple','Somnath Mahadev'], lat:20.8880, lng:70.4013,
    address:'Prabhas Patan, Veraval', district:'Gir Somnath', state:'Gujarat',
    description:'Somnath Temple stands on the western coast of Gujarat near the confluence of the Hiranya, Kapila and Saraswati rivers in tradition. It is one of the twelve recognised Jyotirlinga shrines.',
    significance:'The temple is traditionally regarded as the first among the twelve Jyotirlingas and is associated with Shiva worship and pilgrimage traditions.',
    history:'The present temple complex is a modern reconstruction with a long history of destruction and rebuilding documented through inscriptions and historical accounts.',
    officialWebsite:'https://somnath.org/', sourceUrl:'https://en.wikipedia.org/wiki/Somnath_temple', wikipediaTitle:'Somnath temple', imageQuery:'Somnath temple Gujarat', lastVerified:'2026-12-11',
    nearestRailway:'Veraval Junction', nearestAirport:'Diu Airport', roadConnectivity:'Veraval has road links from the Saurashtra region. Local taxis and buses connect Prabhas Patan.'
  },
  {
    id:'mallikarjuna', name:'Mallikarjuna Jyotirlinga', alternateNames:['Srisailam Mallikarjuna Temple'], lat:16.0738, lng:78.8681,
    address:'Srisailam', district:'Nandyal', state:'Andhra Pradesh',
    description:'Mallikarjuna Temple is located in Srisailam in the Nallamala hills and is traditionally honoured as a Jyotirlinga shrine and as a Shakti Peetha.',
    significance:'It is associated with the union of Shiva and Parvati as Mallikarjuna and Bhramaramba within the Srisailam sacred complex.',
    history:'The temple complex contains documented temple architecture and inscriptions spanning several historical periods.',
    officialWebsite:'https://srisailadevasthanam.org/', sourceUrl:'https://en.wikipedia.org/wiki/Mallikarjuna_Temple,_Srisailam', wikipediaTitle:'Mallikarjuna Temple, Srisailam', imageQuery:'Mallikarjuna Temple Srisailam', lastVerified:'2026-12-11',
    nearestRailway:'Markapur Road / Kurnool', nearestAirport:'Rajiv Gandhi International Airport, Hyderabad', roadConnectivity:'Srisailam is reached by road from Andhra Pradesh and Telangana. Hill roads and regulated ghat traffic may apply.'
  },
  {
    id:'mahakaleshwar', name:'Mahakaleshwar Jyotirlinga', alternateNames:['Mahakaleshwar Temple'], lat:23.1828, lng:75.7682,
    address:'Jaisinghpura, Ujjain', district:'Ujjain', state:'Madhya Pradesh',
    description:'Mahakaleshwar Temple is located beside the Shipra river in Ujjain and is traditionally considered one of the twelve Jyotirlingas.',
    significance:'Mahakaleshwar is renowned for the south-facing Shiva lingam and the traditional temple worship of Kal Bairava and Mahakal.',
    history:'The temple has been rebuilt and restored over historical periods and remains an important centre of Shaivism and Ujjain pilgrimage.',
    officialWebsite:'https://shrimahakalmandir.com/', sourceUrl:'https://en.wikipedia.org/wiki/Mahakaleshwar_Jyotirlinga', wikipediaTitle:'Mahakaleshwar Jyotirlinga', imageQuery:'Mahakaleshwar Temple Ujjain', lastVerified:'2026-12-11',
    nearestRailway:'Ujjain Junction', nearestAirport:'Devi Ahilyabai Holkar Airport, Indore', roadConnectivity:'Ujjain is connected by train and road to Indore, Ratlam and western Madhya Pradesh.'
  },
  {
    id:'omkareshwar', name:'Omkareshwar Jyotirlinga', alternateNames:['Omkareshwar Temple'], lat:22.2455, lng:76.1418,
    address:'Mandhata Island, Omkareshwar', district:'Khandwa', state:'Madhya Pradesh',
    description:'Omkareshwar Temple stands on Mandhata Island on the Narmada river and is traditionally counted among the twelve Jyotirlingas.',
    significance:'The island and river setting are central to the temple tradition, with Mamaleshwar Temple on the opposite bank associated with the wider sacred complex.',
    history:'The shrine includes medieval and later temple architecture and is historically connected with the Narmada pilgrimage route.',
    sourceUrl:'https://en.wikipedia.org/wiki/Omkareshwar_Temple', wikipediaTitle:'Omkareshwar Temple', imageQuery:'Omkareshwar Temple Mandhata', lastVerified:'2026-12-11',
    nearestRailway:'Omkareshwar Road', nearestAirport:'Devi Ahilyabai Holkar Airport, Indore', roadConnectivity:'Omkareshwar is reached by road and local bridge or boat connections depending on route and water conditions.'
  },
  {
    id:'kedarnath', name:'Kedarnath Jyotirlinga', alternateNames:['Kedarnath Temple'], lat:30.7346, lng:79.0669,
    address:'Kedarnath', district:'Rudraprayag', state:'Uttarakhand',
    description:'Kedarnath Temple is a high-altitude Shiva shrine in the Garhwal Himalaya near the Mandakini river.',
    significance:'It is traditionally honoured as a Jyotirlinga and is one of the holiest centres in the Char Dham and Panch Kedar traditions.',
    history:'The stone temple is associated with ancient pilgrimage traditions and has been documented by historical and archaeological sources.',
    officialWebsite:'https://badrinath-kedarnath.gov.in/', sourceUrl:'https://en.wikipedia.org/wiki/Kedarnath_Temple', wikipediaTitle:'Kedarnath Temple', imageQuery:'Kedarnath Temple Uttarakhand', lastVerified:'2026-12-11',
    nearestRailway:'Rishikesh Railway Station', nearestAirport:'Jolly Grant Airport, Dehradun', roadConnectivity:'Road access reaches Gaurikund. The final pilgrimage approach is on foot or by officially regulated pony, palanquin or helicopter services.',
    accessNote:'The temple is seasonally open. Final road access does not reach the temple entrance; trekking and official seasonal transport rules apply.'
  },
  {
    id:'bhimashankar', name:'Bhimashankar Jyotirlinga', alternateNames:['Bhimashankar Temple'], lat:19.0720, lng:73.5350,
    address:'Bhimashankar, Khed Taluka', district:'Pune', state:'Maharashtra',
    description:'Bhimashankar Temple is located in the Sahyadri hills and is traditionally one of the twelve Jyotirlingas.',
    significance:'The shrine is closely associated with Shiva traditions and the surrounding Bhimashankar wildlife sanctuary.',
    history:'The present temple is known for its Nagara-style and later Maratha architectural elements and historical patronage.',
    sourceUrl:'https://en.wikipedia.org/wiki/Bhimashankar_Temple', wikipediaTitle:'Bhimashankar Temple', imageQuery:'Bhimashankar Temple Maharashtra', lastVerified:'2026-12-11',
    nearestRailway:'Pune Junction', nearestAirport:'Pune Airport', roadConnectivity:'Bhimashankar is reached by road from Pune and Nashik. The final approach includes forest and hill roads.'
  },
  {
    id:'kashi-vishwanath', name:'Kashi Vishwanath Jyotirlinga', alternateNames:['Vishwanath Temple','Kashi Vishwanath Temple'], lat:25.3109, lng:83.0107,
    address:'Lahori Tola, Varanasi', district:'Varanasi', state:'Uttar Pradesh',
    description:'Kashi Vishwanath Temple is located on the western bank of the Ganga in Varanasi and is one of the most prominent Jyotirlinga shrines.',
    significance:'The shrine is central to Kashi’s long tradition of Shiva worship and pilgrimage along the Ganga.',
    history:'The present temple complex reflects repeated rebuilding and major modern conservation and corridor development.',
    officialWebsite:'https://shrikashivishwanath.org/', sourceUrl:'https://en.wikipedia.org/wiki/Kashi_Vishwanath_Temple', wikipediaTitle:'Kashi Vishwanath Temple', imageQuery:'Kashi Vishwanath Temple Varanasi', lastVerified:'2026-12-11',
    nearestRailway:'Varanasi Junction', nearestAirport:'Lal Bahadur Shastri Airport, Varanasi', roadConnectivity:'The temple is served by Varanasi city roads, public transport and local pedestrian approaches through the old city.'
  },
  {
    id:'trimbakeshwar', name:'Trimbakeshwar Jyotirlinga', alternateNames:['Trimbakeshwar Temple','Trimbak Jyotirlinga'], lat:19.9327, lng:73.5278,
    address:'Trimbak', district:'Nashik', state:'Maharashtra',
    description:'Trimbakeshwar Temple is located near Nashik at the foothills near the source region of the Godavari river.',
    significance:'The temple is traditionally revered as a Jyotirlinga and is associated with the sacred Godavari pilgrimage region.',
    history:'The present stone temple is associated with eighteenth-century Maratha-period reconstruction and subsequent conservation.',
    sourceUrl:'https://en.wikipedia.org/wiki/Trimbakeshwar_Temple', wikipediaTitle:'Trimbakeshwar Temple', imageQuery:'Trimbakeshwar Temple Trimbak', lastVerified:'2026-12-11',
    nearestRailway:'Nashik Road', nearestAirport:'Nashik Airport', roadConnectivity:'Trimbak is connected by road with Nashik and the broader western Maharashtra road network.'
  },
  {
    id:'vaidyanath', name:'Baidyanath (Vaidyanath) Jyotirlinga', alternateNames:['Baba Baidyanath','Vaidyanath Temple'], lat:24.4928, lng:86.6993,
    address:'Deoghar', district:'Deoghar', state:'Jharkhand',
    description:'Baidyanath Temple in Deoghar is traditionally recognised as a Jyotirlinga, particularly in the common northern and eastern Indian pilgrimage traditions.',
    significance:'The shrine is central to the Shravan month pilgrimage and the Baidyanath Dham tradition.',
    history:'The temple complex has a long regional history and receives major documented pilgrimage during Shravan.',
    traditionNote:'Some traditional and regional accounts identify Vaidyanath differently. This record follows the commonly recognised Deoghar identification requested for the application.',
    sourceUrl:'https://en.wikipedia.org/wiki/Baidyanath_Temple', wikipediaTitle:'Baidyanath Temple', imageQuery:'Baidyanath Temple Deoghar', lastVerified:'2026-12-11',
    nearestRailway:'Jasidih Junction / Deoghar', nearestAirport:'Deoghar Airport', roadConnectivity:'Deoghar is connected by road and rail to Jharkhand and eastern India.'
  },
  {
    id:'nageshwar', name:'Nageshwar Jyotirlinga', alternateNames:['Nageshwar Temple','Nagnath Temple'], lat:22.3456, lng:69.0861,
    address:'near Dwarka', district:'Devbhumi Dwarka', state:'Gujarat',
    description:'Nageshwar Temple is located on the Gulf of Kutch side near Dwarka and is traditionally counted among the twelve Jyotirlingas.',
    significance:'The shrine is associated with Shiva as Nageshwar and is part of the Dwarka pilgrimage circuit.',
    history:'The present temple and surrounding complex reflect later modern reconstruction and continuing pilgrimage development.',
    sourceUrl:'https://en.wikipedia.org/wiki/Nageshwar_Jyotirlinga', wikipediaTitle:'Nageshwar Jyotirlinga', imageQuery:'Nageshwar Temple Dwarka Gujarat', lastVerified:'2026-12-11',
    nearestRailway:'Dwarka', nearestAirport:'Jamnagar Airport', roadConnectivity:'Dwarka and nearby highways provide road access, with local transport for the temple.'
  },
  {
    id:'ramanathaswamy', name:'Ramanathaswamy Jyotirlinga', alternateNames:['Rameswaram Temple'], lat:9.2881, lng:79.3129,
    address:'Rameswaram', district:'Ramanathapuram', state:'Tamil Nadu',
    description:'Ramanathaswamy Temple is located on Rameswaram Island and is traditionally considered a Jyotirlinga shrine.',
    significance:'The temple is central to the Kashi-Rameswaram pilgrimage tradition and is known for its long corridors and sacred temple tanks.',
    history:'The temple complex contains long documented architectural additions and is closely associated with Tamil temple history.',
    sourceUrl:'https://en.wikipedia.org/wiki/Ramanathaswamy_Temple', wikipediaTitle:'Ramanathaswamy Temple', imageQuery:'Ramanathaswamy Temple Rameswaram', lastVerified:'2026-12-11',
    nearestRailway:'Rameswaram', nearestAirport:'Madurai Airport', roadConnectivity:'Rameswaram is reached by road and rail via Pamban rail and road bridges.'
  },
  {
    id:'grishneshwar', name:'Grishneshwar Jyotirlinga', alternateNames:['Ghushmeshwar Temple','Grishneshwar Temple'], lat:20.0248, lng:75.1697,
    address:'Verul/Ellora', district:'Chhatrapati Sambhajinagar', state:'Maharashtra',
    description:'Grishneshwar Temple is located near Ellora in Maharashtra and is traditionally counted as the twelfth Jyotirlinga.',
    significance:'The shrine is closely associated with the Ellora pilgrimage region and Shaivite tradition.',
    history:'The present temple is known for later reconstruction and red-stone architecture near the Ellora caves.',
    sourceUrl:'https://en.wikipedia.org/wiki/Grishneshwar_Temple', wikipediaTitle:'Grishneshwar Temple', imageQuery:'Grishneshwar Temple Ellora', lastVerified:'2026-12-11',
    nearestRailway:'Chhatrapati Sambhajinagar Railway Station', nearestAirport:'Chhatrapati Sambhajinagar Airport', roadConnectivity:'Ellora is reached by road from Chhatrapati Sambhajinagar. Local transport is available.'
  }
]
