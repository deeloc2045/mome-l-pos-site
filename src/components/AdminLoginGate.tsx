import React, { useEffect, useState } from 'react';
import { ShieldCheck, Mail, Lock, KeyRound, Loader2, AlertTriangle } from 'lucide-react';
import { supabase } from '../supabase';

interface AdminLoginGateProps {
  onAdminVerified: (user: { id: string; email?: string | null }) => void;
  onSendOtpEmail: (email: string, subject: string, code: string) => Promise<void>;
}

export default function AdminLoginGate({ onAdminVerified, onSendOtpEmail }: AdminLoginGateProps) {
  const [step, setStep] = useState<'credentials' | 'otp'>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState(''); // Honeypot field
  const [otpInput, setOtpInput] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [verifiedUser, setVerifiedUser] = useState<{ id: string; email?: string | null } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lockSeconds, setLockSeconds] = useState(0);

  // Inject noindex/nofollow/noarchive meta dynamically on the secret admin route
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow, noarchive';
    document.head.appendChild(meta);
    return () => {
      document.head.removeChild(meta);
    };
  }, []);

  // Check initial brute-force lockout status
  useEffect(() => {
    fetch('/api/admin/lock-status')
      .then((r) => r.json())
      .then((d) => {
        if (d?.locked && d.retryAfterSeconds > 0) {
          setLockSeconds(d.retryAfterSeconds);
        }
      })
      .catch(() => {});
  }, []);

  // Countdown timer when locked
  useEffect(() => {
    if (lockSeconds <= 0) return;
    const t = setInterval(() => {
      setLockSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [lockSeconds]);

  const recordLoginAttempt = async (attemptEmail: string, success: boolean, honeypotVal: string) => {
    const res = await fetch('/api/admin/login-attempt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: attemptEmail,
        success,
        website_url: honeypotVal,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 429 && data.retryAfterSeconds) {
      setLockSeconds(data.retryAfterSeconds);
    }
    if (res.status === 403 || res.status === 429) {
      throw new Error(data.error || 'Accès temporairement bloqué.');
    }
    return data;
  };

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockSeconds > 0) return;

    setLoading(true);
    setError(null);

    try {
      // Honeypot & server-side rate-limit pre-check
      if (websiteUrl.trim().length > 0) {
        await recordLoginAttempt(email, false, websiteUrl);
        return;
      }

      const cleanEmail = email.trim().toLowerCase();
      const { data, error: signInErr } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (signInErr || !data.user) {
        await recordLoginAttempt(cleanEmail, false, '');
        throw new Error('Identifiants invalides.');
      }

      // Verify super_admin role via app_metadata or boutiques table
      const { data: boutique } = await supabase
        .from('boutiques')
        .select('role')
        .eq('id', data.user.id)
        .maybeSingle();

      const hasAdminRole =
        data.user.app_metadata?.role === 'super_admin' ||
        boutique?.role === 'super_admin';

      if (!hasAdminRole) {
        await supabase.auth.signOut();
        await recordLoginAttempt(cleanEmail, false, '');
        throw new Error('Accès refusé.');
      }

      await recordLoginAttempt(cleanEmail, true, '');

      // Require 2FA OTP before loading AdminPanel chunk
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      setGeneratedOtp(code);
      setVerifiedUser({ id: data.user.id, email: data.user.email });
      await onSendOtpEmail(cleanEmail, 'Code 2FA Super Admin - Momël POS', code);
      setStep('otp');
    } catch (err: any) {
      setError(err.message || 'Échec de vérification.');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifiedUser) return;
    if (otpInput.trim() !== generatedOtp) {
      setError('Code 2FA incorrect.');
      return;
    }
    onAdminVerified(verifiedUser);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-zinc-900 border border-white/10 rounded-[2.5rem] p-8 md:p-10 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 bg-brand-red/15 border border-brand-red/30 rounded-2xl flex items-center justify-center mx-auto">
            <ShieldCheck className="w-7 h-7 text-brand-red" />
          </div>
          <h1 className="text-2xl font-black font-syne uppercase italic tracking-tighter">Accès Restreint</h1>
          <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest">Authentification Forte & 2FA Requise</p>
        </div>

        {lockSeconds > 0 && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4 flex items-center gap-3 text-red-400 text-xs font-bold">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <span>
              Trop de tentatives échouées. Formulaire bloqué pendant {Math.ceil(lockSeconds / 60)} min ({lockSeconds}s).
            </span>
          </div>
        )}

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-3.5 text-red-400 text-xs font-bold">
            {error}
          </div>
        )}

        {step === 'credentials' ? (
          <form onSubmit={handleCredentialsSubmit} className="space-y-4">
            {/* Honeypot field invisible to human users */}
            <div style={{ display: 'none' }} aria-hidden="true">
              <label htmlFor="website_url">Website URL</label>
              <input
                id="website_url"
                name="website_url"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
              />
            </div>

            <div className="relative">
              <Mail className="w-4 h-4 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                disabled={lockSeconds > 0}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email administrateur"
                className="w-full bg-zinc-950 border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-sm text-white focus:outline-none focus:border-brand-red"
              />
            </div>

            <div className="relative">
              <Lock className="w-4 h-4 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                disabled={lockSeconds > 0}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mot de passe"
                className="w-full bg-zinc-950 border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-sm text-white focus:outline-none focus:border-brand-red"
              />
            </div>

            <button
              type="submit"
              disabled={loading || lockSeconds > 0}
              className="w-full py-4 bg-brand-red hover:bg-brand-red-dark disabled:opacity-50 text-white font-black rounded-2xl uppercase tracking-widest text-xs flex items-center justify-center gap-2 transition"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Vérifier & Envoyer Code 2FA'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleOtpSubmit} className="space-y-4">
            <div className="relative">
              <KeyRound className="w-4 h-4 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                maxLength={6}
                required
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                placeholder="Code 2FA à 6 chiffres"
                className="w-full bg-zinc-950 border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-center font-mono text-lg tracking-widest text-white focus:outline-none focus:border-brand-red"
              />
            </div>
            <button
              type="submit"
              className="w-full py-4 bg-brand-red hover:bg-brand-red-dark text-white font-black rounded-2xl uppercase tracking-widest text-xs transition"
            >
              Déverrouiller l'Espace Admin
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
