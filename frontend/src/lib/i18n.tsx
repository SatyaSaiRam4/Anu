import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type Lang = 'en' | 'te'

const dict = {
  openInvitation: ['Open Wedding Invitation', 'ఆహ్వాన పత్రికను తెరవండి'],
  skip: ['Skip', 'దాటవేయండి'],
  youAreInvited: ['You are cordially invited', 'మీకు సాదర ఆహ్వానం'],
  weddsCelebration: ['to celebrate the wedding of', 'వివాహ మహోత్సవానికి'],
  viewInvitation: ['View Invitation', 'ఆహ్వానం చూడండి'],
  getDirections: ['Get Directions', 'దారి చూపండి'],
  sendBlessings: ['Send Wishes', 'శుభాకాంక్షలు పంపండి'],
  countdownTitle: ['Counting down to the Muhurtham', 'ముహూర్తానికి మిగిలిన సమయం'],
  countdownTitleDay: ['Counting down to the wedding day', 'వివాహ దినానికి మిగిలిన సమయం'],
  days: ['Days', 'రోజులు'],
  hours: ['Hours', 'గంటలు'],
  minutes: ['Minutes', 'నిమిషాలు'],
  seconds: ['Seconds', 'సెకన్లు'],
  married: ['Happily married!', 'వివాహం శుభప్రదంగా జరిగింది!'],
  home: ['Home', 'ముఖపుట'],
  invitation: ['Invitation', 'ఆహ్వానం'],
  couple: ['The Couple', 'వధూవరులు'],
  events: ['Celebrations', 'వేడుకలు'],
  location: ['Venue', 'వేదిక'],
  gallery: ['Gallery', 'చిత్రమాలిక'],
  wishes: ['Wishes', 'శుభాకాంక్షలు'],
  muhurtham: ['Muhurtham', 'ముహూర్తం'],
  weddingDate: ['Wedding Date', 'వివాహ తేదీ'],
  venue: ['Venue', 'వేదిక'],
  downloadInvitation: ['Download Invitation', 'ఆహ్వానం డౌన్‌లోడ్'],
  shareWhatsApp: ['Share on WhatsApp', 'వాట్సాప్‌లో పంచుకోండి'],
  watchInvitation: ['Watch the Invitation', 'ఆహ్వాన వీడియో'],
  daughterOf: ['Daughter of', 'పుత్రిక'],
  sonOf: ['Son of', 'పుత్రుడు'],
  bride: ['Bride', 'వధువు'],
  groom: ['Groom', 'వరుడు'],
  ourStory: ['Our Story', 'మా కథ'],
  engagement: ['Engagement', 'నిశ్చితార్థం'],
  copyAddress: ['Copy Address', 'చిరునామా కాపీ'],
  copied: ['Copied!', 'కాపీ అయింది!'],
  shareLocation: ['Share Location', 'లొకేషన్ పంపండి'],
  contacts: ['Family Contacts', 'కుటుంబ సంప్రదింపులు'],
  parking: ['Parking', 'పార్కింగ్'],
  venueSoon: ['Venue details will be shared soon.', 'వేదిక వివరాలు త్వరలో తెలియజేస్తాము.'],
  blessTitle: ['Bless the Beautiful Couple', 'ఆశీర్వదించండి'],
  blessTitleTe: ['మీ ఆశీర్వాదాలు అందించండి', 'మీ ఆశీర్వాదాలు అందించండి'],
  yourName: ['Your name', 'మీ పేరు'],
  relationship: ['Relationship to the couple (optional)', 'వధూవరులతో బంధుత్వం (ఐచ్ఛికం)'],
  relationshipPh: ['e.g. Bride’s uncle, College friend', 'ఉదా: పెళ్లికూతురి మామయ్య'],
  yourBlessing: ['Your wishes', 'మీ శుభాకాంక్షలు'],
  blessingPh: ['Write your wishes in English or తెలుగు…', 'మీ శుభాకాంక్షలు తెలుగులో లేదా English లో రాయండి…'],
  addPhoto: ['Add your photo (optional)', 'మీ ఫోటో జోడించండి (ఐచ్ఛికం)'],
  takePhoto: ['Take Photo', 'ఫోటో తీయండి'],
  choosePhoto: ['Choose Photo', 'ఫోటో ఎంచుకోండి'],
  submitBlessing: ['Send Wishes', 'శుభాకాంక్షలు పంపండి'],
  sending: ['Sending…', 'పంపుతున్నాం…'],
  thankYou: ['Thank you for your wishes!', 'మీ శుభాకాంక్షలకు ధన్యవాదాలు!'],
  pendingNote: [
    'Your blessing will appear on the wall once the family reviews it.',
    'కుటుంబ సభ్యులు పరిశీలించిన తర్వాత మీ ఆశీర్వాదం ప్రదర్శించబడుతుంది.',
  ],
  downloadCard: ['Download Wishes Card', 'శుభాకాంక్షల కార్డు డౌన్‌లోడ్'],
  blessAgain: ['Write another wish', 'మరో శుభాకాంక్ష రాయండి'],
  wishesWall: ['Wall of Wishes', 'శుభాకాంక్షల గోడ'],
  blessingsReceived: ['wishes received', 'శుభాకాంక్షలు అందాయి'],
  noWishes: ['Be the first to bless the couple.', 'మొదటి ఆశీర్వాదం మీదే కావాలి.'],
  loadMore: ['Load more', 'మరిన్ని చూపండి'],
  seeAll: ['See all', 'అన్నీ చూడండి'],
  all: ['All', 'అన్నీ'],
  noPhotos: ['Photos will be added soon.', 'ఫోటోలు త్వరలో జోడిస్తాము.'],
  sharePhotos: ['Share your photos', 'మీ ఫోటోలు పంచుకోండి'],
  sharePhotosNote: [
    'Captured a beautiful moment? Share it with the family. Photos appear after approval.',
    'అందమైన క్షణాన్ని బంధించారా? కుటుంబంతో పంచుకోండి. ఆమోదం తర్వాత ప్రదర్శించబడతాయి.',
  ],
  category: ['Category', 'విభాగం'],
  uploadPhotos: ['Upload Photos', 'ఫోటోలు అప్‌లోడ్'],
  uploadThanks: ['Thank you! Your photos will appear after approval.', 'ధన్యవాదాలు! ఆమోదం తర్వాత మీ ఫోటోలు కనిపిస్తాయి.'],
  download: ['Download', 'డౌన్‌లోడ్'],
  madeWithLove: ['Made with love for our family.', 'మా కుటుంబం కోసం ప్రేమతో రూపొందించబడింది.'],
  designedBy: ['Designed & Developed by', 'రూపకల్పన & అభివృద్ధి'],
  preview: ['Preview', 'ప్రివ్యూ'],
  scanToBless: ['Scan to send your wishes', 'స్కాన్ చేసి శుభాకాంక్షలు పంపండి'],
  music: ['Music', 'సంగీతం'],
  menu: ['Menu', 'మెనూ'],
  close: ['Close', 'మూసివేయి'],
  loading: ['Preparing the celebration…', 'వేడుక సిద్ధమవుతోంది…'],
  loadError: ['We could not load the invitation. Please try again.', 'ఆహ్వానాన్ని లోడ్ చేయలేకపోయాం. మళ్లీ ప్రయత్నించండి.'],
  retry: ['Try again', 'మళ్లీ ప్రయత్నించండి'],
  shareText: [
    'You are invited to our wedding! Open the invitation and send your blessings:',
    'మా వివాహానికి మీకు ఆహ్వానం! ఆహ్వానాన్ని చూసి ఆశీర్వదించండి:',
  ],
  // --- luxury redesign ---
  invocation: ['Sri Rastu · Subha Mastu · Avighna Mastu', 'శ్రీరస్తు · శుభమస్తు · అవిఘ్నమస్తు'],
  tapToOpen: ['The invitation is opening…', 'ఆహ్వానం తెరుచుకుంటోంది…'],
  saveTheDate: ['Save the Date', 'తేదీ గుర్తుంచుకోండి'],
  togetherWithFamilies: ['Together with their families', 'ఇరు కుటుంబాల ఆశీస్సులతో'],
  invitesYou: ['invite you to celebrate their wedding', 'మీ అందరినీ వివాహ మహోత్సవానికి ఆహ్వానిస్తున్నారు'],
  scroll: ['Scroll', 'క్రిందికి'],
  theCelebrations: ['The Celebrations', 'శుభ కార్యక్రమాలు'],
  addToCalendar: ['Add to calendar', 'క్యాలెండర్‌లో చేర్చండి'],
  statusUpcoming: ['Upcoming', 'రాబోతోంది'],
  statusToday: ['Today', 'ఈరోజు'],
  statusLive: ['Happening now', 'జరుగుతోంది'],
  statusDone: ['Completed', 'పూర్తయింది'],
  at: ['at', 'వేదిక'],
  findYourWay: ['Find Your Way', 'దారి తెలుసుకోండి'],
  locations: ['Locations', 'ప్రదేశాలు'],
  showMyDistance: ['Show my distance', 'నా దూరం చూపండి'],
  locating: ['Finding you…', 'మీ స్థానం కనుగొంటున్నాం…'],
  liveTracking: ['Live · updates as you move', 'లైవ్ · మీరు కదిలితే మారుతుంది'],
  stopSharing: ['Stop', 'ఆపండి'],
  away: ['away', 'దూరంలో'],
  byRoad: ['by road (approx.)', 'రోడ్డు మార్గం (సుమారు)'],
  locationPrivate: [
    'We never save your location. It is only passed to Google Maps to show your route.',
    'మీ లొకేషన్‌ను మేము సేవ్ చేయము. దారి చూపడానికి Google Maps కి మాత్రమే పంపుతాము.',
  ],
  locationDenied: [
    'Location permission was denied. Enable it in your browser settings to see the distance.',
    'లొకేషన్ అనుమతి ఇవ్వలేదు. దూరం చూడటానికి బ్రౌజర్ సెట్టింగ్స్‌లో అనుమతించండి.',
  ],
  locationUnavailable: ['Could not get your location. Please try again.', 'మీ లొకేషన్ దొరకలేదు. మళ్లీ ప్రయత్నించండి.'],
  navigate: ['Navigate', 'దారి చూపండి'],
  openInMaps: ['Open in Google Maps', 'గూగుల్ మ్యాప్స్‌లో చూడండి'],
  pinSoon: ['Exact map pin coming soon', 'ఖచ్చితమైన మ్యాప్ పిన్ త్వరలో'],
  call: ['Call', 'కాల్'],
  mainVenue: ['Main venue', 'ప్రధాన వేదిక'],
  invitationFilm: ['The Invitation Film', 'ఆహ్వాన వీడియో'],
  downloadVideo: ['Download video', 'వీడియో డౌన్‌లోడ్'],
  hostedBy: ['With love from', 'ఆహ్వానించు వారు'],
  shareInvite: ['Share invitation', 'ఆహ్వానం పంచుకోండి'],
  whereFrom: ['Where are you coming from?', 'మీరు ఎక్కడి నుంచి వస్తున్నారు?'],
  typeYourPlace: ['Type your town, village or area', 'మీ ఊరు / ప్రాంతం పేరు రాయండి'],
  search: ['Search', 'వెతకండి'],
  liveLocation: ['Live location', 'లైవ్ లొకేషన్'],
  from: ['From', 'నుంచి'],
  yourLiveLocation: ['your live location', 'మీ లైవ్ లొకేషన్'],
  noPlaceFound: ['No place found. Try a nearby town name.', 'ప్రదేశం దొరకలేదు. దగ్గరలోని ఊరు పేరు ప్రయత్నించండి.'],
  destinations: ['Destinations', 'వేదికలు'],
  tapToSee: ['Tap a destination to see it on the map', 'మ్యాప్‌లో చూడటానికి వేదికను తాకండి'],
  enterToSeeDistance: ['Tap Live (or type your town) to see the exact distance in km.', 'ఖచ్చితమైన దూరం (కి.మీ.) తెలుసుకోవడానికి లైవ్ నొక్కండి లేదా మీ ఊరు టైప్ చేయండి.'],
  distanceTo: ['Distance to', 'దూరం'],
  change: ['Change', 'మార్చండి'],
  night: ['Night', 'రాత్రి'],
  drive: ['drive', 'ప్రయాణం'],
  dateSoon: ['Date will be shared soon', 'తేదీ త్వరలో తెలియజేస్తాము'],
  live: ['Live', 'లైవ్'],
} as const

export type DictKey = keyof typeof dict

interface LangCtx {
  lang: Lang
  setLang: (l: Lang) => void
  toggle: () => void
  t: (k: DictKey) => string
  /** Pick the Telugu or English variant of admin content, falling back to whichever exists. */
  pick: (en?: string | null, te?: string | null) => string
}

const Ctx = createContext<LangCtx | null>(null)

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => (localStorage.getItem('pv-lang') === 'te' ? 'te' : 'en'))
  const setLang = useCallback((l: Lang) => {
    setLangState(l)
    localStorage.setItem('pv-lang', l)
  }, [])
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])
  const value = useMemo<LangCtx>(
    () => ({
      lang,
      setLang,
      toggle: () => setLang(lang === 'en' ? 'te' : 'en'),
      t: (k) => dict[k][lang === 'en' ? 0 : 1],
      pick: (en, te) => (lang === 'te' ? te || en || '' : en || te || ''),
    }),
    [lang, setLang],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLang(): LangCtx {
  const c = useContext(Ctx)
  if (!c) throw new Error('useLang outside LangProvider')
  return c
}
