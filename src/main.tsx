import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import './index.css'
import './icons.css'
import './profiles.css'
import './consoleMenus.css'
import './lounge.css'
import './machines.css'
import './hub.css'
import './atlas.css'
import './explore.css'
import './hubPages.css'
import './quickMenu.css'
import './cinema.css'
import './glass.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
