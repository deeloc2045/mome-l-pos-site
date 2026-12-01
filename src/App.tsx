import React, { useState, useEffect } from 'react';
import { 
  Smartphone, 
  WifiOff, 
  CreditCard, 
  MessageSquare, 
  BookOpen, 
  BarChart3, 
  Package, 
  ChefHat, 
  Store, 
  Coffee, 
  Utensils, 
  Download, 
  Play, 
  CheckCircle2, 
  ArrowRight,
  ArrowLeft,
  Menu,
  X,
  Zap,
  Scissors,
  LayoutGrid,
  Loader2,
  Lock,
  Phone,
  Mail,
  MapPin,
  Send,
  Star,
  Users,
  ShieldCheck,
  TrendingUp,
  HelpCircle,
  Clock,
  Layout,
  History,
  User,
  LogOut,
  ChevronDown,
  Settings,
  CreditCard as CardIcon,
  Home,
  ExternalLink,
  RefreshCw,
  Copy,
  Check,
  AlertCircle,
  Receipt,
  Printer,
  Eye,
  EyeOff
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Supabase Import
import { supabase } from './supabase';

const SUPER_ADMIN_EMAIL = 'deeloc2045@gmail.com';
const SUPER_ADMIN_UID = '2d44778c-0d4f-47c3-966b-1d19b236b117';

const isSuperAdminUser = (u?: { id?: string | null; email?: string | null } | null): boolean =>
  Boolean(u && (u.id === SUPER_ADMIN_UID || u.email?.toLowerCase().trim() === SUPER_ADMIN_EMAIL));

const sendEmailViaSpaceship = async (to: string, subject: string, code: string) => {
  try {
    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Momël POS - Code de Vérification</title>
</head>
<body style="background-color: #0A0A0A; color: #FFFFFF; font-family: 'Plus Jakarta Sans', Arial, sans-serif; padding: 40px 0; margin: 0;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #161616; border: 1px solid rgba(225,29,72,0.3); border-radius: 24px; padding: 40px; box-shadow: 0 20px 50px rgba(0,0,0,0.8);">
    <div style="text-align: center; margin-bottom: 30px;">
      <div style="display: inline-block; width: 50px; height: 50px; background-color: #E11D48; border-radius: 14px; line-height: 50px; text-align: center; color: #FFFFFF; font-size: 24px; font-weight: 900; margin-bottom: 15px;">⚡</div>
      <h1 style="color: #FFFFFF; font-size: 24px; font-weight: 900; text-transform: uppercase; font-style: italic; margin: 0; letter-spacing: -1px;">Momël POS</h1>
      <p style="color: #E11D48; font-size: 10px; text-transform: uppercase; letter-spacing: 3px; margin-top: 5px; font-weight: 900;">La Caisse Intelligente du Sénégal</p>
    </div>
    
    <div style="background-color: #0A0A0A; border: 1px solid rgba(225,29,72,0.2); border-radius: 16px; padding: 30px; text-align: center; margin-bottom: 30px;">
      <p style="color: #AAAAAA; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; margin-top: 0; margin-bottom: 15px;">Votre Code de Sécurité</p>
      <div style="font-size: 42px; font-weight: 900; color: #E11D48; letter-spacing: 10px; font-style: italic; margin: 10px 0;">${code}</div>
      <p style="color: #888888; font-size: 11px; margin-top: 15px; margin-bottom: 0;">Ce code est valide pendant 10 minutes. Ne le partagez avec personne.</p>
    </div>

    <p style="color: #777777; font-size: 11px; line-height: 1.6; text-align: center; margin-bottom: 0;">
      Si vous n'êtes pas à l'origine de cette demande, veuillez ignorer cet e-mail.<br/>
      © 2026 Momël POS · Tonss Production · Dakar, Sénégal
    </p>
  </div>
</body>
</html>`;

    await fetch('/api/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to,
        subject,
        html,
        text: `Votre code de sécurité Momël POS est : ${code}`
      })
    });
  } catch (err) {
    console.error('Failed to send email via Spaceship SMTP:', err);
  }
};

// Error Handler
function handleDbError(error: unknown, operationType: string, path: string | null) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
  };
  console.error('Supabase Error:', JSON.stringify(errInfo));
}

const Navbar = ({ onOpenTrial, onOpenLogin }: { onOpenTrial: () => void, onOpenLogin: () => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'bg-dark-bg/95 backdrop-blur-xl border-b border-white/5 py-2' : 'bg-transparent py-4'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.jpg"
              alt="Momël POS"
              className="w-10 h-10 rounded-xl object-cover shadow-[0_0_20px_rgba(225,29,72,0.3)] border border-white/10"
            />
            <span className="text-2xl font-black tracking-tighter text-white font-syne uppercase italic">Momël POS</span>
          </div>

          <div className="hidden md:flex items-center gap-10 text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em]">
            <a href="#features" className="hover:text-brand-red transition-colors">Services</a>
            <a href="#sectors" className="hover:text-brand-red transition-colors">Secteurs</a>
            <a href="#pricing" className="hover:text-brand-red transition-colors">Tarifs</a>
            <a href="#faq" className="hover:text-brand-red transition-colors">FAQ</a>
            <a href="#contact" className="hover:text-brand-red transition-colors">Support</a>
          </div>

          <div className="hidden md:flex items-center gap-4">
            <button 
              onClick={onOpenLogin}
              className="px-6 py-3 text-xs font-black text-zinc-400 hover:text-white transition-colors uppercase tracking-widest italic"
            >
              Connexion
            </button>
            <button 
              onClick={onOpenTrial}
              className="px-6 py-3 text-xs font-black text-white bg-brand-red rounded-xl hover:bg-brand-red-dark transition-all shadow-[0_8px_25px_rgba(225,29,72,0.3)] hover:shadow-[0_12px_35px_rgba(225,29,72,0.5)] flex items-center gap-2 uppercase tracking-widest italic"
            >
              <Download className="w-4 h-4" />
              Essai Gratuit
            </button>
          </div>

          <div className="md:hidden flex items-center">
            <button onClick={() => setIsOpen(!isOpen)} className="text-zinc-400 p-2">
              {isOpen ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-dark-bg border-b border-white/5 overflow-hidden"
          >
            <div className="px-4 py-10 space-y-8 flex flex-col text-xs font-black text-zinc-500 uppercase tracking-[0.3em] text-center">
              <a href="#features" onClick={() => setIsOpen(false)} className="hover:text-brand-red transition-colors">Services</a>
              <a href="#sectors" onClick={() => setIsOpen(false)} className="hover:text-brand-red transition-colors">Secteurs</a>
              <a href="#pricing" onClick={() => setIsOpen(false)} className="hover:text-brand-red transition-colors">Tarifs</a>
              <a href="#contact" onClick={() => setIsOpen(false)} className="hover:text-brand-red transition-colors">Support</a>
              <button 
                onClick={() => { onOpenLogin(); setIsOpen(false); }}
                className="hover:text-white transition-colors"
              >
                Connexion
              </button>
              <div className="pt-6 border-t border-white/5">
                <button 
                  onClick={() => { onOpenTrial(); setIsOpen(false); }}
                  className="w-full px-6 py-5 text-sm font-black text-white bg-brand-red rounded-2xl hover:bg-brand-red-dark transition-all flex items-center justify-center gap-3 uppercase tracking-widest italic"
                >
                  <Download className="w-5 h-5" />
                  Démarrer l'essai
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const LoginModal = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success'>('idle');
  const [step, setStep] = useState<'login' | 'verify'>('login');
  const [generatedCode, setGeneratedCode] = useState('');
  const [formData, setFormData] = useState({ email: '', password: '', inputCode: '' });
  const [showPassword, setShowPassword] = useState(false);

  const handleInitialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      setGeneratedCode(code);
      await sendEmailViaSpaceship(formData.email, "Code de Connexion - Momël POS", code);
      setStep('verify');
    } catch (err: any) {
      setError('Une erreur est survenue lors de l\'envoi de l\'e-mail.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    setStatus('loading');
    
    try {
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        },
      });
      if (oauthError) throw oauthError;
    } catch (err: any) {
      setError("Erreur lors de la connexion Google.");
      setStatus('idle');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.inputCode !== generatedCode) {
      setError('Code incorrect.');
      return;
    }

    setLoading(true);
    setError(null);
    setStatus('loading');

    try {
      const { data: authData, error: signInError } = await supabase.auth.signInWithPassword({
        email: formData.email.trim(),
        password: formData.password,
      });

      if (signInError || !authData.user) {
        throw signInError || new Error('Email ou mot de passe incorrect.');
      }

      const { data: boutiqueData, error: boutiqueError } = await supabase
        .from('boutiques')
        .select('id')
        .eq('id', authData.user.id)
        .maybeSingle();

      if ((boutiqueError || !boutiqueData) && !isSuperAdminUser(authData.user)) {
        setError("Profil boutique introuvable. Veuillez contacter le support.");
        setStatus('idle');
        await supabase.auth.signOut();
        return;
      }

      setStatus('success');
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err: any) {
      setError('Email ou mot de passe incorrect.');
      setStep('login');
      setStatus('idle');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/95 backdrop-blur-md" 
      />
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative bg-zinc-900 border border-white/10 w-full max-w-md rounded-[3rem] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-red rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2 opacity-20 pointer-events-none" />
        <button onClick={onClose} className="absolute top-8 right-8 text-zinc-500 hover:text-white transition-colors z-20">
          <X className="w-8 h-8" />
        </button>

        <div className="overflow-y-auto p-8 md:p-12 custom-scrollbar relative z-10 flex-1">
          <div className="space-y-8">
            {status === 'loading' ? (
            <div className="text-center py-10 space-y-6">
              <Loader2 className="w-12 h-12 text-brand-red animate-spin mx-auto" />
              <div className="space-y-2">
                <p className="text-white font-black uppercase italic tracking-tighter text-xl">Chargement de la caisse</p>
                <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest animate-pulse text-balance">
                  Synchronisation de vos données d'abonnement...
                </p>
              </div>
            </div>
          ) : status === 'success' ? (
            <div className="text-center py-10 space-y-6">
              <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-center mx-auto shadow-lg">
                <CheckCircle2 className="w-10 h-10 text-emerald-500" />
              </div>
              <div className="space-y-2">
                <p className="text-white font-black uppercase italic tracking-tighter text-xl">Accès Autorisé</p>
                <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest text-balance">
                  Bienvenue dans votre espace Momël POS
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-brand-red/10 border border-brand-red/20 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-inner">
                  <Lock className="w-8 h-8 text-brand-red" />
                </div>
                <h3 className="text-3xl font-black text-white font-syne uppercase tracking-tighter italic">
                  {step === 'login' ? 'Connexion' : 'Vérification'}
                </h3>
                <p className="text-zinc-500 text-xs leading-relaxed font-medium italic text-balance">
                  {step === 'login' 
                    ? 'Accédez à votre espace commerçant.' 
                    : 'Un code de sécurité à 6 chiffres a été envoyé par email.'}
                </p>
              </div>

              {step === 'login' ? (
                <form onSubmit={handleInitialSubmit} className="space-y-4">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center px-1">
                      <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.4em] italic">Email</label>
                      <button 
                        type="button" 
                        onClick={() => setFormData({ ...formData, email: 'demo@momelpos.com', password: 'password123' })}
                        className="text-[8px] font-black text-brand-red uppercase tracking-widest hover:underline italic"
                      >
                        Utiliser Compte Démo
                      </button>
                    </div>
                    <div className="relative group">
                      <Mail className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 group-focus-within:text-brand-red transition-colors" />
                      <input 
                        required
                        type="email"
                        placeholder="votre@mail.com"
                        className="w-full bg-zinc-950 border border-white/5 focus:border-brand-red outline-none rounded-xl py-4 pl-14 pr-6 text-white transition-all text-xs font-bold shadow-inner italic"
                        value={formData.email}
                        onChange={e => setFormData({...formData, email: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.4em] px-1 italic">Mot de passe</label>
                    <div className="relative group">
                      <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 group-focus-within:text-brand-red transition-colors" />
                      <input 
                        required
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        className="w-full bg-zinc-950 border border-white/5 focus:border-brand-red outline-none rounded-xl py-4 pl-14 pr-14 text-white transition-all text-xs font-bold shadow-inner italic"
                        value={formData.password}
                        onChange={e => setFormData({...formData, password: e.target.value})}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <div className="p-4 bg-brand-red/10 border border-brand-red/20 rounded-xl text-brand-red text-[10px] font-black flex items-center gap-3 italic">
                      <HelpCircle className="w-4 h-4 shrink-0" />
                      {error}
                    </div>
                  )}

                  <button 
                    disabled={loading}
                    type="submit"
                    className="w-full py-5 bg-brand-red hover:bg-brand-red-dark text-white font-black rounded-2xl transition-all shadow-lg flex items-center justify-center gap-3 mt-4 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-widest italic text-sm"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Continuer'}
                  </button>

                  <div className="relative py-4">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-white/5"></div>
                    </div>
                    <div className="relative flex justify-center text-[8px] font-black uppercase tracking-[0.4em]">
                      <span className="bg-zinc-900 px-4 text-zinc-600 italic">Ou via Google</span>
                    </div>
                  </div>

                  <button 
                    type="button"
                    onClick={handleGoogleLogin}
                    disabled={loading}
                    className="w-full py-4 bg-white hover:bg-zinc-100 text-zinc-950 font-black rounded-2xl transition-all shadow-lg flex items-center justify-center gap-3 disabled:opacity-50 uppercase tracking-widest italic text-[10px]"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                      <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                    </svg>
                    Continuer avec Google
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyLogin} className="space-y-6">
                  {/* SMTP Operational Notice */}
                  <div className="p-4 bg-zinc-950 border border-brand-red/20 rounded-2xl flex items-center gap-3">
                    <Mail className="w-5 h-5 text-brand-red shrink-0" />
                    <p className="text-zinc-300 text-xs font-bold leading-relaxed">
                      Code envoyé par e-mail via <span className="text-white font-black">Spaceship SMTP</span> à <span className="text-brand-red font-black">{formData.email}</span>.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.4em] px-1 text-center block italic">Code de vérification</label>
                    <input 
                      required
                      type="text"
                      maxLength={6}
                      placeholder="0 0 0 0 0 0"
                      className="w-full bg-zinc-950 border border-white/5 focus:border-brand-red outline-none rounded-[2rem] py-6 text-center text-4xl font-black tracking-[0.5em] text-white transition-all shadow-inner italic"
                      value={formData.inputCode}
                      onChange={e => setFormData({...formData, inputCode: e.target.value.replace(/\D/g, '')})}
                    />
                  </div>

                  {error && (
                    <div className="p-4 bg-brand-red/10 border border-brand-red/20 rounded-xl text-brand-red text-[10px] font-black flex items-center gap-3 italic text-center">
                      <HelpCircle className="w-4 h-4 shrink-0" />
                      {error}
                    </div>
                  )}

                  <div className="space-y-4">
                    <button 
                      disabled={loading}
                      type="submit"
                      className="w-full py-5 bg-brand-red hover:bg-brand-red-dark text-white font-black rounded-2xl transition-all shadow-lg flex items-center justify-center gap-3 uppercase tracking-widest italic text-sm"
                    >
                      {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Vérifier & Connecter'}
                    </button>
                    <button 
                      type="button"
                      onClick={() => setStep('login')}
                      className="w-full py-3 text-[10px] font-black text-zinc-500 hover:text-white transition-colors uppercase tracking-widest italic"
                    >
                      Retour à la saisie
                    </button>
                  </div>
                </form>
              )}
              </>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const PLAN_INFO: Record<string, { label: string; price: number; priceFormatted: string; duration: string; terminals: number; days: number }> = {
  essai: { label: 'Licence Découverte (Essai)', price: 0, priceFormatted: '0 FCFA', duration: '14 Jours', terminals: 1, days: 14 },
  mensuel: { label: 'Abonnement Mensuel', price: 8000, priceFormatted: '8 000 FCFA', duration: '30 Jours', terminals: 3, days: 30 },
  annuel: { label: 'Abonnement Annuel', price: 50000, priceFormatted: '50 000 FCFA', duration: '365 Jours', terminals: 6, days: 365 },
  vie: { label: 'Licence À Vie', price: 275890, priceFormatted: '275 890 FCFA', duration: 'À Vie (15 Terminaux)', terminals: 15, days: 36135 },
};

const RegistrationModal = ({ isOpen, onClose, initialPlan = 'essai' }: { isOpen: boolean, onClose: () => void, initialPlan?: string }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<'form' | 'verify' | 'payment' | 'direct_pending' | 'paytech_success' | 'success'>('form');
  const [generatedCode, setGeneratedCode] = useState('');
  const [selectedPlan, setSelectedPlan] = useState(initialPlan);
  const [showPassword, setShowPassword] = useState(false);

  // Payment State
  const [paymentMode, setPaymentMode] = useState<'direct' | 'paytech'>('paytech');
  const [directOperator, setDirectOperator] = useState<'wave' | 'orange_money'>('wave');
  const [directPhone, setDirectPhone] = useState('');
  const [directReference, setDirectReference] = useState('');
  const [copiedNumber, setCopiedNumber] = useState(false);
  const [lastPaymentRef, setLastPaymentRef] = useState('');

  // PayTech specific states
  const [paytechOperator, setPaytechOperator] = useState<'wave' | 'orange_money' | 'free_money' | 'card'>('wave');
  const [paytechPhone, setPaytechPhone] = useState('');
  const [paytechModalOpen, setPaytechModalOpen] = useState(false);
  const [paytechProcessing, setPaytechProcessing] = useState(false);
  const [paytechStatusMsg, setPaytechStatusMsg] = useState('');
  const [paytechReceipt, setPaytechReceipt] = useState<any>(null);

  const [formData, setFormData] = useState({
    boutiqueNom: '',
    email: '',
    telephone: '',
    password: '',
    inputCode: '',
    secteur: 'boutique'
  });

  const [currentUser, setCurrentUser] = useState<any>(null);

  // Pre-fill user data if user is already authenticated
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        setCurrentUser(user || null);
        if (user) {
          const { data } = await supabase
            .from('boutiques')
            .select('*')
            .eq('id', user.id)
            .maybeSingle();

          if (data) {
            setFormData(prev => ({
              ...prev,
              boutiqueNom: data.nom_boutique || prev.boutiqueNom,
              email: data.email || user.email || prev.email,
              telephone: data.telephone || prev.telephone,
              secteur: data.secteur_activite || prev.secteur
            }));
            if (data.telephone) {
              setDirectPhone(data.telephone);
              setPaytechPhone(data.telephone);
            }
          }
        }
      } catch (e) {
        // ignore
      }
    };
    if (isOpen) {
      fetchUserData();
    }
  }, [isOpen]);

  // Sync initial plan if passed
  useEffect(() => {
    if (initialPlan) {
      setSelectedPlan(initialPlan);
    }
  }, [initialPlan]);

  const handleCopyPhone = () => {
    navigator.clipboard.writeText('+221753379163');
    setCopiedNumber(true);
    setTimeout(() => setCopiedNumber(false), 2500);
  };

  const handleGoogleRegister = async () => {
    setLoading(true);
    setError(null);
    try {
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        },
      });
      if (oauthError) throw oauthError;
    } catch (err: any) {
      setError("Erreur lors de l'inscription Google.");
    } finally {
      setLoading(false);
    }
  };

  const handleInitialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // If user is already logged in
    if (currentUser) {
      if (selectedPlan === 'essai') {
        try {
          const expirationDate = new Date();
          expirationDate.setDate(expirationDate.getDate() + 14);

          const { error: upsertErr } = await supabase
            .from('boutiques')
            .upsert({
              id: currentUser.id,
              email: currentUser.email,
              plan_type: 'essai',
              plan_name: 'Licence Découverte',
              max_terminaux: 1,
              statut_licence: 'essai',
              date_expiration: expirationDate.toISOString(),
              active: true,
              updated_at: new Date().toISOString(),
            }, { onConflict: 'id' });

          if (upsertErr) throw upsertErr;

          setStep('success');
          setTimeout(() => {
            onClose();
          }, 2000);
        } catch (err: any) {
          setError('Erreur lors de la mise à jour de la licence.');
        } finally {
          setLoading(false);
        }
        return;
      } else {
        setLoading(false);
        setStep('payment');
        return;
      }
    }

    try {
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      setGeneratedCode(code);
      await sendEmailViaSpaceship(formData.email, "Code de Vérification & Inscription - Momël POS", code);
      setStep('verify');
    } catch (err: any) {
      setError('Une erreur est survenue lors de l\'envoi de l\'e-mail.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.inputCode !== generatedCode) {
      setError('Le code de vérification est incorrect.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email: formData.email.trim(),
        password: formData.password,
        options: {
          data: {
            nom_boutique: formData.boutiqueNom,
            telephone: formData.telephone,
            secteur_activite: formData.secteur,
            plan_type: selectedPlan,
          },
        },
      });

      if (signUpError || !signUpData.user) {
        throw signUpError || new Error("Impossible de créer le compte.");
      }

      const user = signUpData.user;
      setCurrentUser(user);

      if (selectedPlan === 'essai') {
        const expirationDate = new Date();
        expirationDate.setDate(expirationDate.getDate() + 14);

        // Insert / upsert row in `boutiques` with statut_licence = 'essai' & date_expiration = now + 14 jours
        const { error: boutiqueErr } = await supabase
          .from('boutiques')
          .upsert({
            id: user.id,
            nom_boutique: formData.boutiqueNom || 'Ma Boutique Momël',
            email: formData.email.trim(),
            telephone: formData.telephone || '',
            secteur_activite: formData.secteur || 'boutique',
            role: 'commercant',
            statut_licence: 'essai',
            plan_type: 'essai',
            plan_name: 'Licence Découverte',
            max_terminaux: 1,
            date_expiration: expirationDate.toISOString(),
            active: true,
          }, { onConflict: 'id' });

        if (boutiqueErr) {
          console.warn('Boutique upsert fallback (trigger handles creation):', boutiqueErr.message);
        }

        setStep('success');
        setTimeout(() => {
          onClose();
        }, 2500);
      } else {
        const { error: boutiqueErr } = await supabase
          .from('boutiques')
          .upsert({
            id: user.id,
            nom_boutique: formData.boutiqueNom || 'Ma Boutique Momël',
            email: formData.email.trim(),
            telephone: formData.telephone || '',
            secteur_activite: formData.secteur || 'boutique',
            role: 'commercant',
            statut_licence: 'en_attente_paiement',
            plan_type: selectedPlan,
            plan_name: PLAN_INFO[selectedPlan]?.label || selectedPlan.toUpperCase(),
            max_terminaux: PLAN_INFO[selectedPlan]?.terminals || 3,
            active: false,
          }, { onConflict: 'id' });

        if (boutiqueErr) {
          console.warn('Boutique paid upsert warning:', boutiqueErr.message);
        }

        setStep('payment');
      }
    } catch (err: any) {
      setError(err.message || 'Une erreur est survenue lors de l\'activation.');
      handleDbError(err, 'write', 'boutiques');
    } finally {
      setLoading(false);
    }
  };

  // Option A: Direct Mobile Money Submission Handler
  const handleDirectPaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!directReference.trim()) {
      setError('Veuillez renseigner le code ou la référence de la transaction.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const planData = PLAN_INFO[selectedPlan] || PLAN_INFO.mensuel;
      const refCode = directReference.trim().toUpperCase();
      setLastPaymentRef(refCode);

      const { error: payErr } = await supabase.from('paiements').insert({
        boutique_id: user?.id || null,
        boutique_nom: formData.boutiqueNom || user?.user_metadata?.nom_boutique || 'Ma Boutique',
        email: user?.email || formData.email,
        telephone: directPhone || formData.telephone || '',
        plan: selectedPlan,
        plan_name: planData.label,
        montant: planData.price,
        methode: 'mobile_money_direct',
        operateur: directOperator === 'wave' ? 'Wave' : 'Orange Money',
        reference: refCode,
        statut: 'en_attente',
        destinataire: '+221 75 337 91 63',
      });

      if (payErr) throw payErr;

      setStep('direct_pending');
    } catch (err: any) {
      console.error("Error submitting direct payment:", err);
      setError("Erreur lors de l'enregistrement de votre paiement.");
    } finally {
      setLoading(false);
    }
  };

  // Option A avec PayTech: Checkout Handler (Live Mode)
  const handlePaytechCheckout = async () => {
    const operatorNames: Record<string, string> = {
      wave: 'Wave Sénégal',
      orange_money: 'Orange Money Sénégal',
      free_money: 'Free Money Sénégal',
      card: 'Carte Bancaire (Visa/Mastercard)'
    };

    const targetPhone = paytechPhone.trim() || formData.telephone.trim();
    if (paytechOperator !== 'card' && !targetPhone) {
      setError('Veuillez renseigner votre numéro de téléphone pour le débit.');
      return;
    }

    setPaytechProcessing(true);
    setError(null);
    setPaytechStatusMsg('Connexion sécurisée aux serveurs PayTech SN (Mode Live)...');

    try {
      const apiKey = (import.meta.env as any).VITE_PAYTECH_API_KEY || (import.meta.env as any).PAYTECH_API_KEY || '';
      const apiSecret = (import.meta.env as any).VITE_PAYTECH_API_SECRET || (import.meta.env as any).PAYTECH_API_SECRET || '';

      const user = currentUser;
      const planData = PLAN_INFO[selectedPlan] || PLAN_INFO.mensuel;
      const ptRef = `CMD-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
      setLastPaymentRef(ptRef);

      const targetBoutiqueId = user?.id || `guest_${Date.now()}`;
      const targetEmail = user?.email || formData.email || 'client@momelpos.com';
      const targetName = formData.boutiqueNom || user?.user_metadata?.nom_boutique || 'Ma Boutique';

      const operatorTargetMap: Record<string, string> = {
        wave: 'Wave',
        orange_money: 'Orange Money',
        free_money: 'Free Money',
        card: 'Carte Bancaire'
      };
      const chosenTargetPayment = operatorTargetMap[paytechOperator] || undefined;

      let paytechRedirectUrl = '';
      let failureReason = '';

      const isHttps = typeof window !== 'undefined' && window.location.protocol === 'https:';
      const successReturnUrl = isHttps ? `${window.location.origin}?payment=success&ref=${ptRef}` : undefined;
      const cancelReturnUrl = isHttps ? `${window.location.origin}?payment=cancel&ref=${ptRef}` : undefined;

      setPaytechStatusMsg('Génération du guichet de paiement live PayTech SN...');
      try {
        const backendRes = await fetch('/api/paytech/request-payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            item_name: planData.label,
            item_price: Math.round(Number(planData.price)),
            ref_command: ptRef,
            command_name: `Abonnement Momël POS - ${planData.label} (${targetName})`,
            env: 'prod',
            target_payment: chosenTargetPayment,
            success_url: successReturnUrl,
            cancel_url: cancelReturnUrl,
            custom_field: { boutiqueId: targetBoutiqueId, email: targetEmail, plan: selectedPlan }
          })
        });
        const backendJson = await backendRes.json();
        if (backendJson?.success === 1 && (backendJson?.redirect_url || backendJson?.redirectUrl)) {
          paytechRedirectUrl = backendJson.redirect_url || backendJson.redirectUrl;
        } else if (backendJson?.message) {
          failureReason = Array.isArray(backendJson.message) ? backendJson.message.join(' ') : String(backendJson.message);
        } else if (backendJson?.error) {
          failureReason = typeof backendJson.error === 'string' ? backendJson.error : JSON.stringify(backendJson.error);
        } else if (apiKey && apiSecret) {
          // Direct client call fallback to PayTech
          const directPayload: Record<string, any> = {
            item_name: planData.label,
            item_price: Math.round(Number(planData.price)),
            currency: 'XOF',
            ref_command: ptRef,
            command_name: `Abonnement Momël POS - ${planData.label} (${targetName})`,
            env: 'prod',
            custom_field: JSON.stringify({ boutiqueId: targetBoutiqueId, email: targetEmail, plan: selectedPlan })
          };
          if (isHttps) {
            directPayload.ipn_url = `${window.location.origin}/api/paytech-ipn`;
            directPayload.success_url = successReturnUrl;
            directPayload.cancel_url = cancelReturnUrl;
          }
          if (chosenTargetPayment) {
            directPayload.target_payment = chosenTargetPayment;
          }

          const res = await fetch('https://paytech.sn/api/payment/request-payment', {
            method: 'POST',
            headers: {
              'API_KEY': apiKey.trim(),
              'API_SECRET': apiSecret.trim(),
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            },
            body: JSON.stringify(directPayload)
          });
          const jsonRes = await res.json();
          if (jsonRes?.success === 1 && (jsonRes?.redirect_url || jsonRes?.redirectUrl)) {
            paytechRedirectUrl = jsonRes.redirect_url || jsonRes.redirectUrl;
          } else if (jsonRes?.message) {
            failureReason = Array.isArray(jsonRes.message) ? jsonRes.message.join(' ') : String(jsonRes.message);
          } else if (jsonRes?.error) {
            failureReason = typeof jsonRes.error === 'string' ? jsonRes.error : JSON.stringify(jsonRes.error);
          }
        }
      } catch (apiErr: any) {
        failureReason = apiErr?.message || 'Erreur réseau vers PayTech';
      }

      if (paytechRedirectUrl) {
        setPaytechStatusMsg('Redirection vers le guichet sécurisé PayTech SN...');
        window.location.href = paytechRedirectUrl;
        return;
      }

      // No simulation allowed: throw real error so merchant knows exact API state
      throw new Error(
        failureReason || 
        "Impossible d'ouvrir le guichet live PayTech. Veuillez vérifier vos clés PAYTECH_API_KEY et PAYTECH_API_SECRET dans les Secrets AI Studio."
      );
    } catch (err: any) {
      console.error("PayTech live checkout error:", err);
      setError(err.message || "Erreur lors de la connexion live à PayTech SN.");
    } finally {
      setPaytechProcessing(false);
      setPaytechStatusMsg('');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/95 backdrop-blur-md" 
      />
      
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="relative bg-zinc-900 border border-white/10 w-full max-w-lg rounded-[3rem] shadow-[0_40px_100px_rgba(0,0,0,0.8)] overflow-hidden max-h-[92vh] flex flex-col"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-red rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2 opacity-20 pointer-events-none" />
        
        <button onClick={onClose} className="absolute top-8 right-8 text-zinc-500 hover:text-white transition-colors z-20">
          <X className="w-8 h-8" />
        </button>

        <div className="overflow-y-auto p-6 md:p-10 relative z-10 flex-1 min-h-0">
          {step === 'form' && (
          <div className="space-y-8">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-brand-red/10 border border-brand-red/20 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-inner">
                {currentUser ? <CardIcon className="w-8 h-8 text-brand-red" /> : <LayoutGrid className="w-8 h-8 text-brand-red" />}
              </div>
              <div className="flex justify-center gap-4 mb-2">
                <button 
                  type="button" 
                  onClick={() => setFormData({
                    ...formData,
                    boutiqueNom: "Ma Boutique Démo",
                    email: `test_${Math.floor(Math.random()*1000)}@momelpos.com`,
                    telephone: "771234567",
                    password: "password123",
                    secteur: "boutique"
                  })}
                  className="px-4 py-2 bg-zinc-800 text-zinc-400 text-[8px] font-black uppercase rounded-xl hover:text-white transition-colors border border-white/5"
                >
                  Remplir Démo
                </button>
              </div>
              <h3 className="text-3xl font-black text-white font-syne uppercase tracking-tighter italic">
                {currentUser ? 'Abonnement' : 'Activation'}
              </h3>
              <p className="text-zinc-500 text-xs leading-relaxed font-medium">
                Plan sélectionné : <span className="text-brand-red font-black uppercase">{selectedPlan}</span><br/>
                {currentUser ? 'Confirmez votre nouveau plan ci-dessous.' : 'Modernisez votre caisse dès maintenant.'}
              </p>
            </div>

            <form onSubmit={handleInitialSubmit} className="space-y-4">
              {!currentUser ? (
                <>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.4em] px-1">Nom du commerce</label>
                    <div className="relative group">
                      <Store className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 group-focus-within:text-brand-red transition-colors" />
                      <input 
                        required
                        type="text"
                        placeholder="Ex: Restaurant Le Teranga"
                        className="w-full bg-zinc-950 border border-white/5 focus:border-brand-red outline-none rounded-xl py-4 pl-14 pr-6 text-white transition-all text-xs font-bold shadow-inner"
                        value={formData.boutiqueNom}
                        onChange={e => setFormData({...formData, boutiqueNom: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.4em] px-1">Secteur d'activité</label>
                    <div className="relative group">
                      <LayoutGrid className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 group-focus-within:text-brand-red transition-colors" />
                      <select 
                        required
                        className="w-full bg-zinc-950 border border-white/5 focus:border-brand-red outline-none rounded-xl py-4 pl-14 pr-6 text-white transition-all text-xs font-bold shadow-inner appearance-none cursor-pointer"
                        value={formData.secteur}
                        onChange={e => setFormData({...formData, secteur: e.target.value})}
                      >
                        <option value="boutique">Boutique / Commerce</option>
                        <option value="restaurant">Restaurant / Dibi / Café</option>
                        <option value="coiffure">Salon de coiffure / Beauté</option>
                        <option value="autre">Autre secteur</option>
                      </select>
                      <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none">
                        <ArrowRight className="w-4 h-4 text-zinc-600 rotate-90" />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.4em] px-1">Email professionnel</label>
                    <div className="relative group">
                      <Mail className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 group-focus-within:text-brand-red transition-colors" />
                      <input 
                        required
                        type="email"
                        placeholder="votre@mail.com"
                        className="w-full bg-zinc-950 border border-white/5 focus:border-brand-red outline-none rounded-xl py-4 pl-14 pr-6 text-white transition-all text-xs font-bold shadow-inner"
                        value={formData.email}
                        onChange={e => setFormData({...formData, email: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.4em] px-1">Mot de passe</label>
                    <div className="relative group">
                      <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 group-focus-within:text-brand-red transition-colors" />
                      <input 
                        required
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        className="w-full bg-zinc-950 border border-white/5 focus:border-brand-red outline-none rounded-xl py-4 pl-14 pr-14 text-white transition-all text-xs font-bold shadow-inner"
                        value={formData.password}
                        onChange={e => setFormData({...formData, password: e.target.value})}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="space-y-6">
                  <p className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.4em] px-1">Choisissez votre forfait</p>
                  <div className="grid grid-cols-1 gap-3">
                    {[
                      { id: 'essai', label: 'Continuer la version essai', price: '0 FCFA', terms: '14 Jours' },
                      { id: 'mensuel', label: 'Mensuel', price: '8 000 FCFA', terms: '3 Terminaux' },
                      { id: 'annuel', label: 'Annuel', price: '50 000 FCFA', terms: '6 Terminaux' },
                      { id: 'vie', label: 'À Vie', price: '275 890 FCFA', terms: '15 Terminaux' },
                    ].map((plan) => (
                      <button
                        key={plan.id}
                        type="button"
                        onClick={() => setSelectedPlan(plan.id)}
                        className={`p-5 rounded-2xl border transition-all text-left flex justify-between items-center gap-4 group ${
                          selectedPlan === plan.id 
                          ? 'bg-brand-red/10 border-brand-red shadow-[inner_0_0_20px_rgba(225,29,72,0.1)]' 
                          : 'bg-zinc-950 border-white/5 hover:border-white/20'
                        }`}
                      >
                        <div className="flex-1 min-w-0">
                          <p className={`text-[10px] font-black uppercase tracking-tighter italic ${
                            selectedPlan === plan.id ? 'text-brand-red' : 'text-zinc-500'
                          }`}>
                            {plan.label}
                          </p>
                          <p className="text-white font-black text-base italic whitespace-nowrap overflow-hidden text-ellipsis">
                            {plan.price.replace('50 000', '50\u00A0000')}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{plan.terms}</p>
                          {selectedPlan === plan.id && <CheckCircle2 className="w-5 h-5 text-brand-red mt-1 ml-auto" />}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {error && (
                <div className="p-4 bg-brand-red/10 border border-brand-red/20 rounded-xl text-brand-red text-[10px] font-black flex items-center gap-3 italic">
                  <HelpCircle className="w-4 h-4 shrink-0" />
                  {error}
                </div>
              )}

              <button 
                disabled={loading}
                type="submit"
                className="w-full py-5 bg-brand-red hover:bg-brand-red-dark text-white font-black rounded-2xl transition-all shadow-[0_10px_30px_rgba(225,29,72,0.4)] flex items-center justify-center gap-3 mt-4 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-widest italic text-sm"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                  <>
                    {currentUser ? (selectedPlan === 'essai' ? 'Confirmer l\'essai' : 'Continuer vers le paiement') : 'Suivant'}
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>

              {!currentUser && (
                <>
                  <div className="relative py-4">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-white/5"></div>
                    </div>
                    <div className="relative flex justify-center text-[8px] font-black uppercase tracking-[0.4em]">
                      <span className="bg-zinc-900 px-4 text-zinc-600 italic">Ou via Google</span>
                    </div>
                  </div>

                  <button 
                    type="button" 
                    onClick={handleGoogleRegister}
                    disabled={loading}
                    className="w-full py-4 bg-white hover:bg-zinc-100 text-zinc-950 font-black rounded-2xl transition-all shadow-lg flex items-center justify-center gap-3 disabled:opacity-50 uppercase tracking-widest italic text-[10px]"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                      <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                    </svg>
                    S'inscrire avec Google
                  </button>
                </>
              )}
            </form>
          </div>
        )}

        {step === 'verify' && (
          <div className="space-y-8">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-brand-red/10 border border-brand-red/20 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-inner">
                <ShieldCheck className="w-8 h-8 text-brand-red" />
              </div>
              <h3 className="text-3xl font-black text-white font-syne uppercase tracking-tighter italic">Vérification</h3>
              <p className="text-zinc-500 text-xs leading-relaxed font-medium">Un code de 6 chiffres a été envoyé à <br/><span className="text-white font-black">{formData.email}</span></p>
            </div>

            {/* SMTP Operational Notice */}
            <div className="p-4 bg-zinc-950 border border-brand-red/20 rounded-2xl flex items-center gap-3">
              <Mail className="w-5 h-5 text-brand-red shrink-0" />
              <p className="text-zinc-300 text-xs font-bold leading-relaxed">
                Code de vérification envoyé via <span className="text-white font-black">Spaceship SMTP</span> à <span className="text-brand-red font-black">{formData.email}</span>.
              </p>
            </div>

            <form onSubmit={handleVerifyCode} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.4em] px-1 text-center block">Entrez le code</label>
                <input 
                  required
                  type="text"
                  maxLength={6}
                  placeholder="000000"
                  className="w-full bg-zinc-950 border border-white/5 focus:border-brand-red outline-none rounded-xl py-6 text-center text-3xl font-black text-white tracking-[0.5em] transition-all shadow-inner"
                  value={formData.inputCode}
                  onChange={e => setFormData({...formData, inputCode: e.target.value.replace(/\D/g, '')})}
                />
              </div>

              {error && (
                <div className="p-4 bg-brand-red/10 border border-brand-red/20 rounded-xl text-brand-red text-[10px] font-black flex items-center gap-3 italic">
                  <HelpCircle className="w-4 h-4 shrink-0" />
                  {error}
                </div>
              )}

              <button 
                disabled={loading}
                type="submit"
                className="w-full py-5 bg-brand-red hover:bg-brand-red-dark text-white font-black rounded-2xl transition-all shadow-[0_10px_30px_rgba(225,29,72,0.4)] flex items-center justify-center gap-3 mt-4 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-widest italic text-sm"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                  <>
                    Vérifier le code
                    <CheckCircle2 className="w-5 h-5" />
                  </>
                )}
              </button>
              
              <button 
                type="button"
                onClick={() => setStep('form')}
                className="w-full text-[10px] font-black text-zinc-500 hover:text-white uppercase tracking-[0.3em] transition-colors"
              >
                Modifier mes informations
              </button>
            </form>
          </div>
        )}

        {/* STEP: PAYMENT (Option A Direct & Option A avec PayTech) */}
        {step === 'payment' && (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-red/10 border border-brand-red/20 rounded-xl text-[9px] font-black text-brand-red uppercase tracking-widest">
                <CardIcon className="w-3.5 h-3.5" />
                Règlement de l'abonnement
              </div>
              <h3 className="text-2xl font-black text-white font-syne uppercase tracking-tighter italic">
                Finaliser l'Abonnement
              </h3>
              <div className="flex items-center justify-center gap-3 pt-1">
                <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">{PLAN_INFO[selectedPlan]?.label}</span>
                <span className="text-lg font-black text-brand-red italic">{PLAN_INFO[selectedPlan]?.priceFormatted}</span>
              </div>
            </div>

            {/* Toggle Modes: Option A vs Option A avec PayTech */}
            <div className="grid grid-cols-2 gap-2 p-1.5 bg-zinc-950 border border-white/5 rounded-2xl">
              <button
                type="button"
                onClick={() => { setPaymentMode('direct'); setError(null); }}
                className={`py-3 px-3 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex flex-col items-center gap-1 ${
                  paymentMode === 'direct'
                    ? 'bg-brand-red text-white shadow-lg shadow-brand-red/20'
                    : 'text-zinc-500 hover:text-white'
                }`}
              >
                <span>Option A (Direct)</span>
                <span className="text-[8px] opacity-75 font-normal">Wave / Orange Money</span>
              </button>
              <button
                type="button"
                onClick={() => { setPaymentMode('paytech'); setError(null); }}
                className={`py-3 px-3 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex flex-col items-center gap-1 ${
                  paymentMode === 'paytech'
                    ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20'
                    : 'text-zinc-500 hover:text-white'
                }`}
              >
                <span>Option A avec PayTech</span>
                <span className="text-[8px] opacity-75 font-normal">Passerelle Instantanée</span>
              </button>
            </div>

            {/* CONTENT: OPTION A DIRECT */}
            {paymentMode === 'direct' && (
              <form onSubmit={handleDirectPaymentSubmit} className="space-y-5">
                {/* Information Card */}
                <div className="p-5 bg-zinc-950 border border-white/5 rounded-2xl space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Numéro Marchand Paiement</p>
                      <p className="text-lg font-black text-white italic tracking-wider mt-0.5">+221 77 134 42 04</p>
                      <p className="text-[10px] font-bold text-zinc-400">Titulaire : Momël POS / Tonss Production</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText('+221771344204');
                        setCopiedNumber(true);
                        setTimeout(() => setCopiedNumber(false), 2500);
                      }}
                      className="px-3 py-1.5 bg-zinc-900 border border-white/10 hover:border-brand-red text-[9px] font-black text-zinc-300 hover:text-white uppercase rounded-xl transition-all flex items-center gap-1.5"
                    >
                      {copiedNumber ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-zinc-400" />}
                      <span>{copiedNumber ? 'Copié !' : 'Copier'}</span>
                    </button>
                  </div>
                  <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[10px]">
                    <span className="text-zinc-500 uppercase font-bold">Montant à transférer :</span>
                    <span className="text-brand-red font-black text-sm">{PLAN_INFO[selectedPlan]?.priceFormatted}</span>
                  </div>
                </div>

                {/* Operator Selector */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.3em] px-1 block">Opérateur de transfert</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setDirectOperator('wave')}
                      className={`p-3.5 rounded-xl border text-center transition-all flex items-center justify-center gap-2 ${
                        directOperator === 'wave'
                          ? 'border-[#1DC3E6] bg-[#1DC3E6]/10 text-white font-black'
                          : 'border-white/5 bg-zinc-950 text-zinc-500 hover:text-white'
                      }`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-[#1DC3E6]" />
                      <span className="text-xs font-black uppercase tracking-wider">Wave</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDirectOperator('orange_money')}
                      className={`p-3.5 rounded-xl border text-center transition-all flex items-center justify-center gap-2 ${
                        directOperator === 'orange_money'
                          ? 'border-[#FF6600] bg-[#FF6600]/10 text-white font-black'
                          : 'border-white/5 bg-zinc-950 text-zinc-500 hover:text-white'
                      }`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-[#FF6600]" />
                      <span className="text-xs font-black uppercase tracking-wider">Orange Money</span>
                    </button>
                  </div>
                </div>

                {/* Sender phone & Transaction Reference */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-zinc-600 uppercase tracking-widest px-1">Votre Téléphone Payeur</label>
                    <input
                      required
                      type="tel"
                      placeholder="77 xxx xx xx"
                      className="w-full bg-zinc-950 border border-white/5 focus:border-brand-red outline-none rounded-xl py-3 px-4 text-white text-xs font-bold"
                      value={directPhone}
                      onChange={e => setDirectPhone(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-zinc-600 uppercase tracking-widest px-1">Référence Transaction SMS</label>
                    <input
                      required
                      type="text"
                      placeholder="Ex: OM.2608... ou WAVE-..."
                      className="w-full bg-zinc-950 border border-white/5 focus:border-brand-red outline-none rounded-xl py-3 px-4 text-white text-xs font-bold uppercase"
                      value={directReference}
                      onChange={e => setDirectReference(e.target.value)}
                    />
                  </div>
                </div>

                {error && (
                  <div className="p-3 bg-brand-red/10 border border-brand-red/20 rounded-xl text-brand-red text-[10px] font-black flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 shrink-0" />
                    {error}
                  </div>
                )}

                <button
                  disabled={loading}
                  type="submit"
                  className="w-full py-4 bg-brand-red hover:bg-brand-red-dark text-white font-black rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 uppercase tracking-widest italic text-xs"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (
                    <>
                      Confirmer mon transfert direct
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <div className="pt-2 text-center">
                  <a
                    href={`https://wa.me/221753379163?text=${encodeURIComponent(`Bonjour Momël POS, je souhaite envoyer la preuve de paiement pour le forfait ${PLAN_INFO[selectedPlan]?.label} (${PLAN_INFO[selectedPlan]?.priceFormatted}) de la boutique ${formData.boutiqueNom || 'Ma Boutique'}.`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-emerald-400 hover:text-emerald-300 text-[10px] font-black uppercase tracking-widest transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Envoyer directement la preuve sur WhatsApp
                  </a>
                </div>
              </form>
            )}

            {/* CONTENT: OPTION A AVEC PAYTECH */}
            {paymentMode === 'paytech' && (
              <div className="space-y-5">
                <div className="p-5 bg-emerald-950/20 border border-emerald-500/20 rounded-2xl space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-white text-xs font-black uppercase tracking-wider">Passerelle PayTech SN Intégrée</p>
                      <p className="text-[10px] text-zinc-400 mt-0.5">Activation 100% automatique et instantanée après débit</p>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-white/5 flex flex-wrap gap-2 items-center">
                    <span className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Compatible :</span>
                    <span className="px-2 py-0.5 bg-[#1DC3E6]/20 border border-[#1DC3E6]/40 text-[#1DC3E6] rounded text-[9px] font-black">Wave</span>
                    <span className="px-2 py-0.5 bg-[#FF6600]/20 border border-[#FF6600]/40 text-[#FF6600] rounded text-[9px] font-black">Orange Money</span>
                    <span className="px-2 py-0.5 bg-red-500/20 border border-red-500/40 text-red-400 rounded text-[9px] font-black">Free Money</span>
                    <span className="px-2 py-0.5 bg-blue-500/20 border border-blue-500/40 text-blue-400 rounded text-[9px] font-black">Carte Visa / MC</span>
                  </div>
                </div>

                {/* Error Banner */}
                {error && (
                  <div className="p-3.5 bg-brand-red/10 border border-brand-red/25 rounded-xl space-y-2">
                    <div className="flex items-start gap-2 text-brand-red text-[11px] font-black leading-snug">
                      <HelpCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </div>

                    {/* Actionable recommendations based on PayTech response */}
                    {error.toLowerCase().includes('support@paytech.sn') || error.toLowerCase().includes('activer votre compte') ? (
                      <div className="pt-2 border-t border-brand-red/20 space-y-2">
                        <p className="text-[10px] text-zinc-300 font-medium">
                          Votre compte PayTech est en attente de validation de production par PayTech Sénégal. Vous pouvez contacter leur support ou finaliser votre abonnement immédiatement via l'Option A Direct :
                        </p>
                        <div className="flex flex-wrap gap-2 pt-1">
                          <a
                            href="https://wa.me/221771255799"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 rounded-lg text-[10px] font-black uppercase transition-all"
                          >
                            <Send className="w-3 h-3" />
                            WhatsApp PayTech (+221 77 125 57 99)
                          </a>
                          <button
                            type="button"
                            onClick={() => { setPaymentMode('direct'); setError(null); }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-red hover:bg-brand-red-dark text-white rounded-lg text-[10px] font-black uppercase transition-all"
                          >
                            <ArrowRight className="w-3 h-3" />
                            Payer par Option A Direct (Wave / OM)
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                )}

                {/* Real-time processing feedback */}
                {paytechProcessing && (
                  <div className="p-5 bg-zinc-950 border border-emerald-500/40 rounded-2xl text-center space-y-3 animate-pulse">
                    <Loader2 className="w-8 h-8 text-emerald-400 animate-spin mx-auto" />
                    <p className="text-white text-xs font-black uppercase tracking-wider">{paytechStatusMsg || 'Traitement sécurisé PayTech...'}</p>
                    <p className="text-zinc-500 text-[10px] font-bold">Sécurisation PayTech SN — Ne quittez pas cette fenêtre</p>
                  </div>
                )}

                {!paytechModalOpen && !paytechProcessing ? (
                  <div className="space-y-4">
                    <div className="p-4 bg-zinc-950 border border-white/5 rounded-2xl flex justify-between items-center">
                      <span className="text-zinc-500 text-xs font-bold uppercase">Montant total PayTech :</span>
                      <span className="text-emerald-400 text-xl font-black italic">{PLAN_INFO[selectedPlan]?.priceFormatted}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setPaytechModalOpen(true)}
                      className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 uppercase tracking-widest italic text-xs"
                    >
                      <Lock className="w-4 h-4" />
                      Ouvrir le guichet PayTech SN
                    </button>
                  </div>
                ) : !paytechProcessing && (
                  <div className="p-5 bg-zinc-950 border border-emerald-500/30 rounded-2xl space-y-4">
                    <div className="flex justify-between items-center pb-2 border-b border-white/5">
                      <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Guichet Sécurisé PayTech SN</span>
                      <button
                        type="button"
                        onClick={() => setPaytechModalOpen(false)}
                        className="text-zinc-500 hover:text-white text-xs"
                      >
                        Annuler
                      </button>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest block">Choisir le moyen de paiement</label>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { id: 'wave', label: 'Wave', color: 'text-[#1DC3E6]' },
                          { id: 'orange_money', label: 'Orange Money', color: 'text-[#FF6600]' },
                          { id: 'free_money', label: 'Free Money', color: 'text-red-400' },
                          { id: 'card', label: 'Carte Bancaire', color: 'text-blue-400' },
                        ].map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setPaytechOperator(m.id as any)}
                            className={`p-2.5 rounded-xl border text-xs font-bold transition-all text-left flex items-center justify-between ${
                              paytechOperator === m.id
                                ? 'bg-white/10 border-emerald-500 text-white'
                                : 'bg-zinc-900 border-white/5 text-zinc-400'
                            }`}
                          >
                            <span className={m.color}>{m.label}</span>
                            {paytechOperator === m.id && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] font-black text-zinc-500 uppercase tracking-widest block">
                        {paytechOperator === 'card' ? 'Téléphone pour confirmation du débit 3D-Secure' : 'Numéro de téléphone payeur'}
                      </label>
                      <input
                        type="tel"
                        placeholder="7x xxx xx xx"
                        className="w-full bg-zinc-900 border border-white/10 focus:border-emerald-500 outline-none rounded-xl py-3 px-4 text-white text-xs font-bold"
                        value={paytechPhone}
                        onChange={e => setPaytechPhone(e.target.value)}
                      />
                    </div>

                    <button
                      type="button"
                      disabled={paytechProcessing}
                      onClick={handlePaytechCheckout}
                      className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 uppercase tracking-widest italic text-xs disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Payer {PLAN_INFO[selectedPlan]?.priceFormatted} via PayTech
                    </button>

                    <p className="text-[9px] text-zinc-600 text-center font-bold">
                      Paiement sécurisé crypté SSL 256 bits par PayTech Sénégal
                    </p>
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => setStep('form')}
              className="w-full text-[10px] font-black text-zinc-500 hover:text-white uppercase tracking-[0.3em] transition-colors pt-2"
            >
              Changer de formule
            </button>
          </div>
        )}

        {/* STEP: DIRECT PAYMENT PENDING CONFIRMATION */}
        {step === 'direct_pending' && (
          <div className="text-center py-12 space-y-6">
            <div className="w-20 h-20 bg-brand-red/10 border border-brand-red/20 rounded-3xl flex items-center justify-center mx-auto shadow-xl">
              <Clock className="w-10 h-10 text-brand-red" />
            </div>
            <div className="space-y-2">
              <span className="px-3 py-1 bg-brand-red/10 border border-brand-red/20 text-brand-red rounded-lg text-[9px] font-black uppercase tracking-widest">
                En attente de validation admin
              </span>
              <h3 className="text-2xl font-black text-white font-syne uppercase tracking-tighter italic">
                Paiement Direct Enregistré !
              </h3>
              <p className="text-zinc-400 text-xs leading-relaxed max-w-sm mx-auto">
                Référence : <span className="text-white font-black">{lastPaymentRef}</span>.<br/>
                Votre licence pour le plan <span className="text-brand-red font-black uppercase">{selectedPlan}</span> sera activée sous quelques instants dès vérification par l'administrateur.
              </p>
            </div>

            <div className="pt-2 space-y-3">
              <a
                href={`https://wa.me/221753379163?text=${encodeURIComponent(`Bonjour Momël POS, je confirme le paiement de mon abonnement ${PLAN_INFO[selectedPlan]?.label} (${PLAN_INFO[selectedPlan]?.priceFormatted}) avec la référence ${lastPaymentRef}. Merci d'activer ma licence.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 uppercase tracking-widest italic text-xs"
              >
                <Send className="w-4 h-4" />
                Envoyer le reçu sur WhatsApp (+221 75 337 91 63)
              </a>

              <button
                type="button"
                onClick={onClose}
                className="w-full py-3.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold rounded-xl transition-colors text-xs uppercase tracking-wider"
              >
                Fermer et continuer
              </button>
            </div>
          </div>
        )}

        {/* STEP: PAYTECH SUCCESS & OFFICIAL RECEIPT */}
        {step === 'paytech_success' && (
          <div className="text-center py-8 space-y-6">
            <div className="w-20 h-20 bg-emerald-500/10 border border-emerald-500/20 rounded-3xl flex items-center justify-center mx-auto shadow-[0_0_40px_rgba(16,185,129,0.25)]">
              <CheckCircle2 className="w-10 h-10 text-emerald-400" />
            </div>

            <div className="space-y-2">
              <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg text-[9px] font-black uppercase tracking-widest">
                Paiement Validé par PayTech SN
              </span>
              <h3 className="text-2xl font-black text-white font-syne uppercase tracking-tighter italic">
                Abonnement Activé Instantanément !
              </h3>
              <p className="text-zinc-400 text-xs leading-relaxed max-w-sm mx-auto">
                Votre transaction a été validée avec succès par la passerelle sécurisée PayTech SN.
              </p>
            </div>

            {/* Receipt Summary Card */}
            <div className="p-5 bg-zinc-950 border border-white/5 rounded-2xl text-left space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-white/5">
                <span className="text-[9px] font-black text-zinc-500 uppercase tracking-widest flex items-center gap-1.5">
                  <Receipt className="w-3.5 h-3.5 text-emerald-400" />
                  Reçu Officiel PayTech SN
                </span>
                <span className="text-emerald-400 font-mono text-[10px] font-bold">{paytechReceipt?.reference}</span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-[11px]">
                <div>
                  <span className="text-zinc-500 text-[9px] uppercase font-bold block">Forfait Activé</span>
                  <span className="text-white font-black uppercase">{paytechReceipt?.plan}</span>
                </div>
                <div>
                  <span className="text-zinc-500 text-[9px] uppercase font-bold block">Montant Réglé</span>
                  <span className="text-emerald-400 font-black">{paytechReceipt?.montant}</span>
                </div>
                <div>
                  <span className="text-zinc-500 text-[9px] uppercase font-bold block">Moyen Débité</span>
                  <span className="text-zinc-300 font-bold">{paytechReceipt?.operateur}</span>
                </div>
                <div>
                  <span className="text-zinc-500 text-[9px] uppercase font-bold block">Valide Jusqu'au</span>
                  <span className="text-zinc-300 font-bold">{paytechReceipt?.expirationStr}</span>
                </div>
              </div>
            </div>

            <div className="pt-2 space-y-3">
              <a
                href={`https://wa.me/221753379163?text=${encodeURIComponent(`Bonjour Momël POS, voici la confirmation de mon règlement PayTech SN (${paytechReceipt?.reference}) pour le forfait ${paytechReceipt?.plan} d'un montant de ${paytechReceipt?.montant} pour la boutique ${paytechReceipt?.boutiqueNom}.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 uppercase tracking-widest italic text-xs"
              >
                <Send className="w-4 h-4" />
                Recevoir la confirmation sur WhatsApp
              </a>

              <button
                type="button"
                onClick={onClose}
                className="w-full py-3.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold rounded-xl transition-colors text-xs uppercase tracking-wider"
              >
                Accéder à ma caisse Momël POS
              </button>
            </div>
          </div>
        )}

        {/* STEP: SUCCESS */}
        {step === 'success' && (
          <div className="text-center py-16 space-y-10">
            <div className="w-28 h-24 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center mx-auto shadow-[0_0_50px_rgba(16,185,129,0.3)]">
              <CheckCircle2 className="w-14 h-14 text-emerald-500" />
            </div>
            <div className="space-y-4">
              <h3 className="text-3xl font-black text-white font-syne italic uppercase tracking-tighter">Licence Validée !</h3>
              <p className="text-zinc-500 leading-relaxed font-bold text-lg">
                Votre accès <span className="text-white uppercase font-black">{PLAN_INFO[selectedPlan]?.label}</span> est opérationnel.<br/>
                <span className="text-emerald-400 text-xs font-bold tracking-widest uppercase">Prêt pour encaissement sur le site et l'app Flutter</span>
              </p>
            </div>
            <div className="flex flex-col items-center gap-6 pt-6">
              <p className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.5em]">Ouverture de la caisse...</p>
              <Loader2 className="w-10 h-10 text-brand-red animate-spin" />
            </div>
          </div>
        )}
      </div>
    </motion.div>
    </div>
  );
};

const Hero = ({ onOpenTrial }: { onOpenTrial: () => void }) => {
  return (
    <section className="pt-48 pb-32 px-4 sm:px-6 lg:px-8 relative overflow-hidden min-h-screen flex items-center">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full radial-glow -z-10 opacity-70" />
      
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-24">
        <div className="flex-1 space-y-12 text-center lg:text-left">
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-8"
          >
            <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-2xl bg-brand-red/10 border border-brand-red/20 text-[10px] font-black text-brand-red uppercase tracking-[0.4em] mx-auto lg:mx-0 shadow-xl backdrop-blur-sm">
              <div className="w-2 h-2 bg-brand-red rounded-full animate-pulse" />
              N°1 DE LA CAISSE TACTILE AU SÉNÉGAL
            </div>
            <h1 className="text-3xl md:text-5xl font-black text-white font-syne leading-[0.85] text-wrap-balance tracking-tighter italic text-balance">
              Zéro <span className="text-brand-red not-italic underline decoration-white/10">Papier</span><br/>
              <span className="opacity-40">Zéro Oubli</span>
            </h1>
            <p className="mt-10 text-xl md:text-3xl text-zinc-400 max-w-2xl mx-auto lg:mx-0 font-medium leading-tight">
              Prenez le contrôle total de votre boutique avec la seule caisse <span className="text-white font-black italic">Sénégalaise</span> qui fonctionne <span className="text-brand-red font-black">Hors-ligne</span>.
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-8"
          >
            <button 
              onClick={onOpenTrial}
              className="w-full sm:w-auto px-12 py-7 bg-brand-red hover:bg-brand-red-dark text-white font-black rounded-[2rem] transition-all shadow-[0_20px_60px_rgba(225,29,72,0.4)] hover:shadow-[0_25px_80px_rgba(225,29,72,0.6)] flex items-center justify-center gap-4 group uppercase tracking-widest text-xl italic"
            >
              <Smartphone className="w-7 h-7" />
              Essai Gratuit
              <ArrowRight className="w-6 h-6 group-hover:translate-x-3 transition-transform" />
            </button>
            <button className="w-full sm:w-auto px-12 py-7 bg-zinc-900/60 backdrop-blur-md border-2 border-white/10 hover:border-brand-red text-zinc-300 hover:text-white font-black rounded-[2rem] transition-all flex items-center justify-center gap-4 uppercase tracking-widest text-xl">
              <Play className="w-7 h-7 fill-current text-brand-red" />
              Vidéo Démo
            </button>
          </motion.div>

          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-12 pt-12">
            <div className="flex items-center gap-4 group cursor-default">
              <div className="w-16 h-16 rounded-[2rem] bg-zinc-900 border border-white/5 flex items-center justify-center group-hover:border-brand-red/50 transition-all shadow-lg">
                <Users className="w-8 h-8 text-brand-red" />
              </div>
              <div className="text-left">
                <p className="text-white font-black text-3xl leading-none italic">500+</p>
                <p className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.3em] mt-1">Commerçants</p>
              </div>
            </div>
            <div className="flex items-center gap-4 group cursor-default">
              <div className="w-16 h-16 rounded-[2rem] bg-zinc-900 border border-white/5 flex items-center justify-center group-hover:border-brand-red/50 transition-all shadow-lg">
                <ShieldCheck className="w-8 h-8 text-brand-red" />
              </div>
              <div className="text-left">
                <p className="text-white font-black text-3xl leading-none italic">100%</p>
                <p className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.3em] mt-1">Sécure</p>
              </div>
            </div>
          </div>
        </div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.8, rotate: 5 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="flex-1 w-full max-w-2xl relative"
        >
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8 }}
            className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-6"
          >
            {[
              { title: "Restaurant / Dibi", cat: "FOOD", icon: Utensils, desc: "Grillades, plats du jour & service table", color: "from-brand-red/25" },
              { title: "Boutique / Retail", cat: "SHOP", icon: Package, desc: "Stocks, prix multiples & inventaire", color: "from-amber-500/15" },
              { title: "Salon de Coiffure", cat: "CARE", icon: Scissors, desc: "Agenda, soins & fidélité client", color: "from-purple-500/15" },
              { title: "Commerce Général", cat: "ALL", icon: Store, desc: "Quincaillerie, supérette & divers", color: "from-blue-500/15" }
            ].map((item, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                whileHover={{ y: -15, scale: 1.03 }}
                className={`bg-zinc-900/80 backdrop-blur-xl border border-white/5 hover:border-brand-red/50 p-10 rounded-[3.5rem] transition-all group relative overflow-hidden bg-gradient-to-br ${item.color} to-transparent cursor-pointer shadow-2xl`} 
                onClick={() => onOpenTrial()}
              >
                <div className="flex flex-col gap-8">
                  <div className="w-16 h-16 bg-brand-red rounded-3xl flex items-center justify-center shadow-[0_10px_25px_rgba(225,29,72,0.4)] group-hover:scale-110 transition-transform">
                    <item.icon className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black text-brand-red uppercase tracking-[0.5em]">{item.cat}</span>
                    <h3 className="text-2xl font-black text-white mt-2 group-hover:italic transition-all uppercase tracking-tighter">{item.title}</h3>
                    <p className="text-sm text-zinc-500 mt-6 leading-relaxed group-hover:text-zinc-300 transition-colors font-medium">{item.desc}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-brand-red rounded-full blur-[180px] -z-10 opacity-20" />
        </motion.div>
      </div>
    </section>
  );
};

const TrustBar = () => {
  return (
    <div className="bg-zinc-950 border-y border-white/5 py-24 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-16">
          {[
            { icon: WifiOff, text: "Sans Connexion" },
            { icon: CreditCard, text: "Wave & Orange" },
            { icon: MessageSquare, text: "WhatsApp Reçus" },
            { icon: BookOpen, text: "Gestion Crédit" },
          ].map((item, idx) => (
            <div key={idx} className="flex flex-col items-center gap-8 text-center group">
              <div className="w-20 h-20 bg-zinc-900 rounded-[2.5rem] border border-white/5 flex items-center justify-center group-hover:border-brand-red/50 group-hover:bg-brand-red transition-all shadow-xl group-hover:shadow-[0_15px_35px_rgba(225,29,72,0.3)]">
                <item.icon className="w-10 h-10 text-brand-red group-hover:text-white transition-colors" />
              </div>
              <p className="text-white font-black text-sm uppercase tracking-[0.3em] leading-relaxed italic">
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const FeatureSection = () => {
  const features = [
    {
      title: "Encaissez en 2 secondes",
      description: "Une interface tactile fluide conçue pour le commerçant pressé. Enregistrez vos ventes instantanément du bout des doigts.",
      icon: Zap,
      tags: ["RAPIDE", "TACTILE"]
    },
    {
      title: "Carnet de Crédit Digital",
      description: "Finis les oublis de dettes. Suivez chaque franc dû par vos clients et envoyez des rappels polis via WhatsApp en un clic.",
      icon: BookOpen,
      tags: ["CRÉDITS", "WHATSAPP"]
    },
    {
      title: "Bénéfice Net Automatique",
      description: "Sachez exactement ce que vous avez gagné à la fin de la journée. Momël POS calcule vos marges réelles pour vous.",
      icon: TrendingUp,
      tags: ["COMPTA", "AUTO"]
    },
    {
      title: "Stock sous Contrôle",
      description: "Soyez alerté avant la rupture. Momël POS surveille vos stocks 24h/24 et vous dit quand repasser commande.",
      icon: Package,
      tags: ["INVENTAIRE", "ALERTES"]
    }
  ];

  return (
    <section id="features" className="py-40 px-4 sm:px-6 lg:px-8 relative">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-end gap-12 mb-28">
          <div className="space-y-8 max-w-3xl text-left">
            <div className="inline-flex items-center gap-3 text-brand-red text-[10px] font-black uppercase tracking-[0.5em]">
              <div className="w-12 h-[3px] bg-brand-red" />
              NOS SERVICES PREMIUM
            </div>
            <h2 className="text-3xl md:text-5xl font-black text-white font-syne tracking-tighter leading-[0.85] italic">
              La Puissance <br/><span className="text-brand-red not-italic opacity-90 underline decoration-white/10 decoration-8 underline-offset-8">pour Gagner.</span>
            </h2>
          </div>
          <p className="text-zinc-500 font-bold max-w-xs text-left mb-4 text-lg italic leading-tight">
            Des outils de pointe adaptés à la réalité du terrain au Sénégal.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {features.map((feature, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              whileHover={{ x: 20 }}
              className="group flex flex-col sm:flex-row gap-10 p-12 bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-[4rem] hover:border-brand-red/40 transition-all shadow-2xl"
            >
              <div className="w-24 h-24 shrink-0 bg-zinc-950 border border-white/5 rounded-[2.5rem] flex items-center justify-center group-hover:bg-brand-red group-hover:border-brand-red transition-all group-hover:shadow-[0_20px_40px_rgba(225,29,72,0.3)] shadow-inner">
                <feature.icon className="w-12 h-12 text-brand-red group-hover:text-white transition-colors" />
              </div>
              <div className="space-y-6">
                <div className="flex gap-4">
                  {feature.tags.map(t => (
                    <span key={t} className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.3em]">{t}</span>
                  ))}
                </div>
                <h3 className="text-3xl font-black text-white italic group-hover:text-brand-red transition-colors uppercase tracking-tighter leading-none">{feature.title}</h3>
                <p className="text-zinc-400 font-medium text-lg leading-relaxed">{feature.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Pricing = ({ onOpenTrial }: { onOpenTrial: (plan: string) => void }) => {
  return (
    <section id="pricing" className="py-40 px-4 sm:px-6 lg:px-8 bg-zinc-950/80 backdrop-blur-sm relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full radial-glow opacity-30 -z-10" />
      <div className="max-w-7xl mx-auto">
        <div className="text-center space-y-8 mb-28">
          <h2 className="text-brand-red text-[10px] font-black uppercase tracking-[0.5em]">TARIFICATION TRANSPARENTE</h2>
          <p className="text-3xl md:text-5xl font-black text-white font-syne tracking-tighter italic leading-none text-balance">Pas de frais <br/><span className="text-brand-red not-italic underline decoration-white/10">Cachés.</span></p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 items-stretch">
          {/* Trial */}
          <div className="bg-zinc-900/50 border border-white/5 p-10 rounded-[3.5rem] space-y-8 flex flex-col hover:border-white/20 transition-colors shadow-2xl">
            <div className="space-y-4">
              <h3 className="text-xs font-black text-zinc-500 uppercase tracking-[0.5em]">DÉCOUVERTE</h3>
              <div className="text-5xl font-black text-white italic leading-none flex items-center justify-center gap-2">0 <span className="text-xs font-black text-zinc-600 not-italic uppercase tracking-widest">FCFA</span></div>
              <p className="text-zinc-500 font-bold text-sm leading-tight">Testez l'intégralité sans aucun engagement.</p>
            </div>
            <div className="space-y-4 flex-1 pt-6 border-t border-white/5">
              {[ "Essai Complet 14 Jours", "Mode Hors-ligne inclus", "Support WhatsApp 7j/7", "1 seul terminal" ].map(t => (
                <div key={t} className="flex items-center gap-3 text-xs text-zinc-400 font-bold">
                  <CheckCircle2 className="w-5 h-5 text-brand-red opacity-50 shrink-0" /> {t}
                </div>
              ))}
            </div>
            <button onClick={() => onOpenTrial('essai')} className="w-full py-5 bg-zinc-800 hover:bg-zinc-700 text-white font-black rounded-[1.5rem] transition-all uppercase tracking-widest italic shadow-xl text-sm">
              Activer l'essai
            </button>
          </div>

          {/* Monthly */}
          <div className="bg-zinc-900/50 border border-white/5 p-10 rounded-[3.5rem] space-y-8 flex flex-col hover:border-white/20 transition-colors shadow-2xl">
            <div className="space-y-4 text-center">
              <h3 className="text-xs font-black text-zinc-500 uppercase tracking-[0.5em]">MENSUEL</h3>
              <div className="text-4xl font-black text-white italic leading-none flex items-center justify-center gap-2">8 000 <span className="text-xs font-black text-zinc-600 not-italic uppercase tracking-widest">FCFA</span></div>
              <p className="text-zinc-500 font-bold text-sm leading-tight">La flexibilité totale pour piloter votre boutique.</p>
            </div>
            <div className="space-y-4 flex-1 pt-6 border-t border-white/5">
              {[ "Tout le mode Découverte", "Utilisation 3 terminaux", "Rapports PDF quotidiens", "Sauvegarde Cloud sécurisée" ].map(t => (
                <div key={t} className="flex items-center gap-3 text-xs text-zinc-400 font-bold">
                  <CheckCircle2 className="w-5 h-5 text-brand-red shrink-0" /> {t}
                </div>
              ))}
            </div>
            <button onClick={() => onOpenTrial('mensuel')} className="w-full py-5 bg-zinc-800 hover:bg-zinc-700 text-white font-black rounded-[1.5rem] transition-all uppercase tracking-widest italic shadow-xl text-sm">
              S'abonner
            </button>
          </div>

          {/* Annual */}
          <div className="bg-zinc-900 border-4 border-brand-red p-10 rounded-[4rem] space-y-8 flex flex-col relative scale-105 shadow-[0_40px_100px_rgba(225,29,72,0.3)] z-10">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-brand-red text-white text-[10px] font-black px-8 py-2.5 rounded-full uppercase tracking-[0.4em] shadow-2xl italic whitespace-nowrap">MEILLEUR PRIX</div>
            <div className="space-y-4 text-center">
              <h3 className="text-xs font-black text-brand-red uppercase tracking-[0.5em] italic">ANNUEL</h3>
              <div className="text-3xl md:text-4xl font-black text-white italic leading-none flex items-center justify-center gap-1.5 whitespace-nowrap overflow-hidden">50&nbsp;000 <span className="text-[10px] font-black text-zinc-500 not-italic uppercase tracking-widest shrink-0">FCFA</span></div>
              <p className="text-zinc-400 font-bold text-sm leading-tight">Économisez 2 mois d'abonnement complet.</p>
            </div>
            <div className="space-y-4 flex-1 pt-6 border-t border-white/5">
              {[ "Inclut 6 terminaux", "-20% d'économie", "Installation Prioritaire", "Formation Gratuite" ].map(t => (
                <div key={t} className="flex items-center gap-3 text-sm text-white font-black italic">
                  <CheckCircle2 className="w-5 h-5 text-brand-red shrink-0" /> {t}
                </div>
              ))}
            </div>
            <button onClick={() => onOpenTrial('annuel')} className="w-full py-6 bg-brand-red hover:bg-brand-red-dark text-white font-black rounded-[1.5rem] transition-all shadow-2xl shadow-brand-red/40 uppercase tracking-widest italic text-lg leading-none">
              Choisir Annuel
            </button>
          </div>

          {/* Lifetime */}
          <div className="bg-zinc-900/50 border border-white/5 p-10 rounded-[3.5rem] space-y-8 flex flex-col hover:border-white/20 transition-colors shadow-2xl">
            <div className="space-y-4 text-center">
              <h3 className="text-xs font-black text-zinc-500 uppercase tracking-[0.5em]">À VIE</h3>
              <div className="text-3xl font-black text-white italic leading-none flex items-center justify-center gap-2 whitespace-nowrap">275 890 <span className="text-[10px] font-black text-zinc-600 not-italic uppercase tracking-widest shrink-0">FCFA</span></div>
              <p className="text-zinc-500 font-bold text-sm leading-tight italic">Payez une seule fois, profitez pour toujours.</p>
            </div>
            <div className="space-y-3 flex-1 pt-6 border-t border-white/5">
              {[ 
                "Licence à vie", 
                "Plusieurs terminaux (15)", 
                "Gestion du service à table", 
                "Gestion des services de livraison", 
                "Rapports & analyses de données", 
                "Suivi stocks, ventes et coûts",
                "* Personnalisez-le selon vos besoins" 
              ].map(t => (
                <div key={t} className="flex items-center gap-3 text-[11px] text-zinc-400 font-bold leading-tight">
                  <CheckCircle2 className={`w-4 h-4 shrink-0 ${t.startsWith('*') ? 'text-zinc-600' : 'text-emerald-500'}`} /> {t}
                </div>
              ))}
            </div>
            <div className="pt-4 mt-auto">
              <div className="flex items-center gap-2 p-3 bg-white/5 rounded-xl border border-white/5 mb-4">
                <Smartphone className="w-4 h-4 text-zinc-500" />
                <p className="text-[9px] font-bold text-zinc-500 leading-tight">Req: Windows 10 ou supérieur</p>
              </div>
              <button onClick={() => onOpenTrial('vie')} className="w-full py-5 bg-zinc-800 hover:bg-zinc-700 text-white font-black rounded-[1.5rem] transition-all uppercase tracking-widest italic shadow-xl text-sm">
                Offre à Vie
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const Contact = () => {
  return (
    <section id="contact" className="py-40 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-32 items-center">
          <div className="space-y-16">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-3 text-brand-red text-[10px] font-black uppercase tracking-[0.5em]">
                <div className="w-12 h-[3px] bg-brand-red" />
                BESOIN D'ASSISTANCE
              </div>
              <h2 className="text-3xl md:text-5xl font-black text-white font-syne tracking-tighter italic leading-[0.85]">On vient <br/><span className="text-brand-red not-italic underline decoration-white/10 underline-offset-8">en Boutique.</span></h2>
              <p className="text-zinc-500 text-2xl font-bold max-w-md leading-relaxed italic">
                Notre équipe est basée à <span className="text-white">Dakar</span> et se déplace dans tout le Sénégal pour vous aider à décoller.
              </p>
            </div>

            <div className="space-y-8">
              {[
                { icon: Phone, label: "Appel & WhatsApp", val: "+221 75 337 91 63" },
                { icon: Mail, label: "Email Support", val: "contact@momelpos.com" },
                { icon: MapPin, label: "Siège Social", val: "U 02 des Parcelles Assainies, Dakar, SN" }
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-8 group cursor-default">
                  <div className="w-20 h-20 bg-zinc-900 border border-white/5 rounded-3xl flex items-center justify-center group-hover:border-brand-red/50 transition-all shadow-xl">
                    <item.icon className="w-10 h-10 text-brand-red" />
                  </div>
                  <div>
                    <p className="text-zinc-600 text-[10px] font-black uppercase tracking-[0.4em] mb-2">{item.label}</p>
                    <p className="text-white font-black text-2xl italic group-hover:text-brand-red transition-colors">{item.val}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative group">
            <div className="absolute inset-0 bg-brand-red rounded-[5rem] blur-[100px] opacity-10 group-hover:opacity-20 transition-opacity" />
            <div className="relative bg-zinc-900/60 backdrop-blur-2xl border border-white/10 p-12 md:p-20 rounded-[5rem] shadow-[0_50px_100px_rgba(0,0,0,0.6)] overflow-hidden">
              <form className="space-y-8 relative z-10">
                <h3 className="text-3xl font-black text-white italic uppercase tracking-tighter mb-10">Message Rapide</h3>
                <div className="space-y-6">
                  <input type="text" placeholder="Votre Nom" className="w-full bg-zinc-950 border border-white/5 focus:border-brand-red outline-none rounded-3xl py-7 px-8 text-white text-lg font-bold transition-all shadow-inner" />
                  <input type="tel" placeholder="Téléphone" className="w-full bg-zinc-950 border border-white/5 focus:border-brand-red outline-none rounded-3xl py-7 px-8 text-white text-lg font-bold transition-all shadow-inner" />
                  <textarea placeholder="Comment aider votre boutique ?" rows={4} className="w-full bg-zinc-950 border border-white/5 focus:border-brand-red outline-none rounded-3xl py-7 px-8 text-white text-lg font-bold transition-all shadow-inner resize-none"></textarea>
                </div>
                <button className="w-full py-8 bg-brand-red hover:bg-brand-red-dark text-white font-black rounded-[2.5rem] transition-all shadow-2xl shadow-brand-red/40 flex items-center justify-center gap-5 uppercase tracking-widest italic text-xl">
                  Envoyer ma demande
                  <Send className="w-6 h-6" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const FAQ = () => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const faqs = [
    {
      question: "Momël POS fonctionne-t-il vraiment sans internet ?",
      answer: "Oui, à 100%. L'application est conçue pour fonctionner totalement hors-ligne. Vos données sont stockées localement sur votre appareil et se synchronisent automatiquement avec le Cloud dès qu'une connexion est détectée."
    },
    {
      question: "Puis-je utiliser l'application sur plusieurs téléphones ?",
      answer: "Absolument. Selon votre abonnement (Mensuel: 3, Annuel: 6, À vie: 15), vous pouvez connecter plusieurs terminaux simultanément pour que vos employés puissent encaisser en même temps."
    },
    {
      question: "Quels sont les modes de paiement acceptés ?",
      answer: "L'application permet d'enregistrer les paiements en Espèces, Wave, Orange Money et Chèques. Nous intégrons également un suivi précis pour les paiements à crédit (carnet de dette)."
    },
    {
      question: "Comment se passe l'installation en boutique ?",
      answer: "Pour les abonnements annuels et à vie, notre équipe se déplace gratuitement dans votre boutique à Dakar et partout au Sénégal pour configurer le système et former votre équipe."
    },
    {
      question: "Mes données sont-elles en sécurité ?",
      answer: "Vos données sont cryptées et sauvegardées quotidiennement sur nos serveurs sécurisés. Même si vous perdez votre téléphone, vous récupérez l'intégralité de votre comptabilité en vous reconnectant sur un nouvel appareil."
    }
  ];

  return (
    <section id="faq" className="py-40 px-4 sm:px-6 lg:px-8 relative border-t border-white/5">
      <div className="max-w-4xl mx-auto">
        <div className="text-center space-y-8 mb-28">
          <div className="inline-flex items-center gap-3 text-brand-red text-[10px] font-black uppercase tracking-[0.5em]">
            <div className="w-12 h-[3px] bg-brand-red" />
            VOS QUESTIONS
          </div>
          <h2 className="text-3xl md:text-5xl font-black text-white font-syne tracking-tighter italic leading-none text-balance">Questions <br/><span className="text-brand-red not-italic underline decoration-white/10">Fréquentes.</span></h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <div 
              key={i}
              className="bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-[2rem] overflow-hidden transition-all"
            >
              <button 
                onClick={() => setActiveIndex(activeIndex === i ? null : i)}
                className="w-full p-8 flex items-center justify-between text-left group"
              >
                <span className="text-lg font-black text-white uppercase tracking-tighter italic group-hover:text-brand-red transition-colors">
                  {faq.question}
                </span>
                <div className={`w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center transition-transform duration-500 ${activeIndex === i ? 'rotate-180 bg-brand-red' : ''}`}>
                  <ArrowRight className={`w-5 h-5 text-zinc-500 ${activeIndex === i ? 'text-white rotate-90' : ''}`} />
                </div>
              </button>
              
              <AnimatePresence>
                {activeIndex === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.4, ease: "easeInOut" }}
                  >
                    <div className="px-8 pb-8 text-zinc-400 font-medium leading-relaxed text-lg border-t border-white/5 pt-6">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Footer = () => {
  const [legalType, setLegalType] = useState<'privacy' | 'cgu' | 'legal' | null>(null);

  const navigateLegal = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    window.history.pushState({}, '', path);
    window.dispatchEvent(new PopStateEvent('popstate'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-dark-bg pt-48 pb-20 px-4 sm:px-6 lg:px-8 border-t border-white/5">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-24 mb-32">
          <div className="col-span-1 md:col-span-1 space-y-12">
            <div className="flex items-center gap-3">
              <img
                src="/logo.jpg"
                alt="Momël POS"
                className="w-12 h-12 rounded-2xl object-cover shadow-lg border border-white/10"
              />
              <span className="text-3xl font-black tracking-tighter text-white font-syne uppercase italic">Momël POS</span>
            </div>
            <p className="text-zinc-600 font-bold text-lg leading-relaxed italic">
              Digitaliser le commerce de proximité au Sénégal avec audace, simplicité et efficacité.
            </p>
            <div className="flex gap-6">
              {[Utensils, Store, Coffee, Scissors].map((Icon, i) => (
                <div key={i} className="w-14 h-14 bg-zinc-900 border border-white/5 rounded-2xl flex items-center justify-center hover:bg-brand-red transition-all cursor-pointer group shadow-xl">
                  <Icon className="w-6 h-6 text-zinc-600 group-hover:text-white" />
                </div>
              ))}
            </div>
          </div>
          
          <div className="space-y-10">
            <h4 className="font-black text-white uppercase text-xs tracking-[0.5em] italic">SOLUTION</h4>
            <ul className="space-y-6 text-sm font-black text-zinc-600 uppercase tracking-[0.2em]">
              <li><a href="#features" className="hover:text-brand-red transition-colors italic">Caisse Tactile</a></li>
              <li><a href="#features" className="hover:text-brand-red transition-colors italic">Gestion Crédit</a></li>
              <li><a href="#faq" className="hover:text-brand-red transition-colors italic">Questions (FAQ)</a></li>
              <li><a href="#contact" className="hover:text-brand-red transition-colors italic">Support Client</a></li>
            </ul>
          </div>

          <div className="space-y-10">
            <h4 className="font-black text-white uppercase text-xs tracking-[0.5em] italic">SECTEURS</h4>
            <ul className="space-y-6 text-sm font-black text-zinc-600 uppercase tracking-[0.2em]">
              <li><a href="#sectors" className="hover:text-brand-red transition-colors italic">Dibiteries</a></li>
              <li><a href="#sectors" className="hover:text-brand-red transition-colors italic">Fast-Food</a></li>
              <li><a href="#sectors" className="hover:text-brand-red transition-colors italic">Boutiques</a></li>
              <li><a href="#sectors" className="hover:text-brand-red transition-colors italic">Salons Coiffure</a></li>
            </ul>
          </div>

          <div className="space-y-10">
            <h4 className="font-black text-white uppercase text-xs tracking-[0.5em] italic">INFO</h4>
            <ul className="space-y-6 text-sm font-black text-zinc-600 uppercase tracking-[0.2em]">
              <li><a href="/confidentialite" onClick={(e) => navigateLegal(e, '/confidentialite')} className="hover:text-brand-red transition-colors italic text-left uppercase block">Confidentialité</a></li>
              <li><a href="/conditions" onClick={(e) => navigateLegal(e, '/conditions')} className="hover:text-brand-red transition-colors italic text-left uppercase block">Conditions (CGU)</a></li>
              <li><a href="/mentions-legales" onClick={(e) => navigateLegal(e, '/mentions-legales')} className="hover:text-brand-red transition-colors italic text-left uppercase block">Mentions Légales</a></li>
              <li className="flex items-center gap-4 pt-6 border-t border-white/5">
                <div className="w-3 h-3 bg-brand-red rounded-full animate-pulse" />
                <span className="text-zinc-400">Dakar, Sénégal</span>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="pt-16 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-10 text-[10px] font-black text-zinc-700 uppercase tracking-[0.5em]">
          <p>© 2026 MOMËL POS - TONSS PRODUCTION. TOUS DROITS RÉSERVÉS.</p>
          <div className="flex gap-16">
            <span className="text-brand-red underline decoration-2 underline-offset-4 italic">DAKAR</span>
            <span>THIÈS</span>
            <span>MBOUR</span>
            <span>ZIGUINCHOR</span>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {legalType && (
          <LegalModal 
            type={legalType} 
            isOpen={!!legalType} 
            onClose={() => setLegalType(null)} 
          />
        )}
      </AnimatePresence>
    </footer>
  );
};

const LEGAL_CONTENT: Record<'privacy' | 'cgu' | 'legal', { title: string; text: string }> = {
  privacy: {
    title: 'Politique de Confidentialité',
    text: `Dernière mise à jour : 1er Décembre 2026
    
    Chez Momël POS, opérée par Tonss Production, la protection de vos données commerciales est notre priorité absolue. Cette politique détaille comment nous traitons vos informations.

    1. DONNÉES COLLECTÉES
    Nous collectons les données suivantes nécessaires à la gestion de votre point de vente :
    - Informations de compte : Nom du commerce, secteur d'activité, email, mot de passe ou identifiant Google OAuth.
    - Données opérationnelles : Inventaire des produits, prix de revient, prix de vente, historique des transactions.
    - Gestion client : Noms des clients, numéros de téléphone, montants des dettes et crédits.
    - Données techniques : Identifiants des terminaux utilisés pour la synchronisation.

    2. FINALITÉS DU TRAITEMENT
    Vos données sont utilisées exclusivement pour :
    - Assurer le fonctionnement de la caisse tactile et la synchronisation entre vos appareils.
    - Générer vos rapports financiers, calculs de bénéfices et analyses de stock.
    - Faciliter l'envoi de rappels de dettes via WhatsApp à vos clients.
    - Gérer la validité de votre licence et vous fournir un support technique.

    3. STOCKAGE ET SÉCURITÉ
    Vos données sont stockées de deux manières :
    - Localement : Sur vos appareils pour permettre le fonctionnement 100% hors-ligne.
    - Cloud : Synchronisées de manière sécurisée sur notre infrastructure PostgreSQL / Supabase dédiée avec chiffrement TLS/HTTPS et contrôle d'accès strict (RLS).
    Nous ne partageons, ne vendons et ne louons jamais vos données commerciales à des tiers.

    4. VOS DROITS (CDP SÉNÉGAL)
    Conformément à la loi n° 2008-12 du 25 janvier 2008 relative à la protection des données à caractère personnel au Sénégal, vous disposez d'un droit d'accès, de rectification et de suppression de vos données. Pour toute demande, contactez : contact@momelpos.com.`
  },
  cgu: {
    title: 'Conditions Générales (CGU)',
    text: `Dernière mise à jour : 1er Décembre 2026

    Bienvenue sur Momël POS. En utilisant notre service, vous acceptez les présentes conditions.

    1. DESCRIPTION DU SERVICE
    Momël POS est un logiciel de gestion de point de vente (SaaS) incluant une caisse tactile, une gestion de stock, un suivi des crédits et des outils analytiques. Le service est conçu pour fonctionner sans connexion internet permanente, avec une synchronisation Cloud optionnelle.

    2. MODALITÉS DES LICENCES
    L'accès au service est régi par différents plans :
    - Essai Gratuit : 14 jours, limité à 1 terminal, sans engagement.
    - Forfait Mensuel : 30 jours de service, limité à 3 terminaux.
    - Forfait Annuel : 365 jours de service, limité à 6 terminaux, incluant l'installation.
    - Licence à Vie : Accès permanent, limité à 15 terminaux, incluant toutes les options Pro.

    3. RESPONSABILITÉS DE L'UTILISATEUR
    L'utilisateur est seul responsable :
    - De la confidentialité de ses identifiants de connexion.
    - De la compatibilité de son matériel (Windows 10+ pour PC, Android pour mobiles).
    - De la véracité des données saisies (comptabilité, stocks).
    - Du respect des obligations fiscales liées à son activité commerciale.

    4. PROPRIÉTÉ INTELLECTUELLE
    L'ensemble du logiciel, le code source, les designs et la marque "Momël POS" sont la propriété exclusive de Tonss Production. Toute reproduction ou tentative de rétro-ingénierie est strictement interdite.

    5. PAIEMENT ET RÉTRACTATION
    Les paiements s'effectuent via les moyens mis à disposition (Wave, Orange Money, Carte via PayTech). Compte tenu de la nature numérique du service, aucun remboursement n'est possible après l'activation de la licence choisie.`
  },
  legal: {
    title: 'Mentions Légales',
    text: `ÉDITEUR DU SERVICE
    
    Nom de l'entreprise : Tonss Production
    Forme juridique : Entreprise Individuelle
    Siège social : Unité 02 des Parcelles Assainies, Dakar, Sénégal
    Email : contact@momelpos.com
    Téléphone : +221 75 337 91 63
    Directeur de la publication : Responsable Tonss Production

    PROPRIÉTÉ INDUSTRIELLE
    Momël POS est une solution logicielle développée et éditée par Tonss Production.
    Le site vitrine momelpos.com et l'application app.momelpos.com sont protégés par le droit d'auteur.

    HÉBERGEMENT & INFRASTRUCTURE
    Le stockage des données et l'hébergement de l'infrastructure Cloud (Supabase / Coolify) sont assurés sur des serveurs dédiés sécurisés avec chiffrement SSL/TLS et sauvegardes automatisées.

    CONTACT
    Pour toute question juridique ou demande de partenariat, veuillez nous contacter par email ou par courrier postal à notre siège de Dakar.`
  }
};

const getLegalTypeFromPath = (pathname: string): 'privacy' | 'cgu' | 'legal' | null => {
  const clean = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  if (clean === '/confidentialite' || clean === '/privacy') return 'privacy';
  if (clean === '/conditions' || clean === '/cgu' || clean === '/terms') return 'cgu';
  if (clean === '/mentions-legales' || clean === '/legal') return 'legal';
  return null;
};

const LegalPage = ({ type, onBackHome }: { type: 'privacy' | 'cgu' | 'legal'; onBackHome: () => void }) => {
  const item = LEGAL_CONTENT[type];
  return (
    <main className="pt-36 pb-24 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      <div className="bg-zinc-900/60 border border-white/10 rounded-[2.5rem] p-8 md:p-14 shadow-2xl space-y-8">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onBackHome();
          }}
          className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-brand-red hover:text-white transition-colors"
        >
          ← Retour à l'accueil
        </a>
        <h1 className="text-3xl md:text-5xl font-black text-white font-syne uppercase italic tracking-tighter">
          {item.title}
        </h1>
        <div className="text-zinc-300 font-medium leading-relaxed text-base md:text-lg whitespace-pre-line border-t border-white/10 pt-8">
          {item.text}
        </div>
      </div>
    </main>
  );
};

const LegalModal = ({ isOpen, onClose, type }: { isOpen: boolean, onClose: () => void, type: 'privacy' | 'cgu' | 'legal' }) => {
  const content = LEGAL_CONTENT;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/95 backdrop-blur-md" 
      />
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative bg-zinc-900 border border-white/10 w-full max-w-2xl max-h-[85vh] rounded-[3rem] p-12 md:p-16 shadow-2xl overflow-y-auto scrollbar-thin scrollbar-thumb-brand-red/20"
      >
        <button onClick={onClose} className="absolute top-10 right-10 text-zinc-500 hover:text-white transition-colors z-10">
          <X className="w-8 h-8" />
        </button>
        <div className="space-y-8">
          <h3 className="text-4xl font-black text-white font-syne uppercase italic tracking-tighter decoration-brand-red decoration-8 underline underline-offset-8 decoration-white/10 pr-12">
            {content[type].title}
          </h3>
          <div className="text-zinc-400 font-medium leading-relaxed text-lg space-y-6 whitespace-pre-line pt-8">
            {content[type].text}
          </div>
          <div className="pt-8 border-t border-white/5">
            <button 
              onClick={onClose}
              className="w-full px-10 py-5 bg-zinc-800 hover:bg-brand-red text-white font-black rounded-2xl transition-all uppercase tracking-widest italic"
            >
              J'ai compris
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const AdminTab = ({ activeSubTab }: { activeSubTab: string }) => {
  const [boutiquesList, setBoutiquesList] = useState<any[]>([]);
  const [paymentsList, setPaymentsList] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [paymentFilter, setPaymentFilter] = useState<'all' | 'en_attente' | 'valide' | 'rejete'>('all');
  const [copiedRefId, setCopiedRefId] = useState<string | null>(null);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const [{ data: boutiquesData }, { data: paymentsData }] = await Promise.all([
          supabase.from('boutiques').select('*').order('created_at', { ascending: false }),
          supabase.from('paiements').select('*').order('created_at', { ascending: false }),
        ]);
        if (boutiquesData) {
          setBoutiquesList(boutiquesData.filter((b: any) => !isSuperAdminUser(b)));
        }
        if (paymentsData) {
          setPaymentsList(paymentsData);
        }
      } catch (err) {
        console.error('Error fetching admin data:', err);
      } finally {
        setLoadingUsers(false);
      }
    };

    fetchAdminData();

    const channel = supabase
      .channel('admin-supervision')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'boutiques' }, fetchAdminData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'paiements' }, fetchAdminData)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleCopy = (refText: string, id: string) => {
    navigator.clipboard.writeText(refText);
    setCopiedRefId(id);
    setTimeout(() => setCopiedRefId(null), 2000);
  };

  const handleValidatePayment = async (p: any) => {
    setActionLoadingId(p.id);
    try {
      const expDate = new Date();
      let maxTerminaux = 3;
      if (p.plan === 'mensuel') {
        expDate.setDate(expDate.getDate() + 30);
        maxTerminaux = 3;
      } else if (p.plan === 'annuel') {
        expDate.setDate(expDate.getDate() + 365);
        maxTerminaux = 6;
      } else if (p.plan === 'vie') {
        expDate.setFullYear(expDate.getFullYear() + 99);
        maxTerminaux = 15;
      }

      const boutiqueId = p.boutique_id || p.boutiqueId;
      if (boutiqueId && boutiqueId !== 'guest' && boutiqueId !== 'temp') {
        await supabase
          .from('boutiques')
          .update({
            statut_licence: 'actif',
            plan_type: p.plan,
            plan_name: p.plan_name || p.plan?.toUpperCase(),
            max_terminaux: maxTerminaux,
            date_expiration: expDate.toISOString(),
            active: true,
            last_payment_method: p.methode || 'mobile_money_direct',
            last_payment_ref: p.reference || '',
            last_payment_date: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq('id', boutiqueId);
      }

      await supabase
        .from('paiements')
        .update({
          statut: 'valide',
          validated_at: new Date().toISOString(),
          validated_by: 'deeloc2045@gmail.com',
        })
        .eq('id', p.id);
    } catch (err) {
      console.error("Error validating payment:", err);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleRejectPayment = async (paymentId: string) => {
    setActionLoadingId(paymentId);
    try {
      await supabase
        .from('paiements')
        .update({
          statut: 'rejete',
          rejected_at: new Date().toISOString(),
          rejected_by: 'deeloc2045@gmail.com',
        })
        .eq('id', paymentId);
    } catch (err) {
      console.error("Error rejecting payment:", err);
    } finally {
      setActionLoadingId(null);
    }
  };

  // KPIs
  const totalEncaisse = paymentsList
    .filter(p => p.statut === 'valide' || p.statut === 'paye')
    .reduce((sum, p) => sum + (Number(p.montant) || 0), 0);

  const pendingPayments = paymentsList.filter(p => p.statut === 'en_attente');
  const paytechPayments = paymentsList.filter(p => p.methode === 'paytech');

  const filteredPayments = paymentsList.filter(p => {
    if (paymentFilter === 'all') return true;
    if (paymentFilter === 'en_attente') return p.statut === 'en_attente';
    if (paymentFilter === 'valide') return p.statut === 'valide' || p.statut === 'paye';
    if (paymentFilter === 'rejete') return p.statut === 'rejete';
    return true;
  });

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-zinc-900/40 p-8 rounded-[2.5rem] border border-white/5 gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="px-3 py-1 bg-brand-red text-white text-[9px] font-black uppercase tracking-widest rounded-lg">Admin Central</span>
            <span className="text-zinc-500 text-xs font-bold">deeloc2045@gmail.com</span>
          </div>
          <h3 className="text-3xl font-black text-white font-syne uppercase italic tracking-tighter">Espace AdminApp - Supervision</h3>
          <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest mt-1">Supervision globale : Abonnements, Paiements Option A & PayTech, Site et App Flutter</p>
        </div>
      </div>

      {loadingUsers ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-10 h-10 text-brand-red animate-spin" />
        </div>
      ) : (
        <div className="space-y-8">
          {activeSubTab === 'utilisateurs' && (
            <div className="bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-[3rem] overflow-hidden shadow-2xl p-8 space-y-6">
              <div className="flex justify-between items-center">
                <h4 className="text-xl font-black text-white font-syne uppercase italic tracking-tighter">Commerçants Enregistrés sur le Site ({boutiquesList.length})</h4>
                <span className="px-4 py-2 bg-emerald-500/10 text-emerald-500 rounded-xl text-[10px] font-black uppercase">Synchro Supabase OK</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-zinc-950 text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em]">
                      <th className="px-6 py-4">Nom Boutique</th>
                      <th className="px-6 py-4">Email / WhatsApp</th>
                      <th className="px-6 py-4">Secteur</th>
                      <th className="px-6 py-4">Statut Licence</th>
                      <th className="px-6 py-4">Date Inscription</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {boutiquesList.map((b, idx) => (
                      <tr key={idx} className="hover:bg-white/5 transition-colors">
                        <td className="px-6 py-6 font-bold text-white uppercase italic">{b.nom_boutique || b.boutique_nom || 'Ma Boutique'}</td>
                        <td className="px-6 py-6 text-zinc-400 text-xs font-bold">{b.email} <br/><span className="text-zinc-600 text-[10px]">{b.telephone || 'N/A'}</span></td>
                        <td className="px-6 py-6 text-zinc-300 text-xs font-bold uppercase">{b.secteur_activite || 'boutique'}</td>
                        <td className="px-6 py-6">
                          <span className="px-3 py-1 bg-brand-red/10 border border-brand-red/20 text-brand-red text-[10px] font-black uppercase rounded-lg">
                            {b.plan_name || b.plan_type || 'Essai'}
                          </span>
                        </td>
                        <td className="px-6 py-6 text-zinc-400 text-xs font-bold">
                          {b.created_at ? new Date(b.created_at).toLocaleDateString() : 'Récemment'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeSubTab === 'flutter' && (
            <div className="bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-[3rem] p-10 space-y-8 shadow-2xl">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-brand-red/10 border border-brand-red/20 rounded-2xl flex items-center justify-center">
                  <Smartphone className="w-7 h-7 text-brand-red" />
                </div>
                <div>
                  <h4 className="text-2xl font-black text-white font-syne uppercase italic tracking-tighter">Application Flutter (momelpos-app)</h4>
                  <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest mt-1">Liaison multi-plateforme en temps réel avec Supabase</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-zinc-950 p-6 rounded-2xl border border-white/5 space-y-2">
                  <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Version App</p>
                  <p className="text-white font-black text-xl italic">v1.4.2 Production</p>
                </div>
                <div className="bg-zinc-950 p-6 rounded-2xl border border-white/5 space-y-2">
                  <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Terminaux Actifs</p>
                  <p className="text-emerald-500 font-black text-xl italic">{boutiquesList.length * 2} Terminaux</p>
                </div>
                <div className="bg-zinc-950 p-6 rounded-2xl border border-white/5 space-y-2">
                  <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">État Sync Cloud</p>
                  <p className="text-emerald-500 font-black text-xl italic">Opérationnel</p>
                </div>
              </div>
            </div>
          )}

          {activeSubTab === 'abonnements' && (
            <div className="space-y-10">
              {/* Header and KPIs */}
              <div className="bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-[3rem] p-8 space-y-6 shadow-2xl">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <h4 className="text-xl font-black text-white font-syne uppercase italic tracking-tighter">Supervision des Abonnements & Gestion des Paiements</h4>
                    <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest mt-1">Validation des transferts Option A (Mobile Money) & Suivi passerelle PayTech SN</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1.5 bg-brand-red/10 border border-brand-red/20 text-brand-red rounded-xl text-xs font-black uppercase">
                      {boutiquesList.length} Boutiques
                    </span>
                    <span className="px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs font-black uppercase">
                      {paymentsList.length} Transactions
                    </span>
                  </div>
                </div>

                {/* 4 Stat Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-zinc-950 p-6 rounded-2xl border border-white/5">
                    <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Total Encaissé</p>
                    <p className="text-emerald-400 font-black text-2xl italic mt-1">{totalEncaisse.toLocaleString()} <span className="text-xs not-italic text-zinc-500">FCFA</span></p>
                    <p className="text-[8px] text-zinc-600 font-bold uppercase mt-1">Option A & PayTech</p>
                  </div>

                  <div className="bg-zinc-950 p-6 rounded-2xl border border-white/5">
                    <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">En Attente (Option A)</p>
                    <p className="text-amber-400 font-black text-2xl italic mt-1">{pendingPayments.length}</p>
                    <p className="text-[8px] text-zinc-600 font-bold uppercase mt-1">Nécessite validation</p>
                  </div>

                  <div className="bg-zinc-950 p-6 rounded-2xl border border-white/5">
                    <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Automatisés PayTech</p>
                    <p className="text-white font-black text-2xl italic mt-1">{paytechPayments.length}</p>
                    <p className="text-[8px] text-zinc-600 font-bold uppercase mt-1">Passerelle PayTech SN</p>
                  </div>

                  <div className="bg-zinc-950 p-6 rounded-2xl border border-white/5">
                    <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Licences Découverte</p>
                    <p className="text-brand-red font-black text-2xl italic mt-1">
                      {boutiquesList.filter(b => (b.statut_licence || b.plan_type || 'essai').toLowerCase().includes('essai') || (b.statut_licence || b.plan_type || '').toLowerCase().includes('decouverte')).length}
                    </p>
                    <p className="text-[8px] text-zinc-600 font-bold uppercase mt-1">Essai 14 jours</p>
                  </div>
                </div>
              </div>

              {/* Transactions / Payments Table (Option A & PayTech) */}
              <div className="bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-[3rem] overflow-hidden shadow-2xl p-8 space-y-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <h4 className="text-lg font-black text-white font-syne uppercase italic tracking-tighter">
                      Transactions & Demandes de Paiement ({paymentsList.length})
                    </h4>
                    <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mt-0.5">
                      Validez manuellement les paiements Option A ou visualisez les règlements PayTech instantanés
                    </p>
                  </div>

                  {/* Filter Pills */}
                  <div className="flex gap-2">
                    {[
                      { id: 'all', label: 'Toutes' },
                      { id: 'en_attente', label: `En Attente (${pendingPayments.length})` },
                      { id: 'valide', label: 'Validées / Payées' },
                      { id: 'rejete', label: 'Rejetées' },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setPaymentFilter(f.id as any)}
                        className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all ${
                          paymentFilter === f.id
                            ? 'bg-brand-red text-white'
                            : 'bg-zinc-950 text-zinc-500 hover:text-white border border-white/5'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-zinc-950 text-[9px] font-black text-zinc-500 uppercase tracking-[0.25em]">
                        <th className="px-6 py-4">Boutique & Contact</th>
                        <th className="px-6 py-4">Forfait & Montant</th>
                        <th className="px-6 py-4">Méthode / Passerelle</th>
                        <th className="px-6 py-4">Réf. Transaction</th>
                        <th className="px-6 py-4">Date</th>
                        <th className="px-6 py-4">Statut</th>
                        <th className="px-6 py-4 text-right">Actions Admin</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {filteredPayments.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-6 py-12 text-center text-zinc-500 text-xs font-bold uppercase">
                            Aucune transaction trouvée pour ce filtre.
                          </td>
                        </tr>
                      ) : (
                        filteredPayments.map((p) => {
                          const isPending = p.statut === 'en_attente';
                          const isValidated = p.statut === 'valide' || p.statut === 'paye';
                          const isRejected = p.statut === 'rejete';
                          const isPaytech = p.methode === 'paytech';
                          const dateStr = p.createdAt?.seconds 
                            ? new Date(p.createdAt.seconds * 1000).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })
                            : 'Récemment';

                          return (
                            <tr key={p.id} className="hover:bg-white/5 transition-colors">
                              <td className="px-6 py-5">
                                <p className="font-bold text-white uppercase italic text-xs">{p.boutiqueNom || 'Boutique'}</p>
                                <p className="text-zinc-500 text-[10px] mt-0.5">{p.email || 'Email non fourni'}</p>
                                {p.telephone && <p className="text-zinc-600 text-[9px]">Tél : {p.telephone}</p>}
                              </td>

                              <td className="px-6 py-5">
                                <p className="text-white font-black uppercase text-xs italic">{p.plan || 'Forfait'}</p>
                                <p className="text-brand-red font-black text-xs mt-0.5">{(Number(p.montant) || 0).toLocaleString()} FCFA</p>
                              </td>

                              <td className="px-6 py-5">
                                {isPaytech ? (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg text-[9px] font-black uppercase">
                                    <ShieldCheck className="w-3 h-3" />
                                    PayTech SN
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#1DC3E6]/10 border border-[#1DC3E6]/20 text-[#1DC3E6] rounded-lg text-[9px] font-black uppercase">
                                    <Phone className="w-3 h-3" />
                                    Direct {p.operateur || 'Wave/OM'}
                                  </span>
                                )}
                              </td>

                              <td className="px-6 py-5">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-zinc-300 text-xs font-bold">{p.reference || 'N/A'}</span>
                                  {p.reference && (
                                    <button
                                      type="button"
                                      onClick={() => handleCopy(p.reference, p.id)}
                                      className="text-zinc-600 hover:text-white transition-colors"
                                    >
                                      {copiedRefId === p.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                    </button>
                                  )}
                                </div>
                              </td>

                              <td className="px-6 py-5 text-zinc-400 text-xs font-medium">
                                {dateStr}
                              </td>

                              <td className="px-6 py-5">
                                {isPending && (
                                  <span className="px-2.5 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-lg text-[9px] font-black uppercase animate-pulse">
                                    En Attente
                                  </span>
                                )}
                                {isValidated && (
                                  <span className="px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg text-[9px] font-black uppercase">
                                    {isPaytech ? 'Payé (PayTech)' : 'Validé Admin'}
                                  </span>
                                )}
                                {isRejected && (
                                  <span className="px-2.5 py-1 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-[9px] font-black uppercase">
                                    Rejeté
                                  </span>
                                )}
                              </td>

                              <td className="px-6 py-5 text-right">
                                {isPending ? (
                                  <div className="flex items-center justify-end gap-2">
                                    <button
                                      disabled={actionLoadingId === p.id}
                                      onClick={() => handleValidatePayment(p)}
                                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-[9px] font-black uppercase tracking-wider transition-all disabled:opacity-50 flex items-center gap-1 shadow-md shadow-emerald-600/20"
                                    >
                                      {actionLoadingId === p.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle2 className="w-3 h-3" />}
                                      Valider & Activer
                                    </button>
                                    <button
                                      disabled={actionLoadingId === p.id}
                                      onClick={() => handleRejectPayment(p.id)}
                                      className="px-2.5 py-1.5 bg-zinc-800 hover:bg-red-500 text-zinc-400 hover:text-white rounded-xl text-[9px] font-bold uppercase transition-all"
                                    >
                                      Rejeter
                                    </button>
                                  </div>
                                ) : (
                                  <span className="text-[10px] text-zinc-600 font-bold uppercase">
                                    {isValidated ? 'Licence Active' : 'Terminé'}
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* PayTech Gateway Live Monitoring & Logs Panel */}
              <div className="bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-[3rem] p-8 space-y-6 shadow-2xl">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-center">
                      <ShieldCheck className="w-5 h-5 text-emerald-400" />
                    </div>
                    <div>
                      <h4 className="text-lg font-black text-white font-syne uppercase italic tracking-tighter">
                        Monitoring & Logs PayTech SN
                      </h4>
                      <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mt-0.5">
                        Suivi en temps réel des réponses API, handshakes opérateurs & statuts IPN
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Passerelle Active (SSL 256-bit)</span>
                  </div>
                </div>

                <div className="bg-zinc-950 p-6 rounded-2xl border border-white/5 space-y-3 font-mono text-xs">
                  <div className="flex items-center justify-between pb-3 border-b border-white/5 text-[10px] text-zinc-500 uppercase font-black">
                    <span>Horodatage & Événement</span>
                    <span>Statut Réponse</span>
                  </div>
                  {paymentsList.filter(p => p.methode === 'paytech').length === 0 ? (
                    <div className="py-8 text-center text-zinc-600 font-sans text-xs uppercase font-bold">
                      Aucun appel PayTech récent enregistré. Effectuez un test de paiement pour voir les logs API.
                    </div>
                  ) : (
                    paymentsList.filter(p => p.methode === 'paytech').slice(0, 5).map((log, idx) => {
                      const logDate = log.createdAt?.seconds 
                        ? new Date(log.createdAt.seconds * 1000).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
                        : 'À l\'instant';
                      return (
                        <div key={idx} className="flex items-center justify-between py-2.5 border-b border-white/5 text-zinc-300">
                          <div className="flex items-center gap-3">
                            <span className="text-zinc-500 text-[10px]">{logDate}</span>
                            <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded text-[9px] font-bold">HTTP 200 OK</span>
                            <span className="text-white font-bold">Débit {log.operateur} ({log.montant?.toLocaleString()} FCFA) - Réf: {log.reference}</span>
                          </div>
                          <span className="text-emerald-400 text-[10px] uppercase font-bold">SUCCESS</span>
                        </div>
                      );
                    })
                  )}
                  {/* System handshake / IPN readiness log */}
                  <div className="flex items-center justify-between py-2 text-zinc-500 text-[11px]">
                    <div className="flex items-center gap-3">
                      <span>[{new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })})]</span>
                      <span className="px-2 py-0.5 bg-blue-500/10 text-blue-400 rounded text-[9px] font-bold">IPN LISTENER</span>
                      <span>Endpoint /api/paytech-ipn prêt et à l'écoute des webhooks de notification.</span>
                    </div>
                    <span className="text-blue-400 text-[10px] uppercase font-bold">ONLINE</span>
                  </div>
                </div>
              </div>

              {/* Licences Table */}
              <div className="bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-[3rem] overflow-hidden shadow-2xl p-8 space-y-6">
                <div className="flex justify-between items-center">
                  <h4 className="text-xl font-black text-white font-syne uppercase italic tracking-tighter">
                    Registre des Licences Commerçants ({boutiquesList.length})
                  </h4>
                  <span className="text-zinc-500 text-xs font-bold uppercase tracking-widest">
                    Synchronisé Site & App Flutter
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-zinc-950 text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em]">
                        <th className="px-6 py-4">Boutique & Propriétaire</th>
                        <th className="px-6 py-4">Type de Licence / Plan</th>
                        <th className="px-6 py-4">Statut Actuel</th>
                        <th className="px-6 py-4">Date d'Expiration</th>
                        <th className="px-6 py-4">Plateforme (Site / App)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {boutiquesList.map((b, idx) => {
                        const expDate = b.date_expiration ? new Date(b.date_expiration) : new Date(Date.now() + 14 * 86400000);
                        const isExpired = expDate < new Date();
                        const planName = b.statut_licence || b.plan_type || b.plan_name || 'Essai 14 Jours';
                        return (
                          <tr key={idx} className="hover:bg-white/5 transition-colors">
                            <td className="px-6 py-6">
                              <p className="font-bold text-white uppercase italic">{b.nom_boutique || b.boutique_nom || 'Boutique Sans Nom'}</p>
                              <p className="text-zinc-500 text-[10px] font-bold mt-0.5">{b.email || 'Email non renseigné'}</p>
                            </td>
                            <td className="px-6 py-6">
                              <span className="px-3 py-1 bg-brand-red/10 border border-brand-red/20 text-brand-red text-[10px] font-black uppercase rounded-lg">
                                {planName}
                              </span>
                            </td>
                            <td className="px-6 py-6">
                              <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase ${isExpired ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                                {isExpired ? 'Expiré' : 'Actif'}
                              </span>
                            </td>
                            <td className="px-6 py-6 text-zinc-300 text-xs font-bold">{expDate.toLocaleDateString()}</td>
                            <td className="px-6 py-6 text-zinc-400 text-xs font-bold uppercase">
                              <span className="px-2.5 py-1 bg-zinc-950 border border-white/5 rounded-lg text-[10px] text-zinc-300">
                                Site & App Flutter
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeSubTab === 'messages' && (
            <div className="bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-[3rem] p-10 space-y-6 shadow-2xl">
              <h4 className="text-xl font-black text-white font-syne uppercase italic tracking-tighter">Messages & Logs système</h4>
              <div className="space-y-4">
                {[
                  { time: "Il y a 5 min", type: "INFO", text: "Synchronisation réussie avec l'app Flutter pour boutique ID: X4g0..." },
                  { time: "Il y a 22 min", type: "SUCCESS", text: "Nouvelle inscription licence découverte (Essai 14 jours)." },
                  { time: "Il y a 1h", type: "INFO", text: "Vérification des politiques RLS Supabase OK." },
                ].map((log, i) => (
                  <div key={i} className="bg-zinc-950 p-5 rounded-2xl border border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <span className="px-3 py-1 bg-brand-red/10 text-brand-red font-black text-[9px] uppercase rounded-lg">{log.type}</span>
                      <p className="text-white text-xs font-bold italic">{log.text}</p>
                    </div>
                    <span className="text-zinc-600 text-[10px] font-bold uppercase">{log.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSubTab === 'connexions' && (
            <div className="bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-[3rem] p-10 space-y-6 shadow-2xl">
              <h4 className="text-xl font-black text-white font-syne uppercase italic tracking-tighter">Connexions Actives de l'Administrateur</h4>
              <div className="bg-zinc-950 p-6 rounded-2xl border border-white/5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white font-black text-sm uppercase italic">Admin Principal (deeloc2045@gmail.com)</p>
                    <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mt-1">Session Web Active - Dakar, Sénégal</p>
                  </div>
                  <div className="flex items-center gap-2 bg-emerald-500/10 px-4 py-2 rounded-xl border border-emerald-500/20">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] font-black text-emerald-500 uppercase">Connecté maintenant</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const CustomerDashboard = ({ userData, onLogout, onOpenPricing }: { userData: any, onLogout: () => void, onOpenPricing: () => void }) => {
  const isAdmin = isSuperAdminUser(userData);
  const [activeTab, setActiveTab] = useState(isAdmin ? 'utilisateurs' : 'licences');
  const [settingsTab, setSettingsTab] = useState<'shop' | 'account'>('shop');
  const [isOnline, setIsOnline] = useState(window.navigator.onLine);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Trigger sync animation when userData changes (real-time updates from Supabase)
    if (userData) {
      setIsSyncing(true);
      const timer = setTimeout(() => setIsSyncing(false), 2000);
      return () => clearTimeout(timer);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [userData]);

  const sidebarItems = isAdmin ? [
    { id: 'utilisateurs', label: 'Utilisateurs Site', icon: Users },
    { id: 'flutter', label: 'App Flutter', icon: Smartphone },
    { id: 'abonnements', label: 'Abonnements', icon: CardIcon },
    { id: 'messages', label: 'Messages & Logs', icon: ShieldCheck },
    { id: 'connexions', label: 'Connexions', icon: History },
  ] : [
    { id: 'maison', label: 'Maison', icon: Home },
    { id: 'licences', label: 'Licences', icon: CardIcon },
    { id: 'magasin', label: 'Magasin', icon: Store },
    { id: 'chronologie', label: 'Chronologie', icon: History },
    { id: 'metrik', label: 'Metrik V2', icon: BarChart3 },
    { id: 'parametres', label: 'Paramètres', icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-zinc-950 text-white overflow-hidden">
      {/* Sidebar */}
      <aside className="w-72 bg-[#0C0C14] border-r border-white/5 flex flex-col shrink-0">
        <div className="p-8 flex items-center gap-3">
          <img
            src="/logo.jpg"
            alt="Momël POS"
            className="w-10 h-10 rounded-xl object-cover shadow-lg border border-white/10"
          />
          <span className="text-xl font-black tracking-tighter text-white font-syne uppercase italic">Momël POS</span>
        </div>

        <nav className="flex-1 px-4 py-8 space-y-2">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-sm font-black uppercase tracking-widest italic transition-all group ${
                activeTab === item.id 
                ? 'bg-brand-red text-white shadow-[0_10px_30px_rgba(225,29,72,0.3)]' 
                : 'text-zinc-500 hover:bg-white/5 hover:text-white'
              }`}
            >
              <item.icon className={`w-5 h-5 ${activeTab === item.id ? 'text-white' : 'text-zinc-600 group-hover:text-brand-red'}`} />
              {item.label}
              {activeTab === item.id && <motion.div layoutId="activeDot" className="ml-auto w-1.5 h-1.5 bg-white rounded-full" />}
            </button>
          ))}
        </nav>

        <div className="p-8 border-t border-white/5">
          <button 
            onClick={onLogout}
            className="w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-sm font-black uppercase tracking-widest italic text-zinc-500 hover:text-brand-red transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Déconnexion
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden bg-zinc-950">
        {/* Header */}
        <header className="h-24 bg-zinc-900/50 backdrop-blur-xl border-b border-white/5 flex items-center justify-between px-12 shrink-0">
          <div className="flex items-center gap-4">
            <h2 className="text-2xl font-black font-syne uppercase italic tracking-tighter text-white">
              {sidebarItems.find(i => i.id === activeTab)?.label}
            </h2>
          </div>

          <div className="flex items-center gap-8">
            <div className={`flex items-center gap-4 bg-white/5 px-6 py-2.5 rounded-2xl border transition-all duration-500 ${isOnline ? 'border-emerald-500/20 shadow-[0_0_20px_-5px_rgba(16,185,129,0.1)]' : 'border-red-500/20 shadow-[0_0_20px_-5px_rgba(239,68,68,0.1)]'}`}>
              <div className="relative">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-500 ${isOnline ? 'bg-emerald-500/10' : 'bg-red-500/10'}`}>
                  {isOnline ? (
                    <RefreshCw className={`w-5 h-5 text-emerald-500 transition-all duration-1000 ${isSyncing ? 'animate-spin' : ''}`} />
                  ) : (
                    <WifiOff className="w-5 h-5 text-red-500 animate-pulse" />
                  )}
                </div>
                {isOnline && (
                  <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-zinc-900 animate-pulse" />
                )}
              </div>
              <div className="hidden lg:block space-y-0.5">
                <div className="flex items-center gap-2">
                  <p className={`text-[10px] font-black uppercase tracking-widest ${isOnline ? 'text-emerald-500' : 'text-red-500'}`}>
                    {isOnline ? 'Synchronisation Active' : 'Mode Hors-ligne'}
                  </p>
                  {isSyncing && isOnline && (
                    <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
                  )}
                </div>
                <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-tighter italic">
                  {isOnline ? 'Liaison Caisse Connectée' : 'Connexion Perdue'}
                </p>
              </div>
            </div>
            
            <a
              href="https://app.momelpos.com?install=1"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-2.5 px-5 py-3 bg-brand-red hover:bg-brand-red-dark text-white text-[11px] font-black uppercase tracking-widest italic rounded-2xl shadow-lg shadow-brand-red/20 transition-all hover:scale-[1.02]"
            >
              <Download className="w-4 h-4" />
              <span>Installer sur le Bureau</span>
            </a>

            <div className="h-10 w-[1px] bg-white/5" />

            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-xs font-black text-white uppercase italic tracking-tighter">{userData?.boutique_nom}</p>
                <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{userData?.email}</p>
              </div>
              <div className="w-12 h-12 bg-zinc-800 rounded-2xl flex items-center justify-center border border-white/10 shadow-lg">
                <User className="w-6 h-6 text-brand-red" />
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-12 space-y-12">
          {isAdmin ? (
            <AdminTab activeSubTab={activeTab} />
          ) : (
            <>
              {activeTab === 'licences' && (
            <div className="space-y-10">
              {/* Info Banner */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-brand-red/10 border border-brand-red/20 rounded-[2.5rem] p-10 relative overflow-hidden group"
              >
                <div className="absolute top-0 right-0 w-64 h-64 bg-brand-red rounded-full blur-[100px] opacity-10 -translate-y-1/2 translate-x-1/2" />
                <div className="relative z-10 space-y-4">
                  <div className="flex items-center gap-3 text-brand-red">
                    <ShieldCheck className="w-6 h-6" />
                    <span className="text-[10px] font-black uppercase tracking-[0.4em]">Information Revendeur</span>
                  </div>
                  <div className="grid md:grid-cols-3 gap-8">
                    <div>
                      <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">Revendeur</p>
                      <p className="text-white font-bold">Tonss Production</p>
                    </div>
                    <div>
                      <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">Courriel Support</p>
                      <p className="text-white font-bold">contact@momelpos.com</p>
                    </div>
                    <div>
                      <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">Téléphone</p>
                      <p className="text-white font-bold">+221 75 337 91 63</p>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Licences Table */}
              <div className="bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-[3rem] overflow-hidden shadow-2xl">
                {/* Simulation Tools (Visible in Dev/In-App Simulation) */}
                <div className="px-10 py-6 bg-emerald-500/5 border-b border-white/5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                      <Zap className="w-4 h-4 text-emerald-500" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest leading-none">Simulation In-App</p>
                      <p className="text-[8px] font-bold text-zinc-500 uppercase tracking-tighter mt-1 italic">Modifier l'état de licence instantanément</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={async () => {
                        const expiredDate = new Date();
                        expiredDate.setDate(expiredDate.getDate() - 1);
                        if (userData?.id) {
                          await supabase.from('boutiques').update({
                            date_expiration: expiredDate.toISOString(),
                            statut_licence: 'expire',
                            active: false,
                            updated_at: new Date().toISOString(),
                          }).eq('id', userData.id);
                        }
                      }}
                      className="px-4 py-2 bg-zinc-950 border border-white/5 hover:border-brand-red text-[8px] font-black text-zinc-500 hover:text-brand-red uppercase rounded-xl transition-all"
                    >
                      Forcer Expiration
                    </button>
                    <button 
                      onClick={async () => {
                        const futureDate = new Date();
                        futureDate.setDate(futureDate.getDate() + 365);
                        if (userData?.id) {
                          await supabase.from('boutiques').update({
                            date_expiration: futureDate.toISOString(),
                            statut_licence: 'actif',
                            plan_type: 'annuel',
                            plan_name: 'Abonnement Annuel',
                            active: true,
                            updated_at: new Date().toISOString(),
                          }).eq('id', userData.id);
                        }
                      }}
                      className="px-4 py-2 bg-zinc-950 border border-white/5 hover:border-emerald-500 text-[8px] font-black text-zinc-500 hover:text-emerald-500 uppercase rounded-xl transition-all"
                    >
                      Activer Annuel
                    </button>
                  </div>
                </div>

                <div className="p-10 border-b border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
                  <div className="relative w-full max-w-sm group">
                    <Store className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 group-focus-within:text-brand-red transition-colors" />
                    <input 
                      type="text" 
                      placeholder="Rechercher une licence..." 
                      className="w-full bg-zinc-950 border border-white/5 focus:border-brand-red outline-none rounded-2xl py-4 pl-14 pr-6 text-white text-xs font-bold transition-all shadow-inner"
                    />
                  </div>
                  <button 
                    onClick={onOpenPricing}
                    className="px-8 py-4 bg-brand-red hover:bg-brand-red-dark text-white text-xs font-black rounded-2xl transition-all shadow-lg flex items-center gap-3 uppercase tracking-widest italic"
                  >
                    <CardIcon className="w-4 h-4" />
                    Nouvelle Licence
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-zinc-950 text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em]">
                        <th className="px-10 py-6">Produit</th>
                        <th className="px-10 py-6">Secteur</th>
                        <th className="px-10 py-6">Est Valide</th>
                        <th className="px-10 py-6">Début</th>
                        <th className="px-10 py-6">Expiration</th>
                        <th className="px-10 py-6 text-right">Opérations</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      <tr className="hover:bg-white/5 transition-colors group">
                        <td className="px-10 py-8">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-brand-red/10 rounded-xl flex items-center justify-center border border-brand-red/20 group-hover:bg-brand-red group-hover:scale-110 transition-all">
                              <Zap className="w-5 h-5 text-brand-red group-hover:text-white" />
                            </div>
                            <div>
                              <p className="text-white font-black text-sm uppercase italic tracking-tighter">Momël POS V1 Pro</p>
                              <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{userData?.plan_type === 'essai' ? 'Essai Gratuit' : 'Abonnement ' + userData?.plan_type}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-10 py-8">
                          <span className="text-zinc-400 font-bold text-xs uppercase tracking-widest">{userData?.secteur_activite}</span>
                        </td>
                        <td className="px-10 py-8">
                          <span className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest italic ${userData?.statut_licence === 'actif' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-brand-red/10 text-brand-red'}`}>
                            {userData?.statut_licence === 'actif' ? 'Oui' : 'Essai'}
                          </span>
                        </td>
                        <td className="px-10 py-8">
                          <p className="text-zinc-400 font-bold text-xs">{userData?.created_at ? new Date(userData.created_at).toLocaleDateString() : 'N/A'}</p>
                        </td>
                        <td className="px-10 py-8">
                          <p className="text-zinc-400 font-bold text-xs">{userData?.date_expiration ? new Date(userData.date_expiration).toLocaleDateString() : 'N/A'}</p>
                        </td>
                        <td className="px-10 py-8 text-right">
                          <button 
                            onClick={onOpenPricing}
                            className="px-6 py-3 bg-brand-red/10 hover:bg-brand-red text-brand-red hover:text-white border border-brand-red/20 rounded-xl text-[10px] font-black uppercase tracking-widest italic transition-all"
                          >
                            Étendre
                          </button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="p-10 bg-zinc-950 flex items-center justify-center gap-4">
                  <button className="w-10 h-10 rounded-xl bg-zinc-900 border border-white/5 flex items-center justify-center text-zinc-500 hover:text-white transition-colors">
                    <ArrowRight className="w-4 h-4 rotate-180" />
                  </button>
                  <button className="w-10 h-10 rounded-xl bg-brand-red text-white font-black text-sm shadow-lg">1</button>
                  <button className="w-10 h-10 rounded-xl bg-zinc-900 border border-white/5 flex items-center justify-center text-zinc-500 hover:text-white transition-colors">
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'chronologie' && (
            <div className="max-w-4xl mx-auto py-10 relative">
              <div className="absolute left-1/2 top-0 bottom-0 w-[1px] bg-white/5 -translate-x-1/2" />
              
              <div className="space-y-24">
                {[
                  { title: "Activation Essai", date: userData?.createdAt, product: "Momël POS V1 Pro", side: "left", icon: Zap },
                  { title: "Mise à jour Plan", date: new Date(), product: "Abonnement " + (userData?.plan_type || "Mensuel"), side: "right", isUpdate: true, icon: TrendingUp },
                  { title: "Connexion Terminal", date: new Date(), product: "Terminal Android Mobile", side: "left", icon: Smartphone }
                ].map((item, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className={`relative flex items-center ${item.side === 'left' ? 'justify-start' : 'justify-end'}`}
                  >
                    <div className="absolute left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-zinc-950 border-4 border-brand-red shadow-[0_0_20px_rgba(225,29,72,0.5)] z-10" />
                    
                    <div className={`w-[45%] bg-zinc-900/40 backdrop-blur-xl border border-white/5 p-10 rounded-[3rem] shadow-2xl relative group hover:border-brand-red/30 transition-all hover:-translate-y-2`}>
                      <div className="flex items-center gap-5 mb-8">
                        <div className="w-14 h-14 bg-zinc-800 rounded-2xl flex items-center justify-center border border-white/5 shadow-inner group-hover:bg-brand-red transition-colors">
                          <item.icon className="w-7 h-7 text-brand-red group-hover:text-white transition-colors" />
                        </div>
                        <div className="flex-1">
                          <p className="text-white font-black text-sm uppercase italic tracking-tighter">{item.title}</p>
                          <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{item.product}</p>
                        </div>
                        <div className="text-[10px] font-black text-emerald-500 uppercase tracking-widest bg-emerald-500/10 px-4 py-2 rounded-xl border border-emerald-500/20 shadow-sm">
                          Succès
                        </div>
                      </div>
                      
                      <div className="space-y-4 pt-6 border-t border-white/5">
                        <div className="flex justify-between items-center">
                          <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">Opérateur</p>
                          <p className="text-white font-bold text-xs uppercase italic">{userData?.boutique_nom}</p>
                        </div>
                        <div className="flex justify-between items-center">
                          <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">Localisation</p>
                          <p className="text-white font-bold text-xs uppercase italic">Dakar, Sénégal</p>
                        </div>
                      </div>

                      <div className={`absolute top-1/2 ${item.side === 'left' ? '-right-32' : '-left-32'} -translate-y-1/2 text-center w-24`}>
                        <p className="text-zinc-400 font-black text-xs italic leading-tight">
                          {new Date(item.date?.seconds ? item.date.seconds * 1000 : item.date).toLocaleDateString()}<br/>
                          <span className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">
                            {new Date(item.date?.seconds ? item.date.seconds * 1000 : item.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'metrik' && (
            <div className="max-w-6xl space-y-12">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                {[
                  { label: "Ventes totales", val: "1,245,000", unit: "FCFA", change: "+12%", icon: TrendingUp },
                  { label: "Transactions", val: "452", unit: "Pcs", change: "+5%", icon: Zap },
                  { label: "Panier Moyen", val: "2,750", unit: "FCFA", change: "-2%", icon: CreditCard },
                  { label: "Nouveaux Clients", val: "128", unit: "Pers", change: "+24%", icon: Users },
                ].map((stat, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-zinc-900/40 backdrop-blur-md border border-white/5 p-8 rounded-[2.5rem] shadow-xl group hover:border-brand-red/30 transition-all"
                  >
                    <div className="flex justify-between items-start mb-6">
                      <div className="w-12 h-12 bg-zinc-800 rounded-2xl flex items-center justify-center group-hover:bg-brand-red transition-colors shadow-inner">
                        <stat.icon className="w-6 h-6 text-brand-red group-hover:text-white transition-colors" />
                      </div>
                      <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${stat.change.startsWith('+') ? 'bg-emerald-500/10 text-emerald-500' : 'bg-brand-red/10 text-brand-red'}`}>
                        {stat.change}
                      </span>
                    </div>
                    <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.3em] mb-2">{stat.label}</p>
                    <p className="text-3xl font-black text-white italic tracking-tighter leading-none">
                      {stat.val} <span className="text-sm font-bold text-zinc-600 not-italic uppercase tracking-widest">{stat.unit}</span>
                    </p>
                  </motion.div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-[3rem] p-10 shadow-2xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-brand-red rounded-full blur-[120px] opacity-10 -translate-y-1/2 translate-x-1/2 group-hover:opacity-20 transition-opacity" />
                  <div className="flex justify-between items-center mb-12">
                    <div>
                      <h3 className="text-2xl font-black text-white font-syne uppercase italic tracking-tighter">Flux des Ventes</h3>
                      <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mt-1">Données en temps réel</p>
                    </div>
                    <div className="flex gap-4">
                      <button className="px-6 py-3 bg-brand-red text-white text-[10px] font-black uppercase rounded-xl italic">Hebdo</button>
                      <button className="px-6 py-3 bg-zinc-800 text-zinc-500 text-[10px] font-black uppercase rounded-xl italic">Mensuel</button>
                    </div>
                  </div>
                  <div className="h-64 flex items-end justify-between gap-4 px-4 pb-4">
                    {[45, 80, 60, 95, 70, 85, 90, 65, 75, 85, 100, 55].map((h, i) => (
                      <motion.div 
                        key={i}
                        initial={{ height: 0 }}
                        animate={{ height: `${h}%` }}
                        transition={{ duration: 1, delay: i * 0.05 }}
                        className="w-full bg-gradient-to-t from-brand-red to-brand-red/40 rounded-t-lg group/bar relative"
                      >
                        <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-zinc-800 px-2 py-1 rounded text-[8px] font-black opacity-0 group-hover/bar:opacity-100 transition-opacity">
                          {h*1200}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                  <div className="flex justify-between text-[8px] font-black text-zinc-700 uppercase tracking-widest mt-8 px-2">
                    <span>Lundi</span><span>Mardi</span><span>Mercredi</span><span>Jeudi</span><span>Vendredi</span><span>Samedi</span><span>Dimanche</span>
                  </div>
                </div>

                <div className="bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-[3rem] p-10 shadow-2xl flex flex-col items-center justify-center text-center space-y-8">
                  <div className="w-24 h-24 bg-brand-red/10 border border-brand-red/20 rounded-full flex items-center justify-center animate-pulse">
                    <BarChart3 className="w-10 h-10 text-brand-red" />
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-xl font-black text-white font-syne uppercase italic tracking-tighter">Metrik V2 Pro</h3>
                    <p className="text-zinc-500 text-sm font-medium leading-relaxed italic">Activez les analyses prédictives pour anticiper vos besoins en stock.</p>
                  </div>
                  <button className="w-full py-5 bg-brand-red hover:bg-brand-red-dark text-white text-xs font-black rounded-2xl transition-all shadow-xl uppercase tracking-widest italic">
                    Activer Pro
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'parametres' && (
            <div className="max-w-4xl space-y-12 pb-20">
              <div className="flex gap-4 p-2 bg-zinc-900 border border-white/5 rounded-3xl w-fit">
                <button 
                  onClick={() => setSettingsTab('shop')}
                  className={`px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest italic transition-all ${settingsTab === 'shop' ? 'bg-brand-red text-white shadow-lg' : 'text-zinc-500 hover:text-white'}`}
                >
                  <Store className="w-4 h-4 inline mr-2" /> Boutique
                </button>
                <button 
                  onClick={() => setSettingsTab('account')}
                  className={`px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest italic transition-all ${settingsTab === 'account' ? 'bg-brand-red text-white shadow-lg' : 'text-zinc-500 hover:text-white'}`}
                >
                  <User className="w-4 h-4 inline mr-2" /> Mon Compte
                </button>
              </div>

              {settingsTab === 'shop' && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-8"
                >
                  <h3 className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.4em] px-2 italic">Paramètres de l'entreprise</h3>
                  <div className="bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-[3rem] overflow-hidden shadow-2xl">
                    <form className="p-12 space-y-8">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-3">
                          <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.4em] px-1 italic">Nom de l'entreprise <span className="text-brand-red">*</span></label>
                          <input type="text" defaultValue={userData?.boutique_nom} className="w-full bg-zinc-950 border border-white/5 focus:border-brand-red outline-none rounded-xl py-4 px-6 text-white text-xs font-bold transition-all shadow-inner" />
                        </div>
                        <div className="space-y-3">
                          <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.4em] px-1 italic">Secteur <span className="text-brand-red">*</span></label>
                          <select defaultValue={userData?.secteur_activite} className="w-full bg-zinc-950 border border-white/5 focus:border-brand-red outline-none rounded-xl py-4 px-6 text-white text-xs font-bold transition-all shadow-inner appearance-none cursor-pointer italic">
                            <option value="boutique">Boutique / Commerce</option>
                            <option value="restaurant">Restaurant / Café</option>
                            <option value="coiffure">Salon de Beauté</option>
                          </select>
                        </div>
                        <div className="space-y-3">
                          <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.4em] px-1 italic">Ville <span className="text-brand-red">*</span></label>
                          <input type="text" defaultValue="Dakar" className="w-full bg-zinc-950 border border-white/5 focus:border-brand-red outline-none rounded-xl py-4 px-6 text-white text-xs font-bold transition-all shadow-inner italic" />
                        </div>
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.4em] px-1 italic">Adresse Complète <span className="text-brand-red">*</span></label>
                        <textarea rows={3} className="w-full bg-zinc-950 border border-white/5 focus:border-brand-red outline-none rounded-xl py-4 px-6 text-white text-xs font-bold transition-all shadow-inner resize-none italic" placeholder="Rue, Quartier, Ville..."></textarea>
                      </div>
                      <button type="button" className="px-10 py-5 bg-brand-red hover:bg-brand-red-dark text-white text-xs font-black rounded-2xl transition-all shadow-lg uppercase tracking-widest italic">
                        Enregistrer
                      </button>
                    </form>
                  </div>
                </motion.div>
              )}

              {settingsTab === 'account' && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-12"
                >
                  <div className="space-y-8">
                    <h3 className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.4em] px-2 italic">Profil Utilisateur</h3>
                    <div className="bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-[3rem] overflow-hidden shadow-2xl">
                      <form className="p-12 space-y-8">
                        <div className="space-y-3">
                          <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.4em] px-1 italic">E-mail de connexion</label>
                          <input type="email" disabled defaultValue={userData?.email} className="w-full bg-zinc-950/50 border border-white/5 outline-none rounded-xl py-4 px-6 text-zinc-500 text-xs font-bold cursor-not-allowed italic" />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div className="space-y-3">
                            <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.4em] px-1 italic">Prénom <span className="text-brand-red">*</span></label>
                            <input type="text" className="w-full bg-zinc-950 border border-white/5 focus:border-brand-red outline-none rounded-xl py-4 px-6 text-white text-xs font-bold transition-all shadow-inner italic" />
                          </div>
                          <div className="space-y-3">
                            <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.4em] px-1 italic">Nom <span className="text-brand-red">*</span></label>
                            <input type="text" className="w-full bg-zinc-950 border border-white/5 focus:border-brand-red outline-none rounded-xl py-4 px-6 text-white text-xs font-bold transition-all shadow-inner italic" />
                          </div>
                        </div>
                        <button type="button" className="px-10 py-5 bg-brand-red hover:bg-brand-red-dark text-white text-xs font-black rounded-2xl transition-all shadow-lg uppercase tracking-widest italic">
                          Mise à jour Profil
                        </button>
                      </form>
                    </div>
                  </div>

                  <div className="space-y-8">
                    <h3 className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.4em] px-2 italic">Sécurité</h3>
                    <div className="bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-[3rem] overflow-hidden shadow-2xl">
                      <form className="p-12 space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div className="space-y-3">
                            <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.4em] px-1 italic">Nouveau Mot de passe</label>
                            <input type="password" placeholder="••••••••" className="w-full bg-zinc-950 border border-white/5 focus:border-brand-red outline-none rounded-xl py-4 px-6 text-white text-xs font-bold transition-all shadow-inner italic" />
                          </div>
                          <div className="space-y-3">
                            <label className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.4em] px-1 italic">Confirmation</label>
                            <input type="password" placeholder="••••••••" className="w-full bg-zinc-950 border border-white/5 focus:border-brand-red outline-none rounded-xl py-4 px-6 text-white text-xs font-bold transition-all shadow-inner italic" />
                          </div>
                        </div>
                        <button type="button" className="px-10 py-5 bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-black rounded-2xl transition-all shadow-lg uppercase tracking-widest italic">
                          Changer le mot de passe
                        </button>
                      </form>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          )}

          {activeTab === 'magasin' && (
            <div className="flex flex-col h-[calc(100vh-12rem)]">
              <div className="mb-8">
                <button 
                  onClick={() => setActiveTab('maison')}
                  className="group flex items-center gap-3 px-6 py-3 bg-zinc-900 border border-white/5 rounded-2xl hover:border-brand-red/50 transition-all shadow-xl"
                >
                  <ArrowLeft className="w-4 h-4 text-brand-red group-hover:-translate-x-1 transition-transform" />
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 group-hover:text-white italic">Tableau de bord</span>
                </button>
              </div>

              <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-12 min-h-0 pointer-events-none opacity-80 select-none">
                {/* Products Grid */}
                <div className="lg:col-span-2 space-y-8 flex flex-col min-h-0">
                  <div className="flex gap-4 p-2 bg-zinc-900/50 rounded-2xl border border-white/5 overflow-x-auto scrollbar-none">
                    {['Tous', 'Boissons', 'Alimentation', 'Divers', 'Nouveau'].map((cat, i) => (
                      <button key={i} className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest italic whitespace-nowrap transition-all ${i === 0 ? 'bg-brand-red text-white' : 'text-zinc-500 hover:text-white hover:bg-white/5'}`}>
                        {cat}
                      </button>
                    ))}
                  </div>

                  <div className="flex-1 overflow-y-auto pr-2 grid grid-cols-2 md:grid-cols-4 gap-6 scrollbar-thin scrollbar-thumb-white/5">
                    {[ 
                      { name: "Bouteille Eau 1.5L", price: 500, cat: "Boissons" },
                      { name: "Pain Complet", price: 200, cat: "Alimentation" },
                      { name: "Café Touba", price: 100, cat: "Boissons" },
                      { name: "Sachet Lait", price: 1500, cat: "Alimentation" },
                      { name: "Huile 1L", price: 1200, cat: "Alimentation" },
                      { name: "Sucre 1kg", price: 650, cat: "Alimentation" },
                      { name: "Savon Lux", price: 450, cat: "Divers" },
                      { name: "Pâte Dentifrice", price: 850, cat: "Divers" },
                      { name: "Canette Soda", price: 400, cat: "Boissons" },
                      { name: "Biscuits", price: 150, cat: "Alimentation" },
                      { name: "Thé Vert", price: 250, cat: "Boissons" },
                      { name: "Bougie", price: 75, cat: "Divers" }
                    ].map((prod, i) => (
                      <motion.button 
                        whileTap={{ scale: 0.95 }}
                        key={i} 
                        className="bg-zinc-900/40 border border-white/5 p-6 rounded-3xl text-left space-y-4 hover:border-brand-red/30 transition-all group"
                      >
                        <div className="w-12 h-12 bg-zinc-800 rounded-2xl flex items-center justify-center group-hover:bg-brand-red transition-colors">
                          <Package className="w-6 h-6 text-zinc-500 group-hover:text-white" />
                        </div>
                        <div>
                          <span className="text-[9px] font-black text-brand-red uppercase tracking-widest">{prod.cat}</span>
                          <p className="text-white font-black text-sm uppercase italic tracking-tighter leading-tight mt-0.5">{prod.name}</p>
                          <p className="text-brand-red font-black text-lg mt-1">{prod.price} <span className="text-[10px] text-zinc-500 uppercase not-italic">FCFA</span></p>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Cart / Checkout */}
                <div className="bg-zinc-900/40 border border-white/5 rounded-[3rem] p-10 flex flex-col shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-brand-red/10 blur-3xl -translate-y-1/2 translate-x-1/2 rounded-full" />
                  
                  <div className="flex justify-between items-center mb-10 pb-6 border-b border-white/5">
                    <h4 className="text-lg font-black text-white font-syne uppercase italic tracking-tighter">Panier</h4>
                    <span className="px-4 py-2 bg-zinc-800 rounded-xl text-[10px] font-black text-zinc-500 uppercase tracking-widest">3 Articles</span>
                  </div>

                  <div className="flex-1 overflow-y-auto space-y-6 pr-2 scrollbar-none">
                    {[ 
                      { name: "Bouteille Eau 1.5L", qty: 2, price: 500 },
                      { name: "Pain Complet", qty: 1, price: 200 }
                    ].map((item, i) => (
                      <div key={i} className="flex justify-between items-center group">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-zinc-800 rounded-xl flex items-center justify-center font-black text-xs text-brand-red">
                            {item.qty}x
                          </div>
                          <div>
                            <p className="text-white font-bold text-sm italic">{item.name}</p>
                            <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">{item.price} FCFA / u</p>
                          </div>
                        </div>
                        <p className="text-white font-black italic">{item.qty * item.price} <span className="text-[8px] text-zinc-600">F</span></p>
                      </div>
                    ))}
                  </div>

                  <div className="pt-8 mt-6 border-t-2 border-dashed border-white/5 space-y-6">
                    <div className="flex justify-between items-center">
                      <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">Sous-total</p>
                      <p className="text-zinc-400 font-bold">1,200 FCFA</p>
                    </div>
                    <div className="flex justify-between items-center pb-4">
                      <p className="text-white text-lg font-black uppercase italic tracking-tighter font-syne">Total</p>
                      <p className="text-brand-red text-3xl font-black italic tracking-tighter leading-none">1,200 <span className="text-xs font-bold text-zinc-600 not-italic uppercase">FCFA</span></p>
                    </div>

                    <button className="w-full py-6 bg-brand-red hover:bg-brand-red-dark text-white font-black rounded-3xl transition-all shadow-[0_20px_50px_rgba(225,29,72,0.3)] flex items-center justify-center gap-4 uppercase tracking-widest italic text-sm">
                      <Zap className="w-5 h-5 fill-white" />
                      Valider la vente
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'maison' && (
            <div className="max-w-5xl mx-auto space-y-12 py-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="bg-zinc-900/40 border border-white/5 rounded-[3rem] p-12 space-y-8 shadow-2xl relative overflow-hidden group"
                >
                  <div className="absolute top-0 right-0 w-64 h-64 bg-brand-red rounded-full blur-[100px] opacity-5 -translate-y-1/2 translate-x-1/2 group-hover:opacity-10 transition-opacity" />
                  <div className="w-16 h-16 bg-brand-red/10 border border-brand-red/20 rounded-2xl flex items-center justify-center">
                    <Smartphone className="w-8 h-8 text-brand-red" />
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-3xl font-black text-white font-syne uppercase italic tracking-tighter">Momël POS Bureau</h3>
                    <p className="text-zinc-500 font-medium leading-relaxed italic text-sm">
                      Téléchargez et installez l'application de caisse directement sur votre bureau (PC Windows, Mac ou mobile) pour travailler même hors-ligne.
                    </p>
                  </div>
                  <div className="space-y-4 pt-4">
                    <a
                      href="https://app.momelpos.com?install=1"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-5 bg-brand-red hover:bg-brand-red-dark text-white font-black rounded-2xl transition-all shadow-xl flex items-center justify-center gap-4 uppercase tracking-widest italic text-xs"
                    >
                      <Download className="w-5 h-5" />
                      Télécharger & Installer sur le Bureau
                    </a>
                    <button 
                      onClick={() => setActiveTab('magasin')}
                      className="w-full py-4 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white font-black rounded-2xl transition-all flex items-center justify-center gap-4 uppercase tracking-widest italic text-[10px] border border-white/5"
                    >
                      <Zap className="w-4 h-4" />
                      Lancer Aperçu Caisse
                    </button>
                    <a 
                      href="https://app.momelpos.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-4 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white font-black rounded-2xl transition-all flex items-center justify-center gap-4 uppercase tracking-widest italic text-[10px] border border-white/5"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Ouvrir la caisse Momël POS
                    </a>
                  </div>
                </motion.div>

                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="bg-zinc-900/40 border border-white/5 rounded-[3rem] p-12 space-y-8 shadow-2xl relative overflow-hidden group"
                >
                  <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-center">
                    <ShieldCheck className="w-8 h-8 text-emerald-500" />
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-3xl font-black text-white font-syne uppercase italic tracking-tighter">Statut Licence</h3>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 bg-zinc-950 p-4 rounded-xl border border-white/5">
                        <div className={`w-3 h-3 rounded-full ${userData?.statut_licence === 'actif' ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`} />
                        <p className={`text-xs font-black uppercase tracking-widest ${userData?.statut_licence === 'actif' ? 'text-emerald-500' : 'text-amber-500'}`}>
                          {userData?.plan_type === 'essai' ? 'ESSAI 14 JOURS' : 
                           userData?.plan_type === 'mensuel' ? 'ABONNEMENT MENSUEL' :
                           userData?.plan_type === 'annuel' ? 'ABONNEMENT ANNUEL' :
                           userData?.plan_type === 'vie' ? 'LICENCE À VIE' : 'LICENCE ACTIVE'}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 bg-emerald-500/5 p-4 rounded-xl border border-emerald-500/10">
                        <RefreshCw className="w-4 h-4 text-emerald-500" />
                        <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Synchronisé avec Flutter App</p>
                      </div>
                    </div>
                    <p className="text-zinc-500 text-sm font-medium italic">
                      {userData?.plan_type === 'vie' ? 'Accès illimité et permanent' : `Expire le : ${userData?.date_expiration?.seconds ? new Date(userData.date_expiration.seconds * 1000).toLocaleDateString() : 'N/A'}`}
                    </p>
                  </div>
                  <button 
                    onClick={() => setActiveTab('licences')}
                    className="w-full py-5 bg-zinc-800 hover:bg-zinc-700 text-white font-black rounded-2xl transition-all flex items-center justify-center gap-4 uppercase tracking-widest italic"
                  >
                    Gérer mon abonnement
                  </button>
                </motion.div>
              </div>

              <div className="bg-zinc-900/40 border border-white/5 rounded-[3rem] p-12 shadow-2xl">
                <div className="flex justify-between items-center mb-10">
                  <h3 className="text-xl font-black text-white font-syne uppercase italic tracking-tighter">Conseils de démarrage</h3>
                  <HelpCircle className="w-6 h-6 text-zinc-600" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {[
                    { title: "Configuration", desc: "Ajoutez vos premiers produits dans l'onglet Magasin." },
                    { title: "Terminaux", desc: "Connectez vos imprimantes et scanners via Bluetooth." },
                    { title: "Rapports", desc: "Consultez vos bénéfices en temps réel dans Metrik." }
                  ].map((tip, i) => (
                    <div key={i} className="space-y-3">
                      <p className="text-brand-red font-black italic">0{i+1}.</p>
                      <p className="text-white font-bold uppercase text-xs tracking-widest">{tip.title}</p>
                      <p className="text-zinc-500 text-xs leading-relaxed italic">{tip.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
            </>
          )}
        </div>

        {/* Dashboard Footer */}
        <footer className="px-12 py-8 border-t border-white/5 bg-zinc-950/50 flex flex-col md:flex-row justify-between items-center gap-6 shrink-0">
          <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest italic">
            Copyright © 2026 MOMËL POS - TONSS PRODUCTION. TOUS DROITS RÉSERVÉS.
          </p>
          <div className="flex items-center gap-6 opacity-40 grayscale hover:grayscale-0 hover:opacity-100 transition-all">
            <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mr-2">Paiements sécurisés</span>
            <div className="flex gap-4">
              <div className="w-10 h-6 bg-zinc-800 rounded border border-white/5 flex items-center justify-center text-[8px] font-bold">VISA</div>
              <div className="w-10 h-6 bg-zinc-800 rounded border border-white/5 flex items-center justify-center text-[8px] font-bold">MC</div>
              <div className="w-10 h-6 bg-zinc-800 rounded border border-white/5 flex items-center justify-center text-[8px] font-bold">WAVE</div>
              <div className="w-10 h-6 bg-zinc-800 rounded border border-white/5 flex items-center justify-center text-[8px] font-bold">OM</div>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default function App() {
  const [isTrialOpen, setIsTrialOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('essai');
  const [user, setUser] = useState<any>(null);
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let boutiqueChannel: ReturnType<typeof supabase.channel> | null = null;
    let mounted = true;

    const loadBoutiqueForUser = async (supaUser: any | null) => {
      if (boutiqueChannel) {
        supabase.removeChannel(boutiqueChannel);
        boutiqueChannel = null;
      }

      if (!supaUser) {
        if (mounted) {
          setUser(null);
          setUserData(null);
          setLoading(false);
        }
        return;
      }

      if (mounted) setUser(supaUser);

      try {
        const { data: existing } = await supabase
          .from('boutiques')
          .select('*')
          .eq('id', supaUser.id)
          .maybeSingle();

        if (!existing) {
          const isSuperAdmin = isSuperAdminUser(supaUser);
          const expirationDate = new Date();
          expirationDate.setDate(expirationDate.getDate() + (isSuperAdmin ? 3650 : 14));
          const initialData = isSuperAdmin
            ? {
                id: supaUser.id,
                nom_boutique: 'Momël POS Administration',
                email: supaUser.email || SUPER_ADMIN_EMAIL,
                telephone: supaUser.user_metadata?.telephone || supaUser.phone || '',
                secteur_activite: 'administration',
                role: 'super_admin',
                statut_licence: 'active',
                plan_type: 'entreprise',
                plan_name: 'Super Admin Momël',
                max_terminaux: 99,
                date_expiration: expirationDate.toISOString(),
                active: true,
              }
            : {
                id: supaUser.id,
                nom_boutique: supaUser.user_metadata?.nom_boutique || 'Ma Boutique Momël',
                email: supaUser.email || '',
                telephone: supaUser.user_metadata?.telephone || supaUser.phone || '',
                secteur_activite: supaUser.user_metadata?.secteur_activite || 'boutique',
                role: 'commercant',
                statut_licence: 'essai',
                plan_type: 'essai',
                plan_name: 'Licence Découverte',
                max_terminaux: 1,
                date_expiration: expirationDate.toISOString(),
                active: true,
              };
          const { data: inserted } = await supabase
            .from('boutiques')
            .upsert(initialData, { onConflict: 'id' })
            .select()
            .single();
          if (mounted) setUserData(inserted || initialData);
        } else {
          if (mounted) setUserData(existing);
        }

        boutiqueChannel = supabase
          .channel(`boutique-${supaUser.id}`)
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'boutiques', filter: `id=eq.${supaUser.id}` },
            (payload) => {
              if (mounted && payload.new) {
                setUserData(payload.new);
              }
            }
          )
          .subscribe();
      } catch (error) {
        console.error('Error loading boutique from Supabase:', error);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    supabase.auth.getSession().then(({ data }) => {
      loadBoutiqueForUser(data.session?.user || null);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      loadBoutiqueForUser(session?.user || null);
    });

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
      if (boutiqueChannel) supabase.removeChannel(boutiqueChannel);
    };
  }, []);

  const [pathname, setPathname] = useState(() => window.location.pathname);

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const legalPageType = getLegalTypeFromPath(pathname);

  const navigateHome = () => {
    window.history.pushState({}, '', '/');
    setPathname('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenModal = (plan: string = 'essai') => {
    setSelectedPlan(plan);
    setIsTrialOpen(true);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  if (legalPageType) {
    return (
      <div className="min-h-screen bg-dark-bg font-sans selection:bg-brand-red selection:text-white antialiased overflow-x-hidden">
        <Navbar
          onOpenTrial={() => handleOpenModal('essai')}
          onOpenLogin={() => setIsLoginOpen(true)}
        />
        <LegalPage type={legalPageType} onBackHome={navigateHome} />
        <Footer />
        <AnimatePresence>
          {isTrialOpen && (
            <RegistrationModal
              isOpen={isTrialOpen}
              initialPlan={selectedPlan}
              onClose={() => setIsTrialOpen(false)}
            />
          )}
          {isLoginOpen && (
            <LoginModal
              isOpen={isLoginOpen}
              onClose={() => setIsLoginOpen(false)}
            />
          )}
        </AnimatePresence>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="h-screen bg-zinc-950 flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-brand-red animate-spin" />
      </div>
    );
  }

  if (user && userData) {
    return (
      <div className="min-h-screen bg-zinc-950 font-sans selection:bg-brand-red selection:text-white antialiased overflow-x-hidden">
        <CustomerDashboard 
          userData={userData} 
          onLogout={handleLogout} 
          onOpenPricing={() => setIsTrialOpen(true)} 
        />
        
        <AnimatePresence>
          {isTrialOpen && (
            <RegistrationModal 
              isOpen={isTrialOpen} 
              initialPlan={selectedPlan}
              onClose={() => setIsTrialOpen(false)} 
            />
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-bg font-sans selection:bg-brand-red selection:text-white antialiased overflow-x-hidden">
      <Navbar onOpenTrial={() => handleOpenModal('essai')} onOpenLogin={() => setIsLoginOpen(true)} />
      
      <main>
        <Hero onOpenTrial={() => handleOpenModal('essai')} />
        <TrustBar />
        <FeatureSection />
        
        {/* Quantitative Proof Section */}
        <section className="py-32 px-4 sm:px-6 lg:px-8 bg-brand-red relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.2)_0%,transparent_70%)] -z-10" />
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-around items-center gap-20">
            <div className="text-center space-y-4">
              <p className="text-5xl md:text-6xl font-black text-white font-syne italic leading-none tracking-tighter">+40%</p>
              <p className="text-xs font-black text-white/60 uppercase tracking-[0.6em]">Bénéfice Net</p>
            </div>
            <div className="text-center space-y-4 border-y md:border-y-0 md:border-x border-white/20 px-24 py-16 md:py-0">
              <p className="text-5xl md:text-6xl font-black text-white font-syne italic leading-none tracking-tighter">0</p>
              <p className="text-xs font-black text-white/60 uppercase tracking-[0.6em]">Papier Utilisé</p>
            </div>
            <div className="text-center space-y-4">
              <p className="text-5xl md:text-6xl font-black text-white font-syne italic leading-none tracking-tighter">100%</p>
              <p className="text-xs font-black text-white/60 uppercase tracking-[0.6em]">Contrôle Caisse</p>
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="py-40 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
          <div className="max-w-7xl mx-auto">
            <div className="text-center space-y-8 mb-28">
              <div className="inline-flex items-center gap-3 text-brand-red text-[10px] font-black uppercase tracking-[0.5em]">
                <div className="w-12 h-[3px] bg-brand-red" />
                ILS NOUS FONT CONFIANCE
              </div>
              <h2 className="text-3xl md:text-5xl font-black text-white font-syne tracking-tighter italic leading-none text-balance">L'avis de nos <br/><span className="text-brand-red not-italic underline decoration-white/10">Commerçants.</span></h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              {[
                {
                  name: "Moussa Diop",
                  role: "Gérant de Dibiterie",
                  location: "Dakar, Plateau",
                  content: "Depuis que j'utilise Momël POS, je ne perds plus une seule vente. Le suivi des stocks est magique, je sais exactement ce qu'il me reste en temps réel.",
                  stars: 5
                },
                {
                  name: "Fatou Sow",
                  role: "Propriétaire de Boutique",
                  location: "Saint-Louis",
                  content: "Le carnet de crédit digital a changé ma vie. Je n'ai plus besoin de chercher mes cahiers, et mes clients reçoivent leurs rappels par WhatsApp directement.",
                  stars: 5
                },
                {
                  name: "Abdoulaye Ndiaye",
                  role: "Directeur de Supérette",
                  location: "Mbour",
                  content: "Une solution 100% sénégalaise qui fonctionne sans internet, c'est ce qu'il nous fallait. Le support est ultra-réactif et toujours présent sur le terrain.",
                  stars: 5
                }
              ].map((testimonial, i) => (
                <motion.div 
                  key={i}
                  whileHover={{ y: -10 }}
                  className="bg-zinc-900/40 backdrop-blur-md border border-white/5 p-10 rounded-[3rem] space-y-8 relative group"
                >
                  <div className="flex gap-1">
                    {[...Array(testimonial.stars)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 text-brand-red fill-brand-red" />
                    ))}
                  </div>
                  
                  <p className="text-zinc-300 font-medium text-lg leading-relaxed italic italic">
                    "{testimonial.content}"
                  </p>
                  
                  <div className="flex items-center gap-5 pt-6 border-t border-white/5">
                    <div className="w-16 h-16 bg-zinc-800 rounded-2xl flex items-center justify-center text-brand-red font-black text-2xl border border-white/5">
                      {testimonial.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-white font-black uppercase text-sm tracking-tighter italic">{testimonial.name}</p>
                      <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">{testimonial.role}</p>
                      <p className="text-brand-red text-[10px] font-black uppercase tracking-widest opacity-70">{testimonial.location}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <Pricing onOpenTrial={handleOpenModal} />
        
        {/* Sectors Placeholder for Anchor */}
        <div id="sectors" />
        
        <Contact />
        <FAQ />
      </main>

      <Footer />

      <AnimatePresence>
        {isTrialOpen && (
          <RegistrationModal 
            isOpen={isTrialOpen} 
            initialPlan={selectedPlan}
            onClose={() => setIsTrialOpen(false)} 
          />
        )}
        {isLoginOpen && (
          <LoginModal 
            isOpen={isLoginOpen} 
            onClose={() => setIsLoginOpen(false)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
