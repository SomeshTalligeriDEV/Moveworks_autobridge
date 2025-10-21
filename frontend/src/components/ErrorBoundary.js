import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Error boundary - because shit happens in demos
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-lg p-8 text-center">
            <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              Oops! Something Broke
            </h2>
            <p className="text-slate-400 mb-6">
              {this.state.error?.message || 'Unexpected error - probably a hackathon bug!'}
            </p>
            <Button
              onClick={() => window.location.reload()}
              className="bg-indigo-500 hover:bg-indigo-600"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh & Try Again
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
