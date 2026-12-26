'use client';

import {Component, type ErrorInfo, type ReactNode} from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {hasError: false};

  static getDerivedStateFromError(): ErrorBoundaryState {
    return {hasError: true};
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application render error:', error, info.componentStack);
  }

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen w-full items-center justify-center bg-[#07060c] px-6 text-white">
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#12101d] p-6 text-center shadow-2xl">
            <h1 className="font-display text-xl font-bold tracking-tight text-white">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-zinc-300">
              An unexpected display error occurred. Reload the page to continue.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="mt-5 inline-flex min-h-10 cursor-pointer items-center justify-center rounded-xl bg-white px-5 py-2 text-sm font-semibold text-[#0a0912] transition-colors hover:bg-zinc-100"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
