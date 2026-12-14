import { Component } from 'react'
import Button from './Button'

export default class ErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (this.state.failed) {
      return (
        <main className="flex min-h-screen flex-col items-center justify-center bg-cream-50 px-6 text-center dark:bg-night-950">
          <p className="font-display text-4xl text-oxblood-700 dark:text-night-text">That screen needs a fresh start.</p>
          <p className="mt-3 max-w-md text-sm leading-6 text-ink-500 dark:text-night-muted">The demo could not load this page. Your demo data may still be saved in this browser.</p>
          <div className="mt-6 flex gap-3">
            <Button variant="neutral" onClick={() => window.location.assign('/')}>Back home</Button>
            <Button onClick={() => window.location.reload()}>Reload demo</Button>
          </div>
        </main>
      )
    }
    return this.props.children
  }
}
