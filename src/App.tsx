import { Routes, Route } from 'react-router-dom'
import AcPlanPage from './pages/AcPlanPage'
import './App.css'

function App() {
  return (
    <Routes>
      <Route path="/" element={<AcPlanPage />} />
    </Routes>
  )
}

export default App
