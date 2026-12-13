import '@fontsource/press-start-2p'
import '@fontsource/vt323'
import './ui/styles.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createLocalStorageSaveRepository } from './infrastructure/localStorageSaveRepository'
import { App } from './ui/App'
import { LocaleProvider } from './ui/i18n/LocaleProvider'

const repo = createLocalStorageSaveRepository(window.localStorage)
const root = document.getElementById('root')
if (!root) throw new Error('Missing #root element')

createRoot(root).render(
  <StrictMode>
    <LocaleProvider>
      <App repo={repo} />
    </LocaleProvider>
  </StrictMode>,
)
