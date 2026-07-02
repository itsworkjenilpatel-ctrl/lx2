// ── Rich Text Sanitizer ──────────────────────────────────────────────
// Whitelist-based HTML sanitizer for admin-authored rich text (project /
// partnership descriptions). Only a small set of safe formatting tags and
// inline style properties are allowed — everything else is stripped.
// This avoids pulling in an external dependency while still protecting
// against script injection / XSS from pasted or malicious HTML.

const ALLOWED_TAGS = new Set([
  'B', 'STRONG', 'I', 'EM', 'U', 'BR', 'DIV', 'P', 'SPAN',
])

const ALLOWED_STYLE_PROPS = new Set(['text-align', 'font-weight', 'font-style', 'text-decoration'])

function sanitizeStyle(styleText: string): string {
  return styleText
    .split(';')
    .map((rule) => rule.trim())
    .filter(Boolean)
    .filter((rule) => {
      const [prop] = rule.split(':').map((s) => s.trim().toLowerCase())
      return ALLOWED_STYLE_PROPS.has(prop)
    })
    .join('; ')
}

function cleanNode(node: Node): Node | null {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.cloneNode(false)
  }

  if (node.nodeType !== Node.ELEMENT_NODE) {
    return null
  }

  const el = node as HTMLElement
  const tag = el.tagName

  if (!ALLOWED_TAGS.has(tag)) {
    // Unwrap: keep children, drop the wrapping element itself
    const frag = document.createDocumentFragment()
    el.childNodes.forEach((child) => {
      const cleaned = cleanNode(child)
      if (cleaned) frag.appendChild(cleaned)
    })
    return frag
  }

  const clean = document.createElement(tag)
  const style = el.getAttribute('style')
  if (style) {
    const safeStyle = sanitizeStyle(style)
    if (safeStyle) clean.setAttribute('style', safeStyle)
  }

  el.childNodes.forEach((child) => {
    const cleaned = cleanNode(child)
    if (cleaned) clean.appendChild(cleaned)
  })

  return clean
}

/** Sanitize an HTML string down to a safe whitelist of formatting tags. */
export function sanitizeRichText(html: string): string {
  const template = document.createElement('template')
  template.innerHTML = html
  const container = document.createElement('div')
  template.content.childNodes.forEach((child) => {
    const cleaned = cleanNode(child)
    if (cleaned) container.appendChild(cleaned)
  })
  return container.innerHTML
}

/** Strip all HTML tags, returning plain text (used for previews / cards list). */
export function richTextToPlain(html: string): string {
  const div = document.createElement('div')
  div.innerHTML = html
  return div.textContent || div.innerText || ''
}
