import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { isSilentSigninRequired, SilentSignin } from 'casdoor-react-sdk';
import { CasdoorSDK } from '../lib/casdoor';

export default function Home() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [signingIn, setSigningIn] = useState(false);

  const isLoggedIn = () => {
    return Boolean(localStorage.getItem('accessToken'));
  };

  if (isSilentSigninRequired()) {
    return (
      <SilentSignin
        sdk={CasdoorSDK}
        isLoggedIn={isLoggedIn}
        handleReceivedSilentSigninSuccessEvent={() => {
          window.location.href = '/dashboard';
        }}
        handleReceivedSilentSigninFailureEvent={() => {
          window.location.href = '/';
        }}
      />
    );
  }

  const handleSignIn = async () => {
    setSigningIn(true);
    try {
      const url = CasdoorSDK.getSigninUrl();
      window.location.href = url;
    } catch (error) {
      console.error('Sign in error:', error);
      setSigningIn(false);
    }
  };

  const handleSignUp = async () => {
    setSigningIn(true);
    try {
      const url = CasdoorSDK.getSignupUrl(true);
      window.location.href = url;
    } catch (error) {
      console.error('Sign up error:', error);
      setSigningIn(false);
    }
  };

  if (loading) {
    return (
      <div className="welcome welcome--loading">
        <div className="welcome__spinner" />
        <p className="welcome__loading-text">Loading...</p>
      </div>
    );
  }

  if (user) {
    navigate('/dashboard');
    return null;
  }

  return (
    <div className="welcome">
      <div className="welcome__inner">
        <div className="welcome__card card">
          <div className="welcome__badge">SSO</div>
          <h1 className="welcome__title">Welcome</h1>
          <p className="welcome__subtitle">
            Sign in or create an account to continue. One identity for all your apps.
          </p>
          <div className="welcome__actions">
            <button
              type="button"
              className="btn btn--primary btn--lg welcome__btn"
              onClick={handleSignIn}
              disabled={signingIn}
            >
              {signingIn ? 'Redirecting...' : 'Sign in with SSO'}
            </button>
            <button
              type="button"
              className="btn btn--secondary btn--lg welcome__btn"
              onClick={handleSignUp}
              disabled={signingIn}
            >
              Sign up
            </button>
          </div>
          <p className="welcome__hint">
            Use your organization account or create a new one.
          </p>
        </div>
        <footer className="welcome__footer">
          <span className="welcome__footer-text">N-Point SSO Example</span>
        </footer>
      </div>
    </div>
  );
}
