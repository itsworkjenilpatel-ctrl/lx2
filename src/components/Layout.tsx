import type { ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import CopyProtection from './CopyProtection'
import BackToTop from './BackToTop'
import DesktopModePrompt, { DesktopModeToggleOff } from './DesktopModePrompt'

export default function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const isAdmin = pathname === '/admin'

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <CopyProtection />
      {!isAdmin && <DesktopModePrompt />}
      {!isAdmin && <Navbar />}
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      {!isAdmin && <Footer />}
      {!isAdmin && <DesktopModeToggleOff />}
      {!isAdmin && <BackToTop />}
    </>
  )
}
