import { createRoot } from 'react-dom/client'
import { SimulatorApp } from './SimulatorApp'
// the site's own styles for what this page borrows from it: the menu, the knight and the stamps
import '../../ui/navy.css'
import './sim.css'

createRoot(document.getElementById('root')!).render(<SimulatorApp />)
