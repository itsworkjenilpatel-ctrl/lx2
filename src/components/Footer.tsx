import { NavLink } from 'react-router-dom'
import { IconDiscord, IconYoutube, IconExternal } from './icons'

const pages = [
  { to: '/', label: 'Home' },
  { to: '/projects', label: 'Projects' },
  { to: '/partnerships', label: 'Partnerships' },
  { to: '/documents', label: 'Documents' },
  { to: '/our-team', label: 'Our Team' },
]

const socials = [
  { href: 'https://dsc.gg/synoraxdev', label: 'Discord Server', Icon: IconDiscord },
  {
    href: 'https://youtube.com/@synoraxdevelopment?si=mXuTFAtQ9ImUB1X0',
    label: 'YouTube Channel',
    Icon: IconYoutube,
  },
]

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <div className="brand">
            <span className="brand-mark">乂</span>
            <span className="brand-text">
              Synora 乂 <span className="brand-text-accent">𝙳evelopment</span>
            </span>
          </div>
          <p className="footer-tagline">
            A free, high-performance library of Discord bot source code and
            web templates — built with the community, for the community.
          </p>
          <div className="footer-socials">
            {socials.map(({ href, label, Icon }) => (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-btn"
                aria-label={label}
                title={label}
              >
                <Icon />
              </a>
            ))}
          </div>
        </div>

        <div className="footer-links">
          <span className="footer-heading mono">Pages</span>
          {pages.map((p) => (
            <NavLink
              key={p.to}
              to={p.to}
              end={p.to === '/'}
              className={({ isActive }) =>
                `footer-link ${isActive ? 'footer-link-active' : ''}`
              }
            >
              {p.label}
            </NavLink>
          ))}
        </div>

        <div className="footer-links">
          <span className="footer-heading mono">Connect</span>
          {socials.map(({ href, label, Icon }) => (
            <a
              key={href}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-link"
            >
              <Icon />
              {label}
              <IconExternal className="footer-link-external" />
            </a>
          ))}
        </div>
      </div>
    </footer>
  )
}
