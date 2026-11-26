import React, { useState } from 'react';
import { Lock, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiFetch } from '../lib/api';

const MODAL_QUOTES = [
  {
    text: 'BananaPatterns is the best trading site I’ve found in a while. The best part is the back-testing feature.',
    author: 'Member feedback',
  },
  {
    text: 'You’ve gathered every piece of the most useful information and kept aside every misguiding one. Really solving a problem.',
    author: 'Member feedback',
  },
  {
    text: 'I just discovered your platform a few days ago, and I’m completely blown away. The UI is stunning.',
    author: 'Member feedback',
  },
  {
    text: 'Came across #BananaPatterns today and genuinely loved it. Notice, don’t predict.',
    author: '@KonkanRoot on X',
  },
];

export function AuthModal() {
  const { authModal, closeAuthModal, openAuthModal, refreshSession } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [step, setStep] = useState<'form' | 'otp'>('form');
  const [otp, setOtp] = useState('');
  const [demoHint, setDemoHint] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!authModal.open) return null;

  const isSignUp = authModal.mode === 'signup';

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("That doesn't look like a valid email.");
      return;
    }
    setBusy(true);
    try {
      const res = await apiFetch<{ ok: boolean; demoCodeHint?: string }>('/api/auth/request-code', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), name: name.trim(), phone: phone.trim() }),
      });
      setDemoHint(res.demoCodeHint || null);
      setStep('otp');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send code.');
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await apiFetch('/api/auth/verify-code', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), code: otp.trim() }),
      });
      await refreshSession();
      setStep('form');
      setOtp('');
      closeAuthModal();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid code.');
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleDemo = async () => {
    setBusy(true);
    setError(null);
    try {
      await apiFetch('/api/auth/verify-code', {
        method: 'POST',
        body: JSON.stringify({
          provider: 'google-demo',
          email: email.trim() || 'member@bananapatterns-demo.local',
          name: name.trim() || 'Demo Member',
        }),
      });
      await refreshSession();
      closeAuthModal();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bp-modal-overlay" role="dialog" aria-modal="true" aria-label={isSignUp ? 'Sign up free' : 'Sign in'}>
      <div style={{ maxWidth: 880, margin: '0 auto', padding: '24px 20px 64px', position: 'relative' }}>
        <button
          aria-label="Close"
          onClick={closeAuthModal}
          style={{
            position: 'absolute',
            top: 24,
            right: 20,
            border: 'none',
            background: 'transparent',
            color: 'var(--muted)',
            padding: 8,
          }}
        >
          <X size={24} />
        </button>

        <div style={{ maxWidth: 420, margin: '28px auto 48px', textAlign: 'center' }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              background: 'var(--accent)',
              color: '#fff',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 14,
            }}
          >
            <Lock size={22} />
          </div>

          <h2 style={{ fontSize: 26, fontWeight: 700, margin: '0 0 10px' }}>
            {isSignUp ? 'Sign up free' : 'Sign in'}
          </h2>
          <p style={{ fontSize: 14.5, color: 'var(--muted)', margin: '0 0 22px', lineHeight: 1.55 }}>
            {authModal.reason ||
              (isSignUp
                ? 'An account opens every name, chart and read-out. We email you a 6-digit code to sign in — there is no password to remember.'
                : "Welcome back. We'll email you a 6-digit code — there is no password to remember.")}
          </p>

          <button
            type="button"
            onClick={handleGoogleDemo}
            disabled={busy}
            className="bp-btn"
            style={{ width: '100%', height: 44, fontSize: 14.5, marginBottom: 14 }}
          >
            <span style={{ fontWeight: 700, color: '#4285F4' }}>G</span> Continue with Google
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '12px 0 16px', color: 'var(--faint)', fontSize: 12 }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            <span>or</span>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          </div>

          {step === 'form' ? (
            <form onSubmit={handleRequestCode} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {isSignUp && (
                <input
                  className="bp-input"
                  style={{ height: 44 }}
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              )}
              <input
                className="bp-input"
                style={{ height: 44 }}
                type="email"
                placeholder="you@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              {isSignUp && (
                <input
                  className="bp-input"
                  style={{ height: 44 }}
                  placeholder="Mobile number (optional)"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              )}
              {error && (
                <div style={{ color: 'var(--red)', fontSize: 13, textAlign: 'left' }}>{error}</div>
              )}
              <button
                type="submit"
                disabled={busy}
                className="bp-btn primary"
                style={{ height: 44, fontSize: 14.5, marginTop: 4 }}
              >
                {busy ? 'Sending…' : 'Email me a code'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {demoHint && (
                <div
                  style={{
                    padding: '8px 12px',
                    borderRadius: 8,
                    background: 'var(--accent-wash)',
                    color: 'var(--accent-ink)',
                    fontSize: 13,
                  }}
                >
                  Local dev verification code: <strong className="mono">{demoHint}</strong>
                </div>
              )}
              <input
                className="bp-input mono"
                style={{ height: 44, textAlign: 'center', letterSpacing: '0.25em', fontSize: 18 }}
                placeholder="6-digit code"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
              />
              {error && (
                <div style={{ color: 'var(--red)', fontSize: 13 }}>{error}</div>
              )}
              <button type="submit" disabled={busy} className="bp-btn primary" style={{ height: 44 }}>
                {busy ? 'Verifying…' : 'Verify & continue'}
              </button>
              <button
                type="button"
                className="bp-btn"
                onClick={() => {
                  setStep('form');
                  setError(null);
                }}
              >
                Use a different email
              </button>
            </form>
          )}

          <div style={{ marginTop: 16, fontSize: 13.5, color: 'var(--muted)' }}>
            {isSignUp ? (
              <>
                Already a member?{' '}
                <button
                  type="button"
                  onClick={() => openAuthModal('signin', authModal.reason)}
                  style={{ border: 'none', background: 'none', color: 'var(--accent)', fontWeight: 600, textDecoration: 'underline' }}
                >
                  Sign in
                </button>
              </>
            ) : (
              <>
                New here?{' '}
                <button
                  type="button"
                  onClick={() => openAuthModal('signup', authModal.reason)}
                  style={{ border: 'none', background: 'none', color: 'var(--accent)', fontWeight: 600, textDecoration: 'underline' }}
                >
                  Sign up free
                </button>
              </>
            )}
          </div>
          <div style={{ marginTop: 8, fontSize: 12.5, color: 'var(--faint)' }}>No spam.</div>
        </div>

        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 28 }}>
          <div className="hmeye">WHAT OUR USERS SAY</div>
          <h3 style={{ fontSize: 22, fontWeight: 700, margin: '0 0 16px' }}>In their own words</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
            {MODAL_QUOTES.map((q, i) => (
              <div key={i} className="bp-card" style={{ padding: 16 }}>
                <p style={{ margin: '0 0 10px', fontSize: 13.5, lineHeight: 1.55 }}>{q.text}</p>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>{q.author}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
