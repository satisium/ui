"use client"

import React from "react"
import { captureException } from "@/lib/analytics"

interface PreviewErrorBoundaryProps {
  children: React.ReactNode
  resetKey?: string | number
}

interface PreviewErrorBoundaryState {
  hasError: boolean
}

export class PreviewErrorBoundary extends React.Component<
  PreviewErrorBoundaryProps,
  PreviewErrorBoundaryState
> {
  constructor(props: PreviewErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(): PreviewErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    captureException(error, {
      componentStack: errorInfo.componentStack,
    })
  }

  componentDidUpdate(prevProps: PreviewErrorBoundaryProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false })
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full min-h-[200px] w-full flex-col items-center justify-center gap-3 rounded-xl border border-border bg-muted/40 p-6 text-center text-foreground">
          <p className="text-sm font-medium tracking-tight">
            Preview failed to render
          </p>
          <p className="max-w-xs text-xs text-muted-foreground">
            An unexpected error occurred while rendering this component demo.
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="inline-flex h-8 items-center justify-center rounded-md border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-accent"
          >
            Reset
          </button>
        </div>
      )
    }

    return this.props.children
  }
}
