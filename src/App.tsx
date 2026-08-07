import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { CatalogPage } from './pages/CatalogPage'
import { HomePage } from './pages/HomePage'
import { MissionPage } from './pages/MissionPage'
import { ReportPage } from './pages/ReportPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/catalog" element={<CatalogPage />} />
        <Route path="/mission/:id" element={<MissionPage />} />
        <Route path="/report" element={<ReportPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
