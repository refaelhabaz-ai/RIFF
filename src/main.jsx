import { createRoot } from 'react-dom/client'
import './tokens.css'
import './app.css'
import { App } from './App.jsx'
import { trackInputModality } from './inputModality.js'

trackInputModality()

createRoot(document.getElementById('root')).render(<App />)
