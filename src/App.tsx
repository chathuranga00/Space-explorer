import { BrowserRouter, Routes, Route } from 'react-router-dom'
import LandingScene from './scenes/LandingScene'
import GalaxyScene from './scenes/GalaxyScene'
import DeviceQualityInit from './components/ui/DeviceQualityInit'

export default function App() {
  return (
    <BrowserRouter>
      <DeviceQualityInit />
      <Routes>
        <Route path="/" element={<LandingScene />} />
        <Route path="/galaxy" element={<GalaxyScene />} />
      </Routes>
    </BrowserRouter>
  )
}
