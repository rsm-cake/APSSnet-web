import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Wifi, CheckCircle2, AlertTriangle, XCircle, Wallet, Building2,
  QrCode, LogOut, Zap, Calendar, CreditCard, Sparkles,
} from 'lucide-react';
import { supabase } from './supabaseClient';
import NetworkBackground from './NetworkBackground';

export default function CustomerDashboard({ customer, onLogout, onUpdateCustomer }) {
  const [packages, setPackages] = useState([]);
  const [selectedPkg, setSelectedPkg] = useState(null);
  const [paymentCategory, setPaymentCategory] = useState('ewallet');
  const [selectedMethod, setSelectedMethod] = useState('QRIS');
  const [processing, setProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  const ewalletMethods = [
    { id: 'QRIS', label: 'QRIS (Semua E-Wallet)', desc: 'Scan instan otomatis aktif' },
    { id: 'DANA', label: 'DANA', desc: 'Transfer / Saldo DANA' },
    { id: 'OVO', label: 'OVO', desc: 'Pembayaran instan OVO' },
    { id: 'GoPay', label: 'GoPay', desc: 'Bayar lewat aplikasi Gojek' },
  ];

  const bankMethods = [
    { id: 'BCA Virtual Account', label: 'BCA Virtual Account', desc: 'm-BCA / KlikBCA' },
    { id: 'BRI Virtual Account', label: 'BRI Virtual Account', desc: 'BRImo / ATM BRI' },
    { id: 'Mandiri Virtual Account', label: 'Mandiri Virtual Account', desc: 'Livin’ by Mandiri' },
    { id: 'BNI Virtual Account', label: 'BNI Virtual Account', desc: 'BNI Mobile Banking' },
  ];

  useEffect(() => {
    const fetchPackages = async () => {
      const { data } = await supabase
        .from('packages')
        .select('*')
        .order('duration_days', { ascending: true });
      if (data && data.length > 0) {
        setPackages(data);
        setSelectedPkg(data[2] || data[0]);
      }
    };
    fetchPackages();
  }, []);

  const formatRupiah = (num) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num);

  const handlePayment = async () => {
    if (!selectedPkg) return;
    setProcessing(true);
    try {
      const { error: txError } = await supabase.from('transactions').insert([{
        customer_name: customer.name,
        customer_phone: customer.phone,
        package_name: selectedPkg.name,
        amount: selectedPkg.price,
        payment_method: selectedMethod,
        status: 'paid',
      }]);
      if (txError) throw txError;

      const newExpired = new Date();
      newExpired.setDate(newExpired.getDate() + selectedPkg.duration_days);
      const nextStatus = customer.status === 'los' ? 'los' : 'online';

      const { data: updatedData, error: custError } = await supabase
        .from('customers')
        .update({ package_name: selectedPkg.name, status: nextStatus, expired_at: newExpired.toISOString() })
        .eq('id', customer.id)
        .select()
        .single();
      if (custError) throw custError;
      if (updatedData) onUpdateCustomer(updatedData);

      setPaymentSuccess(true);
      setTimeout(() => setPaymentSuccess(false), 4500);
    } catch (err) {
      alert('Gagal memproses pembayaran: ' + err.message);
    } finally {
      setProcessing(false);
    }
  };
  const renderStatusBadge = () => {
    if (customer.status === 'online') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" /> INTERNET AKTIF
        </span>
      );
    }
    if (customer.status === 'los') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
          <AlertTriangle className="w-3.5 h-3.5" /> GANGGUAN JALUR (LOS)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-500/15 text-red-400 border border-red-500/30">
        <XCircle className="w-3.5 h-3.5" /> TERISOLIR (BELUM BAYAR)
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white relative overflow-x-hidden pb-12">
      <NetworkBackground />
      <header className="relative z-10 border-b border-white/10 bg-slate-900/70 backdrop-blur-xl sticky top-0">
        <div className="max-w-3xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/logo.jpg" alt="APSSnet" className="w-9 h-9 rounded-xl object-cover border border-orange-500/50" />
            <div>
              <h1 className="font-extrabold text-base tracking-wide bg-gradient-to-r from-orange-400 to-amber-300 bg-clip-text text-transparent">APSSnet</h1>
              <p className="text-[11px] text-slate-400 font-mono">{customer.phone}</p>
            </div>
          </div>
          <button onClick={onLogout} className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-red-500/20 text-slate-300 hover:text-red-400 text-xs font-semibold transition cursor-pointer">
            <LogOut className="w-3.5 h-3.5" /> Keluar
          </button>
        </div>
      </header>

      <main className="relative z-10 max-w-3xl mx-auto px-4 pt-6 space-y-6">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="bg-gradient-to-br from-slate-900/90 to-slate-900/60 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-xl">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs text-slate-400 mb-1">Halo, Pelanggan</p>
              <h2 className="text-xl font-bold text-white">{customer.name}</h2>
              <p className="text-xs text-slate-400 mt-1">{customer.address}</p>
            </div>
            {renderStatusBadge()}
          </div>
          <div className="mt-5 pt-4 border-t border-white/10 grid grid-cols-2 gap-4">
            <div>
              <p className="text-[11px] text-slate-400">Paket Saat Ini</p>
              <p className="text-sm font-bold text-orange-400 flex items-center gap-1.5 mt-0.5"><Wifi className="w-4 h-4" /> {customer.package_name || 'Belum Ada Paket'}</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-400">Kode Jalur ODP</p>
              <p className="text-sm font-mono font-semibold text-slate-200 mt-0.5">{customer.odp_code || '-'}</p>
            </div>
          </div>
        </motion.div>

        <AnimatePresence>
          {paymentSuccess && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="bg-emerald-500/20 border border-emerald-500/40 rounded-2xl p-4 flex items-center gap-3 text-emerald-300">
              <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
              <div className="text-xs">
                <p className="font-bold text-sm text-white">Pembayaran Berhasil Diterima!</p>
                <p>Paket <span className="font-semibold">{selectedPkg?.name}</span> aktif dan internet kamu sudah menyala.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div>
          <h3 className="text-sm font-bold text-slate-200 mb-3 flex items-center gap-2"><Zap className="w-4 h-4 text-orange-400" /> 1. Pilih Paket Internet & Masa Aktif</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {packages.map((pkg) => {
              const isSelected = selectedPkg?.id === pkg.id;
              return (
                <motion.div key={pkg.id} whileTap={{ scale: 0.98 }} onClick={() => setSelectedPkg(pkg)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer ${isSelected ? 'bg-orange-500/15 border-orange-500 shadow-[0_0_25px_rgba(249,115,22,0.2)]' : 'bg-slate-900/70 border-white/10 hover:border-white/25'}`}>
                  <div className="flex justify-between items-start mb-2">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-lg bg-white/10 text-slate-200"><Calendar className="w-3 h-3 text-orange-400" /> {pkg.duration_label}</span>
                    <span className="text-xs font-extrabold text-sky-400 bg-sky-500/10 px-2.5 py-0.5 rounded-lg border border-sky-500/20">Up to {pkg.speed}</span>
                  </div>
                  <h4 className="font-bold text-white text-base mt-2">{pkg.name}</h4>
                  <p className="text-lg font-extrabold text-orange-400 mt-1">{formatRupiah(pkg.price)}</p>
                </motion.div>
              );
            })}
          </div>
        </div>

        <div className="bg-slate-900/75 backdrop-blur-xl border border-white/10 rounded-3xl p-6 space-y-5">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2"><Sparkles className="w-4 h-4 text-orange-400" /> 2. Pilih Metode Pembayaran</h3>
          <div className="grid grid-cols-2 gap-2 bg-slate-950/80 p-1.5 rounded-2xl border border-white/5">
            <button type="button" onClick={() => { setPaymentCategory('ewallet'); setSelectedMethod('QRIS'); }}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${paymentCategory === 'ewallet' ? 'bg-orange-500 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}>
              <Wallet className="w-4 h-4" /> E-Wallet / QRIS
            </button>
            <button type="button" onClick={() => { setPaymentCategory('bank'); setSelectedMethod('BCA Virtual Account'); }}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${paymentCategory === 'bank' ? 'bg-sky-500 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}>
              <Building2 className="w-4 h-4" /> Transfer / M-Banking
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(paymentCategory === 'ewallet' ? ewalletMethods : bankMethods).map((m) => {
              const active = selectedMethod === m.id;
              return (
                <div key={m.id} onClick={() => setSelectedMethod(m.id)}
                  className={`p-3.5 rounded-2xl border flex items-center gap-3 cursor-pointer transition ${active ? 'bg-white/10 border-orange-400 text-white' : 'bg-slate-950/50 border-white/5 text-slate-400 hover:border-white/20'}`}>
                  <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center shrink-0 border border-white/10">
                    {m.id === 'QRIS' ? <QrCode className="w-5 h-5 text-orange-400" /> : paymentCategory === 'ewallet' ? <Wallet className="w-5 h-5 text-orange-400" /> : <CreditCard className="w-5 h-5 text-sky-400" />}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">{m.label}</p>
                    <p className="text-[11px] text-slate-400">{m.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {selectedPkg && (
            <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <p className="text-xs text-slate-400">Total Pembayaran ({selectedMethod})</p>
                <p className="text-2xl font-extrabold text-white">{formatRupiah(selectedPkg.price)}</p>
              </div>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} disabled={processing} onClick={handlePayment}
                className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-sm shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50">
                {processing ? 'Memproses...' : 'Bayar & Aktifkan Sekarang'}
              </motion.button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
