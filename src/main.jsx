import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/reem-kufi'
import '@fontsource/tajawal/400.css'
import '@fontsource/tajawal/500.css'
import '@fontsource/tajawal/700.css'
import './styles.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
