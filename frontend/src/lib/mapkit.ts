import L from 'leaflet'

export interface LatLng {
  lat: number
  lng: number
}

const PIN = `
<svg width="44" height="56" viewBox="0 0 44 56" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="pg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#f6e2a6"/><stop offset=".5" stop-color="#c99d45"/><stop offset="1" stop-color="#8a6420"/></linearGradient></defs>
  <path d="M22 55 C22 55 3 33 3 21 A19 19 0 1 1 41 21 C41 33 22 55 22 55Z" fill="url(#pg)" stroke="#fff1c9" stroke-width="1.2"/>
  <circle cx="22" cy="21" r="11" fill="#051417"/>
  <g fill="none" stroke="#d8b46a" stroke-width="1">
    <circle cx="22" cy="21" r="7"/><path d="M22 14 C25 17 25 25 22 28 C19 25 19 17 22 14Z"/><path d="M15 21 C18 18 26 18 29 21 C26 24 18 24 15 21Z"/>
  </g>
  <circle cx="22" cy="21" r="1.6" fill="#e0457b"/>
</svg>`

export const pinIcon = L.divIcon({ html: PIN, className: 'pv-pin', iconSize: [44, 56], iconAnchor: [22, 55], popupAnchor: [0, -50] })
export const meIcon = L.divIcon({ html: '<div class="pv-me"></div>', className: '', iconSize: [18, 18], iconAnchor: [9, 9] })

/** OpenStreetMap tiles (free, no key). The dark look is a CSS filter on .lux-map tiles. */
export const TILES = {
  url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
}
