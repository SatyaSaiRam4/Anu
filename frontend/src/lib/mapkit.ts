import L from 'leaflet'

export interface LatLng {
  lat: number
  lng: number
}

const PIN = `
<svg width="44" height="56" viewBox="0 0 44 56" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="pg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#c2255c"/><stop offset=".55" stop-color="#7a1f2b"/><stop offset="1" stop-color="#4a0f18"/></linearGradient></defs>
  <path d="M22 55 C22 55 3 33 3 21 A19 19 0 1 1 41 21 C41 33 22 55 22 55Z" fill="url(#pg)" stroke="#f6e2a6" stroke-width="2"/>
  <circle cx="22" cy="21" r="11" fill="#fff6dc"/>
  <g fill="none" stroke="#a8802f" stroke-width="1.1">
    <circle cx="22" cy="21" r="7"/><path d="M22 14 C25 17 25 25 22 28 C19 25 19 17 22 14Z"/><path d="M15 21 C18 18 26 18 29 21 C26 24 18 24 15 21Z"/>
  </g>
  <circle cx="22" cy="21" r="1.6" fill="#e0457b"/>
</svg>`

export const pinIcon = L.divIcon({ html: PIN, className: 'pv-pin', iconSize: [44, 56], iconAnchor: [22, 55], popupAnchor: [0, -50] })
export const meIcon = L.divIcon({ html: '<div class="pv-me"></div>', className: '', iconSize: [18, 18], iconAnchor: [9, 9] })

const ESRI = 'https://server.arcgisonline.com/ArcGIS/rest/services'
const ESRI_ATTR = '&copy; Esri, &copy; OpenStreetMap'

/** Real-looking maps: a street map like the ones people use every day, and satellite imagery with place names. */
export const TILES = {
  street: { url: `${ESRI}/World_Street_Map/MapServer/tile/{z}/{y}/{x}`, attribution: ESRI_ATTR },
  satellite: { url: `${ESRI}/World_Imagery/MapServer/tile/{z}/{y}/{x}`, attribution: ESRI_ATTR },
  labels: { url: `${ESRI}/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}`, attribution: '' },
}
