import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Every visit starts fresh: no last-opened view (#map, #video…) and the card closed at the top.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
if (location.pathname === '/' && location.hash) history.replaceState(null, '', '/')
window.scrollTo(0, 0)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
