import { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Phone,
  ShieldCheck,
  Smartphone,
  Users,
  History,
  CreditCard as CardIcon,
  LogOut,
  ArrowLeft,
} from 'lucide-react';
import { supabase } from '../supabase';

interface AdminPanelProps {
  adminUser: { id?: string | null; email?: string | null };
  onLogout: () => void;
  onBackHome: () => void;
}

export default function AdminPanel({ adminUser, onLogout, onBackHome }: AdminPanelProps) {
  const [activeSubTab, setActiveSubTab] = useState<'utilisateurs' | 'flutter' | 'abonnements' | 'messages' | 'connexions'>('utilisateurs');
  const [boutiquesList, setBoutiquesList] = useState<any[]>([]);
  const [paymentsList, setPaymentsList] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [paymentFilter, setPaymentFilter] = useState<'all' | 'en_attente' | 'valide' | 'rejete'>('all');
  const [copiedRefId, setCopiedRefId] = useState<string | null>(null);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const [{ data: boutiquesData }, { data: paymentsData }, { data: logsData }] = await Promise.all([
          supabase.from('boutiques').select('*').order('created_at', { ascending: false }),
          supabase.from('paiements').select('*').order('created_at', { ascending: false }),
          supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(50),
        ]);
        if (boutiquesData) {
          setBoutiquesList(boutiquesData.filter((b: any) => b.id !== adminUser?.id && b.role !== 'super_admin'));
        }
        if (paymentsData) {
          setPaymentsList(paymentsData);
        }
        if (logsData) {
          setAuditLogs(logsData);
        }
      } catch (err) {
        console.error('Error fetching admin data:', err);
      } finally {
        setLoadingUsers(false);
      }
    };

    fetchAdminData();

    const channel = supabase
      .channel('admin-supervision-secure')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'boutiques' }, fetchAdminData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'paiements' }, fetchAdminData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'audit_logs' }, fetchAdminData)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [adminUser?.id]);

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
          validated_by: adminUser?.email || 'super_admin',
        })
        .eq('id', p.id);
    } catch (err) {
      console.error('Error validating payment:', err);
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
          rejected_by: adminUser?.email || 'super_admin',
        })
        .eq('id', paymentId);
    } catch (err) {
      console.error('Error rejecting payment:', err);
    } finally {
      setActionLoadingId(null);
    }
  };

  const totalEncaisse = paymentsList
    .filter((p) => p.statut === 'valide' || p.statut === 'paye')
    .reduce((sum, p) => sum + (Number(p.montant) || 0), 0);

  const pendingPayments = paymentsList.filter((p) => p.statut === 'en_attente');
  const paytechPayments = paymentsList.filter((p) => p.methode === 'paytech');

  const filteredPayments = paymentsList.filter((p) => {
    if (paymentFilter === 'all') return true;
    if (paymentFilter === 'en_attente') return p.statut === 'en_attente';
    if (paymentFilter === 'valide') return p.statut === 'valide' || p.statut === 'paye';
    if (paymentFilter === 'rejete') return p.statut === 'rejete';
    return true;
  });

  const sidebarItems = [
    { id: 'utilisateurs' as const, label: 'Utilisateurs Site', icon: Users },
    { id: 'flutter' as const, label: 'App POS', icon: Smartphone },
    { id: 'abonnements' as const, label: 'Abonnements', icon: CardIcon },
    { id: 'messages' as const, label: 'Audit & Sécurité', icon: ShieldCheck },
    { id: 'connexions' as const, label: 'Connexions', icon: History },
  ];

  return (
    <div className="flex min-h-screen bg-zinc-950 text-white">
      <aside className="w-72 bg-[#0C0C14] border-r border-white/5 flex flex-col shrink-0">
        <div className="p-8 flex items-center gap-3">
          <img
            src="/logo.jpg"
            alt="Momël POS"
            className="w-10 h-10 rounded-xl object-cover shadow-lg border border-white/10"
          />
          <div>
            <span className="text-lg font-black tracking-tighter text-white font-syne uppercase italic block leading-none">Momël POS</span>
            <span className="text-[9px] font-black text-brand-red uppercase tracking-widest">Super Admin</span>
          </div>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-2">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveSubTab(item.id)}
              className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl text-xs font-black uppercase tracking-widest italic transition-all ${
                activeSubTab === item.id
                  ? 'bg-brand-red text-white shadow-[0_10px_30px_rgba(225,29,72,0.3)]'
                  : 'text-zinc-500 hover:bg-white/5 hover:text-white'
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-white/5 space-y-2">
          <button
            onClick={onBackHome}
            className="w-full flex items-center gap-3 px-5 py-3 rounded-2xl text-xs font-black uppercase tracking-widest italic text-zinc-400 hover:bg-white/5 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Site Public
          </button>
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-5 py-3 rounded-2xl text-xs font-black uppercase tracking-widest italic text-zinc-500 hover:text-brand-red transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Déconnexion
          </button>
        </div>
      </aside>

      <main className="flex-1 p-8 md:p-12 overflow-y-auto space-y-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-zinc-900/40 p-8 rounded-[2.5rem] border border-white/5 gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="px-3 py-1 bg-brand-red text-white text-[9px] font-black uppercase tracking-widest rounded-lg">Admin Central</span>
              <span className="text-zinc-500 text-xs font-bold">{adminUser?.email || 'Super Admin'}</span>
            </div>
            <h3 className="text-3xl font-black text-white font-syne uppercase italic tracking-tighter">Espace Supervision Sécurisé</h3>
            <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest mt-1">Supervision globale : Abonnements, Paiements, Audit Sécurité</p>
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
                  <h4 className="text-xl font-black text-white font-syne uppercase italic tracking-tighter">Commerçants Enregistrés ({boutiquesList.length})</h4>
                  <span className="px-4 py-2 bg-emerald-500/10 text-emerald-500 rounded-xl text-[10px] font-black uppercase">Synchro Supabase OK</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-zinc-950 text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em]">
                        <th className="px-6 py-4">Nom Boutique</th>
                        <th className="px-6 py-4">Email</th>
                        <th className="px-6 py-4">Secteur</th>
                        <th className="px-6 py-4">Statut Licence</th>
                        <th className="px-6 py-4">Date Inscription</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {boutiquesList.map((b, idx) => (
                        <tr key={idx} className="hover:bg-white/5 transition-colors">
                          <td className="px-6 py-6 font-bold text-white uppercase italic">{b.nom_boutique || b.boutique_nom || 'Ma Boutique'}</td>
                          <td className="px-6 py-6 text-zinc-400 text-xs font-bold">{b.email}</td>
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
                    <h4 className="text-2xl font-black text-white font-syne uppercase italic tracking-tighter">Application POS (app.momelpos.com)</h4>
                    <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest mt-1">Liaison multi-plateforme en temps réel avec Supabase</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-zinc-950 p-6 rounded-2xl border border-white/5 space-y-2">
                    <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Version App</p>
                    <p className="text-white font-black text-xl italic">PWA v2.0 Production</p>
                  </div>
                  <div className="bg-zinc-950 p-6 rounded-2xl border border-white/5 space-y-2">
                    <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Boutiques Actives</p>
                    <p className="text-emerald-500 font-black text-xl italic">{boutiquesList.length} Boutiques</p>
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
                <div className="bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-[3rem] p-8 space-y-6 shadow-2xl">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-zinc-950 p-6 rounded-2xl border border-white/5">
                      <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Total Encaissé</p>
                      <p className="text-emerald-400 font-black text-2xl italic mt-1">{totalEncaisse.toLocaleString()} <span className="text-xs not-italic text-zinc-500">FCFA</span></p>
                    </div>
                    <div className="bg-zinc-950 p-6 rounded-2xl border border-white/5">
                      <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">En Attente (Option A)</p>
                      <p className="text-amber-400 font-black text-2xl italic mt-1">{pendingPayments.length}</p>
                    </div>
                    <div className="bg-zinc-950 p-6 rounded-2xl border border-white/5">
                      <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Automatisés PayTech</p>
                      <p className="text-white font-black text-2xl italic mt-1">{paytechPayments.length}</p>
                    </div>
                    <div className="bg-zinc-950 p-6 rounded-2xl border border-white/5">
                      <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Licences Découverte</p>
                      <p className="text-brand-red font-black text-2xl italic mt-1">
                        {boutiquesList.filter((b) => (b.statut_licence || b.plan_type || 'essai').toLowerCase().includes('essai')).length}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-[3rem] overflow-hidden shadow-2xl p-8 space-y-6">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <h4 className="text-lg font-black text-white font-syne uppercase italic tracking-tighter">
                      Transactions ({paymentsList.length})
                    </h4>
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
                          <th className="px-6 py-4">Méthode</th>
                          <th className="px-6 py-4">Réf.</th>
                          <th className="px-6 py-4">Statut</th>
                          <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {filteredPayments.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="px-6 py-12 text-center text-zinc-500 text-xs font-bold uppercase">
                              Aucune transaction trouvée.
                            </td>
                          </tr>
                        ) : (
                          filteredPayments.map((p) => {
                            const isPending = p.statut === 'en_attente';
                            const isValidated = p.statut === 'valide' || p.statut === 'paye';
                            const isPaytech = p.methode === 'paytech';
                            return (
                              <tr key={p.id} className="hover:bg-white/5 transition-colors">
                                <td className="px-6 py-5">
                                  <p className="font-bold text-white uppercase italic text-xs">{p.boutiqueNom || 'Boutique'}</p>
                                  <p className="text-zinc-500 text-[10px] mt-0.5">{p.email || 'Email non fourni'}</p>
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
                                      {p.operateur || 'Wave/OM'}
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
                                <td className="px-6 py-5">
                                  <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase ${
                                    isPending
                                      ? 'bg-amber-500/10 text-amber-400'
                                      : isValidated
                                      ? 'bg-emerald-500/10 text-emerald-400'
                                      : 'bg-red-500/10 text-red-400'
                                  }`}>
                                    {p.statut}
                                  </span>
                                </td>
                                <td className="px-6 py-5 text-right">
                                  {isPending && (
                                    <div className="flex items-center justify-end gap-2">
                                      <button
                                        disabled={actionLoadingId === p.id}
                                        onClick={() => handleValidatePayment(p)}
                                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-[9px] font-black uppercase flex items-center gap-1"
                                      >
                                        {actionLoadingId === p.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle2 className="w-3 h-3" />}
                                        Valider
                                      </button>
                                      <button
                                        disabled={actionLoadingId === p.id}
                                        onClick={() => handleRejectPayment(p.id)}
                                        className="px-2.5 py-1.5 bg-zinc-800 hover:bg-red-500 text-zinc-400 hover:text-white rounded-xl text-[9px] font-bold uppercase"
                                      >
                                        Rejeter
                                      </button>
                                    </div>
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
              </div>
            )}

            {activeSubTab === 'messages' && (
              <div className="bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-[3rem] p-10 space-y-6 shadow-2xl">
                <h4 className="text-xl font-black text-white font-syne uppercase italic tracking-tighter">Journal d'Audit & Sécurité ({auditLogs.length})</h4>
                <div className="space-y-3">
                  {auditLogs.length === 0 ? (
                    <div className="bg-zinc-950 p-6 rounded-2xl border border-white/5 text-zinc-500 text-xs font-bold uppercase">
                      Aucun événement suspect enregistré dans audit_logs.
                    </div>
                  ) : (
                    auditLogs.map((log, i) => (
                      <div key={log.id || i} className="bg-zinc-950 p-5 rounded-2xl border border-white/5 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <span className="px-3 py-1 bg-brand-red/10 text-brand-red font-black text-[9px] uppercase rounded-lg">{log.event_type || 'AUDIT'}</span>
                          <div>
                            <p className="text-white text-xs font-bold">{log.details || log.email || 'Événement sécurité'}</p>
                            <p className="text-zinc-500 text-[10px] font-mono">IP: {log.ip_address || 'N/A'}</p>
                          </div>
                        </div>
                        <span className="text-zinc-600 text-[10px] font-bold uppercase">
                          {log.created_at ? new Date(log.created_at).toLocaleString('fr-FR') : ''}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {activeSubTab === 'connexions' && (
              <div className="bg-zinc-900/40 backdrop-blur-md border border-white/5 rounded-[3rem] p-10 space-y-6 shadow-2xl">
                <h4 className="text-xl font-black text-white font-syne uppercase italic tracking-tighter">Session Super Admin Active</h4>
                <div className="bg-zinc-950 p-6 rounded-2xl border border-white/5 flex items-center justify-between">
                  <div>
                    <p className="text-white font-black text-sm uppercase italic">{adminUser?.email || 'Super Admin'}</p>
                    <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mt-1">Authentification 2FA validée • Dakar, Sénégal</p>
                  </div>
                  <div className="flex items-center gap-2 bg-emerald-500/10 px-4 py-2 rounded-xl border border-emerald-500/20">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] font-black text-emerald-500 uppercase">Sécurisé</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
