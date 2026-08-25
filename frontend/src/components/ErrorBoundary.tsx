import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error in component tree:', error, errorInfo);
    this.setState({ errorInfo });
  }

  public handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#fafafc] flex items-center justify-center p-6 text-[#1a1c1c]">
          <div className="bg-white rounded-[24px] border border-[#e0e0e0] p-8 max-w-lg w-full shadow-lg flex flex-col items-center text-center gap-5">
            <div className="w-14 h-14 rounded-full bg-red-100 text-red-600 flex items-center justify-center">
              <AlertTriangle className="w-7 h-7" />
            </div>

            <div>
              <h2 className="text-xl font-bold text-[#1a1c1c]">Something unexpected happened</h2>
              <p className="text-xs text-[#86868b] mt-1">
                The application encountered an unexpected issue. You can reload the page or return to the dashboard.
              </p>
            </div>

            {this.state.error && (
              <div className="w-full bg-[#f3f3f4] p-3 rounded-xl text-left font-mono text-[11px] text-red-700 overflow-x-auto max-h-36">
                {this.state.error.toString()}
              </div>
            )}

            <div className="flex gap-3 w-full pt-2">
              <button
                onClick={this.handleReset}
                className="flex-1 py-3 bg-[#0066cc] text-white rounded-full text-xs font-bold flex items-center justify-center gap-2 hover:bg-[#004e9f] shadow-xs"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Reload Assessment</span>
              </button>
              <a
                href="/"
                className="py-3 px-6 bg-[#f3f3f4] text-[#414753] hover:bg-[#e0e0e0] rounded-full text-xs font-bold flex items-center justify-center gap-2"
              >
                <Home className="w-4 h-4" />
                <span>Home</span>
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
