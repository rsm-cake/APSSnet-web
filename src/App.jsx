import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Smartphone, Lock, User, ArrowRight, ShieldCheck } from 'lucide-react';
import { supabase } from './supabaseClient';
import NetworkBackground from './NetworkBackground';
import CustomerDashboard from './CustomerDashboard';
import TeknisiDashboard from './TeknisiDashboard';
import AdminDashboard from './AdminDashboard';
import OwnerDashboard from './OwnerDashboard';

export default function App() {
  const [isStaffPortal, setIsStaffPortal] = useState(
    window.location.hash === '#/staff'
  );
  const [phone, setPhone] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loggedInUser, setLoggedInUser] = useState(null);

  useEffect(() => {
    const handleHashChange = () => {
      setIsStaffPortal(window.location.hash === '#/staff');
      setErrorMsg('');
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      if (!isStaffPortal) {
        if (!phone.trim()) throw new Error('Masukkan nomor telepon terlebih dahulu.');
        const { data, error } = await supabase
          .from('customers')
          .select('*')
          .eq('phone', phone.trim())
          .maybeSingle();

        if (error) throw new Error('Koneksi server bermasalah: ' + error.message);
        if (!data) throw new Error('Nomor telepon belum terdaftar.');

        setLoggedInUser({ role: 'customer', data });
      } else {
        if (!username.trim() || !password.trim()) {
          throw new Error('Username dan password wajib diisi.');
        }
        const { data, error } = await supabase
          .from('users')
          .select('*')
          .eq('username', username.trim())
          .eq('password', password.trim())
          .maybeSingle();

        if (error) throw new Error('Koneksi server bermasalah: ' + error.message);
        if (!data) throw new Error('Username atau password salah.');

        setLoggedInUser({ role: data.role, data });
      }
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };
  if (loggedInUser?.role === 'customer') {
    return (
      <CustomerDashboard
        customer={loggedInUser.data}
        onLogout={() => setLoggedInUser(null)}
        onUpdateCustomer={(newData) => setLoggedInUser({ role: 'customer', data: newData })}
      />
    );
  }

  if (loggedInUser?.role === 'teknisi') {
    return <TeknisiDashboard user={loggedInUser.data} onLogout={() => setLoggedInUser(null)} />;
  }

  if (loggedInUser?.role === 'admin') {
    return <AdminDashboard user={loggedInUser.data} onLogout={() => setLoggedInUser(null)} />;
  }

  if (loggedInUser?.role === 'owner') {
    return <OwnerDashboard user={loggedInUser.data} onLogout={() => setLoggedInUser(null)} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4 relative overflow-hidden">
      <NetworkBackground />
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-orange-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-sky-600/20 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 w-full max-w-md bg-slate-900/75 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-[0_0_50px_rgba(249,115,22,0.15)]"
      >
        <div className="flex flex-col items-center text-center mb-7">
          <div className="relative mb-3">
            <div className="absolute inset-0 bg-orange-500 rounded-2xl blur-md opacity-50 animate-pulse" />
            <img src="/logo.jpg" alt="APSSnet" className="relative w-20 h-20 object-cover rounded-2xl border-2 border-orange-500/60 shadow-lg" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-wide bg-gradient-to-r from-orange-400 via-amber-300 to-orange-500 bg-clip-text text-transparent">
            APSSnet
          </h1>
          {isStaffPortal && (
            <span className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-sky-500/10 text-sky-400 border border-sky-500/30">
              <ShieldCheck className="w-3.5 h-3.5" /> Portal Manajemen & Operasional
            </span>
          )}
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          {!isStaffPortal ? (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Nomor Telepon Pelanggan</label>
              <div className="relative">
                <Smartphone className="w-4 h-4 text-orange-400 absolute left-3.5 top-3.5" />
                <input
                  type="tel"
                  placeholder="Masukkan nomor telepon terdaftar"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-950/80 border border-white/10 focus:border-orange-500 rounded-xl pl-10 pr-4 py-3 text-sm text-white outline-none transition"
                />
              </div>
            </div>
          ) : (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Username</label>
                <div className="relative">
                  <User className="w-4 h-4 text-sky-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    placeholder="Masukkan username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-slate-950/80 border border-white/10 focus:border-sky-500 rounded-xl pl-10 pr-4 py-3 text-sm text-white outline-none transition"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-sky-400 absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-950/80 border border-white/10 focus:border-sky-500 rounded-xl pl-10 pr-4 py-3 text-sm text-white outline-none transition"
                  />
                </div>
              </div>
            </>
          )}

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">{errorMsg}</div>
          )}

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={loading}
            type="submit"
            className={`w-full py-3.5 rounded-xl font-bold text-sm shadow-lg flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50 text-white ${
              isStaffPortal
                ? 'bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 shadow-sky-500/25'
                : 'bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 shadow-orange-500/25'
            }`}
          >
            {loading ? 'Memeriksa Akun...' : 'Masuk'}
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}
