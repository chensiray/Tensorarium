import { useEffect, useRef, useState } from 'react'
import { catalogue, github, href, mail, matches, navigation, type Page } from './catalog'
import { Icon, Logo } from './ui'
import { brand, chineseName, wordmark } from './brand'
export function Header({
  page,
  language = 'zh',
  dark = false,
  toggle,
  base = '',
}: {
  page: Page
  language?: keyof typeof brand
  dark?: boolean
  toggle?: () => void
  base?: string
}) {
  const [query, setQuery] = useState('')
  const identity = brand[language]
  const dialog = useRef<HTMLDialogElement>(null)
  const open = () => {
    setQuery('')
    dialog.current?.showModal()
    dialog.current?.querySelector('input')?.focus()
  }
  useEffect(() => {
    const shortcut = (e: KeyboardEvent) => {
      if (
        (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey)) ||
        (e.key === '/' && !(e.composedPath()[0] instanceof HTMLInputElement))
      ) {
        e.preventDefault()
        open()
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])
  const filtered = catalogue.filter((e) => matches(e, query))
  const themeLabel = dark ? '切换到浅色模式' : '切换到深色模式'
  const link = (url: string) =>
    base + (base && url.startsWith('#') && location.protocol === 'file:' ? 'index.html' : '') + url
  return (
    <header className="site-head">
      <div className="wrap head-inner">
        <a
          href={link('#/')}
          className="brand"
          lang={language === 'zh' ? 'zh-CN' : 'en'}
          aria-label={identity.name + (language === 'zh' ? ' 首页' : ' home')}
          title={identity.name + ' · ' + identity.subtitle}
          onClick={() => window.scrollTo(0, 0)}
        >
          <Logo />
          <span>
            {wordmark}
            {language === 'zh' && <span className="brand-cn"> {chineseName}</span>}
          </span>
        </a>
        <nav aria-label="主导航">
          {navigation.map(({ id, title }) => (
            <a key={id} href={link(href(id))} aria-current={page === id ? 'page' : undefined}>
              {title}
            </a>
          ))}
        </nav>
        <div className="head-actions">
          <button className="find" onClick={open} aria-label="全站搜索" title="全站搜索 (Ctrl K)">
            <Icon name="search" size={17} />
            <span>搜索</span>
            <kbd>Ctrl K</kbd>
          </button>
          {toggle && (
            <button
              className="icon-button"
              title={themeLabel}
              aria-label={themeLabel}
              onClick={toggle}
            >
              <Icon name={dark ? 'sun' : 'moon'} size={20} />
            </button>
          )}
          <a
            className="icon-button"
            href={'mailto:' + mail}
            title={'反馈 · ' + mail}
            aria-label={'反馈邮箱 ' + mail}
          >
            <Icon name="mail" size={20} />
          </a>
          <a
            className="repo"
            href={github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub 仓库"
            title="GitHub 仓库"
          >
            <Icon name="git" size={22} />
            <span>GitHub</span>
          </a>
        </div>
        <dialog
          ref={dialog}
          aria-label="全站搜索"
          onClick={(e) => {
            if (e.target === dialog.current) dialog.current.close()
          }}
        >
          <div className="query">
            <Icon name="search" size={22} />
            <input
              aria-label="搜索关键词"
              placeholder="搜索实验、关卡、模型或工具"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') dialog.current?.querySelector('a')?.click()
              }}
            />
            <button
              className="icon-button"
              aria-label="关闭搜索"
              onClick={() => dialog.current?.close()}
            >
              <Icon name="close" />
            </button>
          </div>
          <div className="results">
            {filtered.map((entry) => (
              <a key={entry.id} href={link(entry.url)} onClick={() => dialog.current?.close()}>
                <Icon name={entry.icon} />
                {entry.title}
                <small>{entry.section}</small>
              </a>
            ))}
            {!filtered.length && <p>没有找到相关内容，试试「卷积」。</p>}
          </div>
        </dialog>
      </div>
    </header>
  )
}
