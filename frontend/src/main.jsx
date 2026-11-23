import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { ProveedorAvisos } from './components/Avisos'
import { ProveedorConfirmar } from './components/Modal'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ProveedorAvisos>
      <ProveedorConfirmar>
        <App />
      </ProveedorConfirmar>
    </ProveedorAvisos>
  </StrictMode>,
)
