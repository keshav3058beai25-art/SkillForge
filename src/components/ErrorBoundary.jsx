import React from 'react';
import './ErrorBoundary.css';

/**
 * ErrorBoundary Component
 * Production-ready React Error Boundary to catch unexpected rendering errors
 * and provide a graceful recovery UI instead of a blank screen.
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error, errorInfo) {
    if (import.meta.env.DEV) {
      console.error('ErrorBoundary caught an error:', error, errorInfo);
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary-container" role="alert">
          <div className="error-boundary-card">
            <span className="error-boundary-icon" aria-hidden="true">
              ⚠️
            </span>
            <h2 className="error-boundary-title">Something went wrong</h2>
            <p className="error-boundary-message">{this.state.errorMessage}</p>
            <button
              type="button"
              className="error-boundary-btn"
              onClick={this.handleReset}
            >
              Try Again
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
