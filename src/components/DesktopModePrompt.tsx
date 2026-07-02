import { useEffect, useState } from 'react'
import { IconClose, IconExternal } from './icons'

const STORAGE_KEY = 'synora-desktop-mode'
const DISMISS_KEY = 'synora-desktop-prompt-dismissed'
const DESKTOP_WIDTH = 1280

function isMobileDevice() {
  const uaMobile = /Android|iPhone|iPad|iPod|Mobile|Windows Phone/i.test(
    navigator.userAgent
  )
  const narrowScreen = window.innerWidth <= 900
  return uaMobile || narrowScreen
}

function applyDesktopViewport() {
  let meta = document.querySelector('meta[name="viewport"]')
  if (!meta) {
    meta = document.createElement('meta')
    meta.setAttribute('name', 'viewport')
    document.head.appendChild(meta)
  }
  meta.setAttribute(
    'content',
    `width=${DESKTOP_WIDTH}, initial-scale=${window.innerWidth / DESKTOP_WIDTH}`
  )
}

export default function DesktopModePrompt() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const desktopModeOn = localStorage.getItem(STORAGE_KEY) === '1'
    const dismissed = sessionStorage.getItem(DISMISS_KEY) === '1'

    if (desktopModeOn) {
      applyDesktopViewport()
      return
    }

    if (isMobileDevice() && !dismissed) {
      setVisible(true)
    }
  }, [])

  const enableDesktopMode = () => {
    localStorage.setItem(STORAGE_KEY, '1')
    applyDesktopViewport()
    window.location.reload()
  }

  const dismiss = () => {
    sessionStorage.setItem(DISMISS_KEY, '1')
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div className="desktop-prompt" role="dialog" aria-live="polite">
      <div className="desktop-prompt-inner">
        <IconExternal className="desktop-prompt-icon" />
        <div className="desktop-prompt-text">
          <span className="desktop-prompt-title">Better on desktop mode</span>
          <span className="desktop-prompt-sub">
            Turn on desktop mode for the full site experience.
          </span>
        </div>
        <div className="desktop-prompt-actions">
          <button
            type="button"
            className="desktop-prompt-btn"
            onClick={enableDesktopMode}
          >
            Turn on
          </button>
          <button
            type="button"
            className="desktop-prompt-dismiss"
            onClick={dismiss}
            aria-label="Dismiss"
          >
            <IconClose />
          </button>
        </div>
      </div>
    </div>
  )
}

export function DesktopModeToggleOff() {
  const [isDesktopMode, setIsDesktopMode] = useState(false)

  useEffect(() => {
    setIsDesktopMode(localStorage.getItem(STORAGE_KEY) === '1')
  }, [])

  if (!isDesktopMode) return null

  const disableDesktopMode = () => {
    localStorage.removeItem(STORAGE_KEY)
    const meta = document.querySelector('meta[name="viewport"]')
    if (meta) {
      meta.setAttribute('content', 'width=device-width, initial-scale=1.0')
    }
    window.location.reload()
  }

  return (
    <button
      type="button"
      className="desktop-mode-exit"
      onClick={disableDesktopMode}
    >
      Exit desktop mode
    </button>
  )
}
