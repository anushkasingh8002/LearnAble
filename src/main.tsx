import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { getAccessibility, applyAccessibilityToDOM } from './utils/storage'

// Initialize accessibility preferences on load
applyAccessibilityToDOM(getAccessibility());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
