import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
import './index.css'
import './theme/themes.css'
import { applyTheme, readStoredTheme } from './theme/themes'
import { metaSnapshot } from './data/metaLeaders'
import { getCardBySetId } from './lib/optcgApi'
import { proxiedOptcgImageUrl } from './lib/optcgImageProxy'
import App from './App.tsx'

// Apply the saved theme before first paint (no flash of the default theme).
applyTheme(readStoredTheme())
// Backdrop art for themes that use it (iPhone / Mac): this week's #1 leader.
{
  const top = metaSnapshot.leaders[0]
  const art = proxiedOptcgImageUrl(top ? getCardBySetId(top.leaderCardId)?.card_image : undefined)
  if (art) document.documentElement.style.setProperty('--backdrop-art', `url("${art}")`)
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    <Analytics />
  </StrictMode>,
)

