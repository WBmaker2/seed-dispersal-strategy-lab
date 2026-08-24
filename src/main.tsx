import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './styles/seed-dispersal-strategy-lab.css'
import './styles/seed-dispersal-mission.css'
import './styles/seed-dispersal-layout.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
