export type HistoricalTimelineEvent = {
  title: string
  period: string
  explanation: string
  sourceUrl: string
  verificationStatus: 'Verified documentary record' | 'Traditional account' | 'Limited reliable documentation'
}

const traditionalOrigin = (name: string, sourceUrl: string): HistoricalTimelineEvent => ({
  title: 'Traditional origin and manifestation',
  period: 'Traditional / mythological chronology',
  explanation: `${name} is traditionally revered as a manifestation of Shiva in the Jyotirlinga tradition. The traditional account is religious tradition, not a dated archaeological event.`,
  sourceUrl,
  verificationStatus: 'Traditional account'
})

const unavailableReference = (sourceUrl: string): HistoricalTimelineEvent => ({
  title: 'Earliest historical reference',
  period: 'Exact date not historically established.',
  explanation: 'A reliably documented earliest mention or precise establishment date could not be confirmed from the sources currently available in this application.',
  sourceUrl,
  verificationStatus: 'Limited reliable documentation'
})

export const TEMPLE_HISTORIES: Record<string, HistoricalTimelineEvent[]> = {
  somnath: [
    traditionalOrigin('Somnath', 'https://en.wikipedia.org/wiki/Somnath_temple'),
    { title:'Earliest historical documentation', period:'Historical references from the early medieval period', explanation:'Somnath is recorded in a long sequence of historical and literary accounts. The chronology of earlier structures is debated, and the traditional origin should not be treated as a precise construction date.', sourceUrl:'https://en.wikipedia.org/wiki/Somnath_temple', verificationStatus:'Limited reliable documentation' },
    { title:'Present temple reconstruction', period:'1947–1951', explanation:'The present Somnath temple was reconstructed after Indian independence following the restoration initiative led by Sardar Vallabhbhai Patel and completed under regional temple trust and government patronage.', sourceUrl:'https://somnath.org/', verificationStatus:'Verified documentary record' }
  ],
  mallikarjuna: [
    traditionalOrigin('Mallikarjuna Temple at Srisailam', 'https://en.wikipedia.org/wiki/Mallikarjuna_Temple,_Srisailam'),
    unavailableReference('https://en.wikipedia.org/wiki/Mallikarjuna_Temple,_Srisailam'),
    { title:'Historical temple complex', period:'Recorded from the medieval period onward', explanation:'Srisailam contains documented patronage and inscriptions associated with South Indian rulers. A precise original-construction date should not be inferred from later inscriptions.', sourceUrl:'https://srisailadevasthanam.org/', verificationStatus:'Verified documentary record' }
  ],
  mahakaleshwar: [
    traditionalOrigin('Mahakaleshwar', 'https://en.wikipedia.org/wiki/Mahakaleshwar_Jyotirlinga'),
    { title:'Early historical reference', period:'Historical accounts from the early medieval period', explanation:'Mahakaleshwar was established as an important Ujjain shrine in surviving historical literature and inscriptions. Exact dating of the earliest structure remains uncertain.', sourceUrl:'https://shrimahakalmandir.com/', verificationStatus:'Limited reliable documentation' },
    unavailableReference('https://en.wikipedia.org/wiki/Mahakaleshwar_Jyotirlinga')
  ],
  omkareshwar: [
    traditionalOrigin('Omkareshwar', 'https://en.wikipedia.org/wiki/Omkareshwar_Temple'),
    unavailableReference('https://en.wikipedia.org/wiki/Omkareshwar_Temple'),
    { title:'Present temple development', period:'Medieval and later periods', explanation:'The shrine comprises surviving later-period fabric and renovations. Exact dates and the identity of every earlier patron are not sufficiently established for this timeline.', sourceUrl:'https://en.wikipedia.org/wiki/Omkareshwar_Temple', verificationStatus:'Limited reliable documentation' }
  ],
  kedarnath: [
    traditionalOrigin('Kedarnath', 'https://en.wikipedia.org/wiki/Kedarnath_Temple'),
    { title:'Stone temple attribution', period:'Traditionally associated with the Mahabharata period; no exact archaeological construction date', explanation:'Traditional accounts associate Kedarnath with the Pandavas. This is a traditional origin narrative, separate from the documented history of the surviving stone temple.', sourceUrl:'https://badrinath-kedarnath.gov.in/', verificationStatus:'Traditional account' },
    unavailableReference('https://en.wikipedia.org/wiki/Kedarnath_Temple')
  ],
  bhimashankar: [
    traditionalOrigin('Bhimashankar', 'https://en.wikipedia.org/wiki/Bhimashankar_Temple'),
    unavailableReference('https://en.wikipedia.org/wiki/Bhimashankar_Temple'),
    { title:'Present architectural fabric', period:'Later reconstruction and Maratha-period development', explanation:'The surviving temple has later architectural elements associated with regional rebuilding and patronage. A precise commissioning date for every phase is not established in the sources available here.', sourceUrl:'https://en.wikipedia.org/wiki/Bhimashankar_Temple', verificationStatus:'Limited reliable documentation' }
  ],
  'kashi-vishwanath': [
    traditionalOrigin('Kashi Vishwanath', 'https://en.wikipedia.org/wiki/Kashi_Vishwanath_Temple'),
    { title:'Documented rebuilding history', period:'Medieval and early modern periods', explanation:'The shrine has a documented history of destruction and rebuilding. Precise chronology differs among sources, and later reconstructions are not the original ancient temple.', sourceUrl:'https://shrikashivishwanath.org/', verificationStatus:'Limited reliable documentation' },
    { title:'Present temple construction', period:'1780', explanation:'The present temple is commonly documented as having been constructed in 1780 under Queen Ahilyabai Holkar of Indore.', sourceUrl:'https://en.wikipedia.org/wiki/Kashi_Vishwanath_Temple', verificationStatus:'Verified documentary record' }
  ],
  trimbakeshwar: [
    traditionalOrigin('Trimbakeshwar', 'https://en.wikipedia.org/wiki/Trimbakeshwar_Temple'),
    unavailableReference('https://en.wikipedia.org/wiki/Trimbakeshwar_Temple'),
    { title:'Present temple construction', period:'18th century', explanation:'The present stone temple is associated with eighteenth-century Maratha-period reconstruction under Peshwa patronage. Exact commissioning and completion dates require further primary-document verification.', sourceUrl:'https://en.wikipedia.org/wiki/Trimbakeshwar_Temple', verificationStatus:'Limited reliable documentation' }
  ],
  vaidyanath: [
    traditionalOrigin('Baidyanath Jyotirlinga at Deoghar', 'https://en.wikipedia.org/wiki/Baidyanath_Temple'),
    unavailableReference('https://en.wikipedia.org/wiki/Baidyanath_Temple'),
    { title:'Present temple complex', period:'Historical and later developments', explanation:'The Deoghar shrine is a documented pilgrimage centre, but a precise original-construction date and complete reconstruction chronology are not established in the sources available here.', sourceUrl:'https://en.wikipedia.org/wiki/Baidyanath_Temple', verificationStatus:'Limited reliable documentation' }
  ],
  nageshwar: [
    traditionalOrigin('Nageshwar', 'https://en.wikipedia.org/wiki/Nageshwar_Jyotirlinga'),
    unavailableReference('https://en.wikipedia.org/wiki/Nageshwar_Jyotirlinga'),
    { title:'Present shrine', period:'Later modern reconstruction and development', explanation:'The present Nageshwar shrine is associated with later construction and continuing development near Dwarka. It should not be conflated with a dated ancient original structure.', sourceUrl:'https://en.wikipedia.org/wiki/Nageshwar_Jyotirlinga', verificationStatus:'Limited reliable documentation' }
  ],
  ramanathaswamy: [
    traditionalOrigin('Ramanathaswamy', 'https://en.wikipedia.org/wiki/Ramanathaswamy_Temple'),
    { title:'Documented temple and patronage history', period:'Medieval and later centuries', explanation:'The temple complex grew through documented Tamil royal patronage and later additions. Traditional origin, earliest mention and present structural phases should be distinguished.', sourceUrl:'https://en.wikipedia.org/wiki/Ramanathaswamy_Temple', verificationStatus:'Limited reliable documentation' },
    unavailableReference('https://en.wikipedia.org/wiki/Ramanathaswamy_Temple')
  ],
  grishneshwar: [
    traditionalOrigin('Grishneshwar', 'https://en.wikipedia.org/wiki/Grishneshwar_Temple'),
    unavailableReference('https://en.wikipedia.org/wiki/Grishneshwar_Temple'),
    { title:'Present temple reconstruction', period:'Later reconstructed period', explanation:'The present temple is a later reconstruction near Ellora and is not documented as an original ancient surviving structure. A precise commissioning date is not established in the sources available here.', sourceUrl:'https://en.wikipedia.org/wiki/Grishneshwar_Temple', verificationStatus:'Limited reliable documentation' }
  ]
}

export function getTempleHistory(id: string): HistoricalTimelineEvent[] {
  return TEMPLE_HISTORIES[id] || [
    traditionalOrigin('This Jyotirlinga', 'https://en.wikipedia.org/wiki/Jyotirlinga'),
    unavailableReference('https://en.wikipedia.org/wiki/Jyotirlinga')
  ]
}
