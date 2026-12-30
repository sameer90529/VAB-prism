import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallbackTitle?: string;
  compact?: boolean;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[VAB PRISM ErrorBoundary]', error, info.componentStack);
  }

  handleRetry = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div
        role="alert"
        className={`flex flex-col items-center justify-center rounded-2xl border p-8 text-center ${this.props.compact ? 'min-h-[260px]' : 'mx-auto my-12 max-w-lg'}`}
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-default)',
          color: 'var(--text-primary)',
        }}
      >
        <span
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl"
          style={{ backgroundColor: 'rgba(239, 68, 68, 0.12)', color: '#ef4444' }}
        >
          <AlertTriangle className="h-5 w-5" />
        </span>
        <h2 className="mt-4 text-base font-semibold">
          {this.props.fallbackTitle ?? 'Something went wrong'}
        </h2>
        <p className="mt-1.5 max-w-sm text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          {this.state.message}
        </p>
        <button
          type="button"
          onClick={this.handleRetry}
          className="mt-5 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-4 py-2 text-xs font-semibold"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            borderColor: 'var(--border-default)',
            color: 'var(--text-primary)',
          }}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Try again
        </button>
      </div>
    );
  }
}
