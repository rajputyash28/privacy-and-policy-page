import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

interface PolicyData {
  title: string;
  content: string;
  version: string;
  effectiveDate: string;
  updatedAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

const App: React.FC = () => {
  const [privacy, setPrivacy] = useState<PolicyData | null>(null);
  const [terms, setTerms] = useState<PolicyData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';
  const API_TOKEN = import.meta.env.VITE_API_TOKEN || '';

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [privacyResponse, termsResponse] = await Promise.all([
        axios.get<ApiResponse<PolicyData>>(
          `${API_BASE_URL}/getPublishedPolicy?type=privacy`,
          { headers: API_TOKEN ? { Authorization: API_TOKEN } : {} }
        ),
        axios.get<ApiResponse<PolicyData>>(
          `${API_BASE_URL}/getPublishedPolicy?type=terms`,
          { headers: API_TOKEN ? { Authorization: API_TOKEN } : {} }
        ),
      ]);

      if (privacyResponse.data.success) {
        setPrivacy(privacyResponse.data.data);
      }
      if (termsResponse.data.success) {
        setTerms(termsResponse.data.data);
      }
    } catch (err: any) {
      setError(
        err.response?.data?.error || 'Failed to load policies. Please try again later.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="policy-loading">
        <div className="policy-skeleton policy-skeleton-header"></div>
        <div className="policy-skeleton policy-skeleton-section"></div>
        <div className="policy-skeleton policy-skeleton-section"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="policy-error">
        <p>{error}</p>
        <button
          className="policy-error-button"
          onClick={fetchData}
          aria-label="Retry loading policies"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!privacy && !terms) {
    return (
      <div className="policy-error">
        <p>No policies available.</p>
        <button
          className="policy-error-button"
          onClick={fetchData}
          aria-label="Retry loading policies"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="policy-container">
      <div className="policy-card" role="main">
        <header className="policy-header">
          <div className="policy-brand">
            <div className="policy-brand-logo" aria-hidden="true"></div>
            <div>
              <h1 className="policy-title">CleanSwift – Privacy & Terms</h1>
              <p className="policy-subtitle">
                Our Privacy Policy and Terms & Conditions govern your use of CleanSwift's services.
              </p>
              {privacy && (
                <p className="policy-meta">
                  <strong>Privacy Policy (v{privacy.version}) Effective:</strong>{' '}
                  <span>{privacy.effectiveDate || 'N/A'}</span> •{' '}
                  <strong>Last Updated:</strong>{' '}
                  <span>{privacy.updatedAt?.slice(0, 10) || new Date().toISOString().slice(0, 10)}</span>
                </p>
              )}
              {terms && (
                <p className="policy-meta">
                  <strong>Terms & Conditions (v{terms.version}) Effective:</strong>{' '}
                  <span>{terms.effectiveDate || 'N/A'}</span> •{' '}
                  <strong>Last Updated:</strong>{' '}
                  <span>{terms.updatedAt?.slice(0, 10) || new Date().toISOString().slice(0, 10)}</span>
                </p>
              )}
            </div>
          </div>
        </header>

        

        <main className="policy-main">
          {privacy && (
            <section id="privacy" className="policy-section">
              <h3 className="policy-section-title">{privacy.title} (v{privacy.version})</h3>
              {privacy.content.split('\n\n').map((para, idx) => (
                <p key={idx} className="policy-text">{para}</p>
              ))}
            </section>
          )}
          {terms && (
            <section id="terms" className="policy-section">
              <h3 className="policy-section-title">{terms.title} (v{terms.version})</h3>
              {terms.content.split('\n\n').map((para, idx) => (
                <p key={idx} className="policy-text">{para}</p>
              ))}
            </section>
          )}
        </main>

        <footer className="policy-footer">
          <span className="policy-muted">
            © {new Date().getFullYear()} CleanSwift. All rights reserved.
          </span>
          <a href="#top" className="policy-btn-top" aria-label="Back to top">
            ↑ Back to top
          </a>
        </footer>
      </div>
    </div>
  );
};

export default App;