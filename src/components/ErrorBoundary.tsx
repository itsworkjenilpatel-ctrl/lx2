import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
}

// ── Error Boundary ──────────────────────────────────────────────────────
// Catches render/lifecycle errors anywhere below it in the tree and shows
// a recovery screen instead of an unstyled white page. Does not catch
// errors in event handlers, async code, or SSR — those still need their
// own try/catch (see doUpload() in Admin.tsx for an example).
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Unhandled render error:', error, info.componentStack)
  }

  handleReload = () => {
    window.location.href = '/'
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            background: '#0A0A0A',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            textAlign: 'center',
            gap: '16px',
          }}
        >
          <span style={{ fontSize: '28px', color: '#E8E8E8' }}>乂</span>
          <h1 style={{ fontSize: '20px', fontWeight: 600, color: '#F2F2F2', margin: 0 }}>
            Something went wrong
          </h1>
          <p style={{ fontSize: '14px', color: '#5A5A5A', margin: 0, maxWidth: '360px' }}>
            An unexpected error occurred while rendering this page. Try
            reloading — if it keeps happening, please let us know in the Hub.
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            style={{
              background: '#E8E8E8',
              color: '#0A0A0A',
              border: 'none',
              borderRadius: '8px',
              padding: '10px 20px',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Back to Home
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
