import { useEffect, useRef } from 'react'
import { sanitizeRichText } from '../utils/richText'

interface RichTextEditorProps {
  value: string
  onChange: (html: string) => void
  placeholder?: string
  minHeight?: number
}

function ToolBtn({
  onClick,
  active,
  label,
  children,
}: {
  onClick: () => void
  active?: boolean
  label: string
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      // Prevent the editor from losing focus/selection before the command runs
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '30px',
        height: '28px',
        borderRadius: '6px',
        border: '1px solid ' + (active ? 'rgba(255,255,255,0.28)' : 'transparent'),
        background: active ? 'rgba(255,255,255,0.1)' : 'transparent',
        color: active ? '#F2F2F2' : '#A0A0A0',
        cursor: 'pointer',
        fontSize: '13px',
        fontWeight: 700,
      }}
    >
      {children}
    </button>
  )
}

export default function RichTextEditor({
  value,
  onChange,
  placeholder,
  minHeight = 90,
}: RichTextEditorProps) {
  const ref = useRef<HTMLDivElement>(null)
  const isInternalUpdate = useRef(false)

  // Keep the DOM in sync when `value` changes from outside (e.g. switching
  // between edit targets), without clobbering the cursor while typing.
  useEffect(() => {
    if (!ref.current) return
    if (isInternalUpdate.current) {
      isInternalUpdate.current = false
      return
    }
    if (ref.current.innerHTML !== value) {
      ref.current.innerHTML = value
    }
  }, [value])

  const emitChange = () => {
    if (!ref.current) return
    isInternalUpdate.current = true
    onChange(sanitizeRichText(ref.current.innerHTML))
  }

  const exec = (command: string, arg?: string) => {
    ref.current?.focus()
    document.execCommand(command, false, arg)
    emitChange()
  }

  const isActive = (command: string) => {
    try {
      return document.queryCommandState(command)
    } catch {
      return false
    }
  }

  const isAligned = (alignment: 'left' | 'center' | 'right') => {
    try {
      const value = document.queryCommandValue('justify')
      return value.toLowerCase() === alignment
    } catch {
      return false
    }
  }

  return (
    <div
      style={{
        border: '1px solid rgba(255,255,255,0.12)',
        borderRadius: '8px',
        background: '#0D0D0D',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '2px',
          padding: '6px 8px',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          background: 'rgba(255,255,255,0.02)',
          flexWrap: 'wrap',
        }}
      >
        <ToolBtn label="Bold" active={isActive('bold')} onClick={() => exec('bold')}>
          B
        </ToolBtn>
        <ToolBtn label="Italic" active={isActive('italic')} onClick={() => exec('italic')}>
          <span style={{ fontStyle: 'italic' }}>I</span>
        </ToolBtn>
        <ToolBtn label="Underline" active={isActive('underline')} onClick={() => exec('underline')}>
          <span style={{ textDecoration: 'underline' }}>U</span>
        </ToolBtn>
        <div style={{ width: '1px', height: '18px', background: 'rgba(255,255,255,0.1)', margin: '0 4px' }} />
        <ToolBtn label="Align left" active={isAligned('left')} onClick={() => exec('justifyLeft')}>
          <AlignIcon variant="left" />
        </ToolBtn>
        <ToolBtn label="Align center" active={isAligned('center')} onClick={() => exec('justifyCenter')}>
          <AlignIcon variant="center" />
        </ToolBtn>
        <ToolBtn label="Align right" active={isAligned('right')} onClick={() => exec('justifyRight')}>
          <AlignIcon variant="right" />
        </ToolBtn>
        <div style={{ width: '1px', height: '18px', background: 'rgba(255,255,255,0.1)', margin: '0 4px' }} />
        <ToolBtn label="Clear formatting" onClick={() => exec('removeFormat')}>
          <ClearIcon />
        </ToolBtn>
      </div>

      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        onInput={emitChange}
        onBlur={emitChange}
        onPaste={(e) => {
          // Force plain-text paste, then let the user re-apply formatting.
          e.preventDefault()
          const text = e.clipboardData.getData('text/plain')
          document.execCommand('insertText', false, text)
          emitChange()
        }}
        data-placeholder={placeholder}
        className="rich-text-editable"
        style={{
          minHeight: `${minHeight}px`,
          maxHeight: '260px',
          overflowY: 'auto',
          padding: '10px 14px',
          color: '#F2F2F2',
          fontSize: '14px',
          lineHeight: 1.6,
          outline: 'none',
          overflowWrap: 'anywhere',
          wordBreak: 'break-word',
        }}
      />
    </div>
  )
}

function AlignIcon({ variant }: { variant: 'left' | 'center' | 'right' }) {
  const lines =
    variant === 'left'
      ? [[3, 4, 15], [3, 9, 21], [3, 14, 11], [3, 19, 17]]
      : variant === 'center'
      ? [[3, 4, 21], [7, 9, 17], [5, 14, 19], [6, 19, 18]]
      : [[9, 4, 21], [3, 9, 21], [11, 14, 21], [7, 19, 21]]
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      {lines.map(([x1, y, x2], i) => (
        <line key={i} x1={x1} y1={y} x2={x2} y2={y} />
      ))}
    </svg>
  )
}

function ClearIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18" />
      <path d="M7 6V4a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v2" />
      <path d="M6 6l1 14a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-14" />
      <line x1="10" y1="11" x2="14" y2="17" />
      <line x1="14" y1="11" x2="10" y2="17" />
    </svg>
  )
}
