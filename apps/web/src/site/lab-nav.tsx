/// <reference types="vite/client" />
import { createRoot } from 'react-dom/client'
import { Header } from './header'
import styles from './site.css?inline'

// Keep the original experiments' page-wide styles and selectors out of the shared navigation.
const mount = document.getElementById('lab-nav')!
const root = mount.attachShadow({ mode: 'open' })
const navigation = createRoot(root)
const workshop = document.getElementById('levels') !== null
export function showNavigation() {
  const page = workshop ? (location.hash === '#free' ? 'studio' : 'learn') : 'explore'
  const language = document.documentElement.lang === 'en' ? 'en' : 'zh'
  navigation.render(
    <>
      <style>{styles}</style>
      <div lang="zh-CN" className="site" style={{ minHeight: 0 }}>
        <Header page={page} base={mount.dataset.base} language={language} />
      </div>
    </>,
  )
}
showNavigation()
if (workshop) window.addEventListener('hashchange', showNavigation)
