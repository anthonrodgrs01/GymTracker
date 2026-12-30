import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import './index.css'
import App from './App.jsx'
import { AppDataProvider } from './hooks/AppDataContext'
import { DriveBackupProvider } from './hooks/DriveBackupContext'
import { UndoToastProvider } from './hooks/UndoToastContext'

registerSW({ immediate: true })

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppDataProvider>
      <UndoToastProvider>
        <DriveBackupProvider>
          <App />
        </DriveBackupProvider>
      </UndoToastProvider>
    </AppDataProvider>
  </StrictMode>,
)
