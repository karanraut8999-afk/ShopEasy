import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button } from "@/components/ui";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Unhandled application error:", error, info.componentStack);
  }

  private handleReload = () => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-dvh flex-col items-center justify-center bg-canvas px-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Something went wrong
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-ink">
            We hit an unexpected pause
          </h1>
          <p className="mt-2 max-w-sm text-sm text-ink-muted">
            Please refresh the page to restore your session safely.
          </p>
          <Button
            variant="primary"
            className="mt-6"
            onClick={this.handleReload}
          >
            Reload page
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}
