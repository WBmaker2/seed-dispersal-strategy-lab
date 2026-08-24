import { HashRouter, Route, Routes } from 'react-router-dom'
import { CatalogPage } from './pages/CatalogPage'
import { HomePage } from './pages/HomePage'
import { MissionPage } from './pages/MissionPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { ReportPage } from './pages/ReportPage'

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/catalog" element={<CatalogPage />} />
        <Route path="/mission/:id" element={<MissionPage />} />
        <Route path="/report" element={<ReportPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </HashRouter>
  )
}

export default App
