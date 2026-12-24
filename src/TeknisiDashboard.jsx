import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Wrench, MapPin, Phone, CheckCircle2, Play, LogOut,
  AlertTriangle, UserPlus
} from 'lucide-react';
import { supabase } from './supabaseClient';
import NetworkBackground from './NetworkBackground';

export default function TeknisiDashboard({ user, onLogout }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('tickets')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setTickets(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUpdateTicket = async (ticket, nextStatus) => {
    await supabase.from('tickets').update({ status: nextStatus }).eq('id', ticket.id);

    if (nextStatus === 'done') {
      if (ticket.type === 'LOS') {
        await supabase
          .from('customers')
          .update({ status: 'online' })
          .eq('phone', ticket.customer_phone);
      } else if (ticket.type === 'PSB') {
        await supabase.from('customers').upsert([
          {
            name: ticket.customer_name,
            phone: ticket.customer_phone,
            address: ticket.address,
            status: 'online',
            package_name: 'Paket Bulanan Rumah',
            lat: ticket.lat || -6.169,
            lng: ticket.lng || 106.759,
            odp_code: ticket.odp_code || 'ODP-01',
          },
        ], { onConflict: 'phone' });
      }
    }
    fetchData();
  };

  const activeTickets = tickets.filter((t) => t.status !== 'done');
  const doneTickets = tickets.filter((t) => t.status === 'done');

  return (
    <div className="min-h-screen bg-slate-950 text-white relative overflow-x-hidden pb-12">
      <NetworkBackground />

      <header className="relative z-10 border-b border-white/10 bg-slate-900/75 backdrop-blur-xl sticky top-0">
        <div className="max-w-4xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/logo.jpg" alt="APSSnet" className="w-9 h-9 rounded-xl object-cover border border-sky-500/50" />
            <div>
              <h1 className="font-extrabold text-base tracking-wide text-white flex items-center gap-2">
                APSSnet <span className="text-[11px] px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-400 border border-sky-500/30">TEKNISI LAPANGAN</span>
              </h1>
              <p className="text-[11px] text-slate-400">{user.full_name}</p>
            </div>
          </div>
          <button onClick={onLogout} className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-red-500/20 text-slate-300 hover:text-red-400 text-xs font-semibold transition cursor-pointer">
            <LogOut className="w-3.5 h-3.5" /> Keluar
          </button>
        </div>
      </header>

      <main className="relative z-10 max-w-4xl mx-auto px-4 pt-6 space-y-6">
        <div>
          <h2 className="text-sm font-bold text-slate-200 mb-3 flex items-center gap-2">
            <Wrench className="w-4 h-4 text-sky-400" />
            Daftar Tugas PSB & Tiket LOS ({activeTickets.length})
          </h2>

          {loading ? (
            <p className="text-xs text-slate-400">Memuat daftar tugas...</p>
          ) : activeTickets.length === 0 ? (
            <div className="bg-slate-900/60 border border-white/10 rounded-2xl p-8 text-center text-xs text-slate-400">
              Tidak ada tiket PSB atau LOS yang tertunda saat ini.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeTickets.map((t) => (
                <motion.div key={t.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-2xl p-5 flex flex-col justify-between space-y-4 shadow-lg">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-extrabold ${
                        t.type === 'PSB'
                          ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                          : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                      }`}>
                        {t.type === 'PSB' ? <UserPlus className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                        {t.type === 'PSB' ? 'PSB (PASANG BARU)' : 'TIKET LOS (GANGGUAN)'}
                      </span>
                      <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-purple-500/20 text-purple-300 border border-purple-500/30">
                        {t.odp_code || 'ODP-01'}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-bold text-lg text-white">{t.customer_name}</h3>
                      <a href={`https://wa.me{t.customer_phone.replace(/^0/, '62')}`} target="_blank" rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs text-emerald-400 hover:underline mt-1 font-mono font-semibold">
                        <Phone className="w-3.5 h-3.5" /> {t.customer_phone} (Hubungi Pelanggan)
                      </a>
                    </div>

                    <p className="text-xs text-slate-300 flex items-start gap-1.5 bg-white/5 p-3 rounded-xl">
                      <MapPin className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
                      <span>{t.address}</span>
                    </p>

                    {t.notes && (
                      <div className="p-3 rounded-xl bg-slate-950/70 border border-white/5 text-xs text-slate-300">
                        <span className="text-slate-400 font-semibold block mb-0.5">Catatan Admin:</span>
                        {t.notes}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-white/10">
                    {t.status === 'pending' && (
                      <button
                        onClick={() => handleUpdateTicket(t, 'in_progress')}
                        className="w-full py-3 px-4 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-sky-600/20"
                      >
                        <Play className="w-4 h-4" /> Mulai Kerjakan Tugas
                      </button>
                    )}

                    {t.status === 'in_progress' && (
                      <button
                        onClick={() => handleUpdateTicket(t, 'done')}
                        className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-600/20"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Tandai Selesai Dikerjakan
                      </button>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {doneTickets.length > 0 && (
          <div className="pt-2">
            <h3 className="text-xs font-bold text-slate-400 mb-2">Riwayat Selesai ({doneTickets.length})</h3>
            <div className="space-y-2">
              {doneTickets.map((t) => (
                <div key={t.id} className="bg-slate-900/40 border border-white/5 rounded-xl px-4 py-3 flex items-center justify-between text-xs text-slate-400">
                  <span><strong className="text-slate-200">[{t.type}]</strong> {t.customer_name} — {t.address}</span>
                  <span className="text-emerald-400 font-semibold">Selesai ✓</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
