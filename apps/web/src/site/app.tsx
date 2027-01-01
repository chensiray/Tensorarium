import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { mail, navigation, tools } from './catalog'
import { brand } from './brand'
import { Icon, usePreference, useBookmarks } from './ui'
import { Header } from './header'
import { Explore, Home } from './home'
import { Learn } from './learn'
import { Studio } from './studio'
import { Toolbox } from './tools'
import { defaultAngle } from './surface'
import { initial, type Change, type Model } from './network'
import './site.css'
import './home.css'

function readLocation() {
  const [, section, item] = location.hash.split('/')
  const area = navigation.find((a) => a.id === section)
  const neuron = area?.id === 'explore' && item === 'neuron'
  const tool = tools.find((t) => t.id === item) ?? tools[0]
  return { area, tool, neuron }
}
function App() {
  const [{ area, tool, neuron }, setLocation] = useState(readLocation)
  const page = area?.id ?? 'home'
  const bookmarks = useBookmarks()
  const [dark, setDark] = usePreference('dark', false)
  const [angle, rotate] = useState(defaultAngle)
  const [model, setModel] = useState(initial)
  const [selected, select] = useState<[number, number, number]>([0, 0, 0])
  const [history, setHistory] = useState<Model[]>([])
  const group = useRef<string | undefined>(undefined)
  const content = useRef<HTMLElement>(null)
  const change: Change = (next, key) => {
    if (!key || key !== group.current) setHistory((h) => [...h.slice(-49), model])
    group.current = key
    setModel(next)
  }
  const undo = () => {
    if (!history.length) return
    setModel(history.at(-1)!)
    setHistory(history.slice(0, -1))
    group.current = undefined
  }
  useEffect(() => {
    function navigate() {
      setLocation(readLocation())
      group.current = undefined
      window.scrollTo(0, 0)
      content.current?.focus({ preventScroll: true })
    }
    function release() {
      group.current = undefined
    }
    window.addEventListener('hashchange', navigate)
    window.addEventListener('pointerup', release)
    window.addEventListener('keyup', release)
    window.addEventListener('focusout', release)
    return () => {
      window.removeEventListener('hashchange', navigate)
      window.removeEventListener('pointerup', release)
      window.removeEventListener('keyup', release)
      window.removeEventListener('focusout', release)
    }
  }, [])
  useEffect(() => {
    document.title = !area
      ? `${brand.zh.name} · ${brand.zh.subtitle}`
      : (neuron ? '神经元激活曲面' : page === 'tools' ? tool.title : area.title) +
        ' | ' +
        brand.zh.name
  }, [area, page, tool, neuron])
  return (
    <div className="site" data-theme={dark ? 'dark' : 'light'}>
      <Header page={page} dark={dark} toggle={() => setDark(!dark)} />
      <main ref={content} tabIndex={-1}>
        {(page === 'home' || neuron) && (
          <Home
            neuron={neuron}
            model={model}
            change={change}
            angle={angle}
            rotate={rotate}
            dark={dark}
            enter={() => select([0, 0, 0])}
          />
        )}
        {page === 'explore' && !neuron && <Explore bookmarks={bookmarks} />}
        {page === 'learn' && <Learn />}
        {page === 'studio' && (
          <Studio
            model={model}
            change={change}
            selected={selected}
            select={select}
            canUndo={history.length > 0}
            undo={undo}
          />
        )}
        <Toolbox bookmarks={bookmarks} id={page === 'tools' ? tool.id : null} />
      </main>
      {page !== 'studio' && (
        <footer className="wrap">
          <div className="signature">
            <strong>{brand.zh.name}</strong>
            <span>{brand.zh.subtitle}</span>
          </div>
          <a href={'mailto:' + mail}>
            <Icon name="mail" size={16} />
            {mail}
          </a>
        </footer>
      )}
    </div>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
