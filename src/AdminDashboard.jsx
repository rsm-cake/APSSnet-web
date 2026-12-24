import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, UserPlus, AlertTriangle, CheckCircle2, XCircle,
  LogOut, Send, Map, MapPin, Phone, Wifi, X, Share2
} from 'lucide-react';
import { supabase } from './supabaseClient';
import NetworkBackground from './NetworkBackground';
import FtthMap from './FtthMap';

export default function AdminDashboard({ user, onLogout }) {
  const [customers, setCustomers] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [nodes, setNodes] = useState([]);
  const [activeTab, setActiveTab] = useState('customers'); // 'customers' | 'map' | 'psb' | 'los'
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [mapFocus, setMapFocus] = useState(null);

  const [psbName, setPsbName] = useState('');
  const [psbPhone, setPsbPhone] = useState('');
  const [psbAddress, setPsbAddress] = useState('');
  const [psbOdp, setPsbOdp] = useState('ODP-01');
  const [psbNotes, setPsbNotes] = useState('');

  const [losCustomerId, setLosCustomerId] = useState('');
  const [losNotes, setLosNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchAll = async () => {
    const [cRes, tRes, nRes] = await Promise.all([
      supabase.from('customers').select('*').order('name'),
      supabase.from('tickets').select('*').order('created_at', { ascending: false }),
      supabase.from('ftth_nodes').select('*'),
    ]);
    if (cRes.data) {
      setCustomers(cRes.data);
      if (!losCustomerId && cRes.data.length > 0) setLosCustomerId(cRes.data[0].id);
    }
    if (tRes.data) setTickets(tRes.data);
    if (nRes.data) setNodes(nRes.data);
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleStatusChange = async (custId, newStatus) => {
    await supabase.from('customers').update({ status: newStatus }).eq('id', custId);
    fetchAll();
  };

  const handleCreatePsb = async (e) => {
    e.preventDefault();
    if (!psbName || !psbPhone || !psbAddress) return alert('Lengkapi data calon pelanggan!');
    setSubmitting(true);
    try {
      const randomOffset = () => (Math.random() - 0.5) * 0.003;
      const { error } = await supabase.from('tickets').insert([{
        type: 'PSB',
        customer_name: psbName,
        customer_phone: psbPhone,
        address: psbAddress,
        notes: psbNotes || 'Pemasangan baru (PSB) dari Admin.',
        status: 'pending',
        odp_code: psbOdp,
        lat: -6.1690 + randomOffset(),
        lng: 106.7590 + randomOffset(),
      }]);
      if (error) throw error;
      alert('Tugas PSB berhasil dikirim ke Teknisi!');
      setPsbName(''); setPsbPhone(''); setPsbAddress(''); setPsbNotes('');
      fetchAll();
    } catch (err) {
      alert('Gagal membuat PSB: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateLos = async (e) => {
    e.preventDefault();
    const target = customers.find((c) => c.id === losCustomerId);
    if (!target) return;
    setSubmitting(true);
    try {
      await supabase.from('customers').update({ status: 'los' }).eq('id', target.id);
      const { error } = await supabase.from('tickets').insert([{
        type: 'LOS',
        customer_name: target.name,
        customer_phone: target.phone,
        address: target.address,
        notes: losNotes || 'Indikasi LOS / kabel putus, mohon pengecekan lapangan.',
        status: 'pending',
        odp_code: target.odp_code || 'ODP-01',
        lat: target.lat || -6.1695,
        lng: target.lng || 106.7595,
      }]);
      if (error) throw error;
      alert(`Tiket LOS untuk ${target.name} berhasil dikirim ke Teknisi!`);
      setLosNotes('');
      fetchAll();
    } catch (err) {
      alert('Gagal membuat tiket LOS: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };
  const onlineCount = customers.filter((c) => c.status === 'online').length;
  const offlineCount = customers.filter((c) => c.status === 'offline').length;
  const losCount = customers.filter((c) => c.status === 'los').length;

  const getWaShareLink = (c) => {
    const gmaps = `https://google.com{c.lat},${c.lng}`;
    const text = `*INFO LOKASI PELANGGAN APSSnet*\nNama: ${c.name}\nNo. HP: ${c.phone}\nODP: ${c.odp_code || '-'}\nAlamat: ${c.address}\nTitik Maps: ${gmaps}`;
    return `https://wa.me{encodeURIComponent(text)}`;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white relative overflow-x-hidden pb-10">
      <NetworkBackground />

      <header className="relative z-10 border-b border-white/10 bg-slate-900/75 backdrop-blur-xl sticky top-0">
        <div className="max-w-7xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/logo.jpg" alt="APSSnet" className="w-9 h-9 rounded-xl object-cover border border-emerald-500/50" />
            <div>
              <h1 className="font-extrabold text-base tracking-wide text-white flex items-center gap-2">
                APSSnet <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">ADMIN NOC</span>
              </h1>
              <p className="text-[11px] text-slate-400">{user.full_name}</p>
            </div>
          </div>
          <button onClick={onLogout} className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-red-500/20 text-slate-300 hover:text-red-400 text-xs font-semibold transition cursor-pointer">
            <LogOut className="w-3.5 h-3.5" /> Keluar
          </button>
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-4 pt-5 space-y-5">
        {/* Navigasi 4 Halaman Terpisah */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-900/80 p-1.5 rounded-2xl border border-white/10">
          <button onClick={() => setActiveTab('customers')} className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${activeTab === 'customers' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>
            <Users className="w-4 h-4" /> Daftar Pelanggan ({customers.length})
          </button>
          <button onClick={() => setActiveTab('map')} className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${activeTab === 'map' ? 'bg-orange-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>
            <Map className="w-4 h-4" /> Peta FTTH (Full Layar)
          </button>
          <button onClick={() => setActiveTab('psb')} className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${activeTab === 'psb' ? 'bg-sky-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>
            <UserPlus className="w-4 h-4" /> Input PSB
          </button>
          <button onClick={() => setActiveTab('los')} className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${activeTab === 'los' ? 'bg-rose-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>
            <AlertTriangle className="w-4 h-4" /> Buat Tiket LOS
          </button>
        </div>

        {/* HALAMAN 1: DAFTAR PELANGGAN */}
        {activeTab === 'customers' && (
          <div className="space-y-5">
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4">
                <p className="text-xs text-emerald-300 flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" /> Online</p>
                <p className="text-2xl font-extrabold text-white mt-1">{onlineCount} <span className="text-xs font-normal text-slate-400">CST</span></p>
              </div>
              <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4">
                <p className="text-xs text-red-300 flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-500" /> Offline / Isolir</p>
                <p className="text-2xl font-extrabold text-white mt-1">{offlineCount} <span className="text-xs font-normal text-slate-400">CST</span></p>
              </div>
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4">
                <p className="text-xs text-amber-300 flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" /> Gangguan LOS</p>
                <p className="text-2xl font-extrabold text-white mt-1">{losCount} <span className="text-xs font-normal text-slate-400">CST</span></p>
              </div>
            </div>

            <div className="bg-slate-900/75 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden">
              <div className="p-4 border-b border-white/10 flex items-center justify-between">
                <h2 className="text-sm font-bold text-white flex items-center gap-2"><Users className="w-4 h-4 text-emerald-400" /> Status Pelanggan Real-Time</h2>
                <span className="text-[11px] text-orange-400">Klik nama pelanggan untuk detail & share lokasi</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950/60 text-slate-400">
                    <tr>
                      <th className="p-3.5">Nama Pelanggan</th>
                      <th className="p-3.5">Paket & ODP</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5">Simulasi Config</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {customers.map((c) => (
                      <tr key={c.id} className="hover:bg-white/5 transition">
                        <td onClick={() => setSelectedCustomer(c)} className="p-3.5 cursor-pointer group">
                          <p className="font-bold text-white group-hover:text-orange-400 underline decoration-white/20 underline-offset-4">{c.name}</p>
                          <p className="text-slate-400 font-mono text-[11px] mt-0.5">{c.phone}</p>
                        </td>
                        <td className="p-3.5">
                          <p className="text-slate-200">{c.package_name || '-'}</p>
                          <p className="text-[11px] font-mono text-orange-400">{c.odp_code}</p>
                        </td>
                        <td className="p-3.5">
                          {c.status === 'online' && <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 font-bold"><CheckCircle2 className="w-3.5 h-3.5" /> ONLINE</span>}
                          {c.status === 'offline' && <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-500/20 text-red-400 font-bold"><XCircle className="w-3.5 h-3.5" /> OFFLINE</span>}
                          {c.status === 'los' && <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-400 font-bold"><AlertTriangle className="w-3.5 h-3.5" /> LOS</span>}
                        </td>
                        <td className="p-3.5">
                          <div className="flex gap-1.5">
                            <button onClick={() => handleStatusChange(c.id, 'online')} className="px-2 py-1 rounded bg-emerald-600/30 hover:bg-emerald-600 text-emerald-200 text-[10px] font-bold cursor-pointer">Hijau</button>
                            <button onClick={() => handleStatusChange(c.id, 'offline')} className="px-2 py-1 rounded bg-red-600/30 hover:bg-red-600 text-red-200 text-[10px] font-bold cursor-pointer">Merah</button>
                            <button onClick={() => handleStatusChange(c.id, 'los')} className="px-2 py-1 rounded bg-amber-600/30 hover:bg-amber-600 text-amber-200 text-[10px] font-bold cursor-pointer">LOS</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* HALAMAN 2: PETA FTTH FULL LAYAR */}
        {activeTab === 'map' && (
          <div className="bg-slate-900/75 backdrop-blur-xl border border-white/10 rounded-3xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Wifi className="w-4 h-4 text-orange-400" /> Peta Topologi Jaringan FTTH (Klik Pin untuk Detail & Share Lokasi ke Teknisi)
              </h2>
              <div className="flex flex-wrap gap-2 text-[10px] font-bold">
                <span className="px-2 py-0.5 rounded bg-orange-600/30 text-orange-300 border border-orange-500/40">● OLT</span>
                <span className="px-2 py-0.5 rounded bg-sky-600/30 text-sky-300 border border-sky-500/40">● ODC</span>
                <span className="px-2 py-0.5 rounded bg-purple-600/30 text-purple-300 border border-purple-500/40">● ODP</span>
                <span className="px-2 py-0.5 rounded bg-emerald-600/30 text-emerald-300 border border-emerald-500/40">● Online</span>
                <span className="px-2 py-0.5 rounded bg-rose-600/30 text-rose-300 border border-rose-500/40">● LOS / Offline</span>
              </div>
            </div>
            <FtthMap nodes={nodes} customers={customers} tickets={tickets} focusCoords={mapFocus} fullScreen={true} />
          </div>
        )}

        {/* HALAMAN 3: FORM PSB */}
        {activeTab === 'psb' && (
          <motion.form initial={{ opacity: 0 }} animate={{ opacity: 1 }} onSubmit={handleCreatePsb}
            className="bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-3xl p-6 max-w-xl mx-auto space-y-4">
            <h2 className="text-base font-bold text-sky-400 flex items-center gap-2"><UserPlus className="w-5 h-5" /> Kirim Tugas Pemasangan Baru (PSB) ke Teknisi</h2>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Nama Calon Pelanggan</label>
              <input type="text" required value={psbName} onChange={(e) => setPsbName(e.target.value)} placeholder="Contoh: Hendra Wijaya"
                className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-sky-500" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">Nomor Telepon / WA</label>
                <input type="tel" required value={psbPhone} onChange={(e) => setPsbPhone(e.target.value)} placeholder="0812xxxxxxxx"
                  className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-sky-500" />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">Titik ODP Terdekat</label>
                <select value={psbOdp} onChange={(e) => setPsbOdp(e.target.value)}
                  className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-sky-500">
                  <option value="ODP-01">ODP-01</option>
                  <option value="ODP-02">ODP-02</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Alamat Lengkap Pemasangan</label>
              <input type="text" required value={psbAddress} onChange={(e) => setPsbAddress(e.target.value)} placeholder="Jl. Melati No. 5, RT 04"
                className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-sky-500" />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Catatan / Paket Pilihan</label>
              <textarea rows="2" value={psbNotes} onChange={(e) => setPsbNotes(e.target.value)} placeholder="Contoh: Pasang paket Bulanan 20 Mbps"
                className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-sky-500" />
            </div>
            <button disabled={submitting} type="submit" className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer">
              <Send className="w-4 h-4" /> {submitting ? 'Mengirim...' : 'Kirim Tugas PSB ke Teknisi'}
            </button>
          </motion.form>
        )}
        {/* HALAMAN 4: FORM TIKET LOS */}
        {activeTab === 'los' && (
          <motion.form initial={{ opacity: 0 }} animate={{ opacity: 1 }} onSubmit={handleCreateLos}
            className="bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-3xl p-6 max-w-xl mx-auto space-y-4">
            <h2 className="text-base font-bold text-rose-400 flex items-center gap-2"><AlertTriangle className="w-5 h-5" /> Buat Tiket Gangguan / Kabel Putus (LOS)</h2>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Pilih Pelanggan Bermasalah</label>
              <select value={losCustomerId} onChange={(e) => setLosCustomerId(e.target.value)}
                className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-rose-500">
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} — {c.phone} ({c.odp_code})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Keterangan Kerusakan / Lokasi Putus</label>
              <textarea rows="3" required value={losNotes} onChange={(e) => setLosNotes(e.target.value)} placeholder="Contoh: Lampu LOS merah berkedip, kabel putus di tiang gang 3"
                className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-rose-500" />
            </div>
            <button disabled={submitting} type="submit" className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer">
              <Send className="w-4 h-4" /> {submitting ? 'Mengirim...' : 'Kirim Tiket LOS ke Teknisi'}
            </button>
          </motion.form>
        )}
      </main>

      {/* MODAL DETAIL PELANGGAN */}
      <AnimatePresence>
        {selectedCustomer && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              className="bg-slate-900 border border-white/15 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
              <div className="flex items-start justify-between border-b border-white/10 pb-3">
                <div>
                  <span className="text-[11px] uppercase font-bold text-orange-400">Detail Pelanggan</span>
                  <h3 className="text-xl font-extrabold text-white">{selectedCustomer.name}</h3>
                </div>
                <button onClick={() => setSelectedCustomer(null)} className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2.5 text-xs text-slate-300">
                <p className="flex items-center gap-2"><Phone className="w-4 h-4 text-emerald-400" /> <span className="font-mono font-bold text-white">{selectedCustomer.phone}</span></p>
                <p className="flex items-start gap-2"><MapPin className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" /> <span>{selectedCustomer.address}</span></p>
                <p className="flex items-center gap-2"><Wifi className="w-4 h-4 text-sky-400" /> Paket: <strong className="text-white">{selectedCustomer.package_name || '-'}</strong></p>
                <p>Titik ODP: <span className="font-mono font-bold text-purple-400">{selectedCustomer.odp_code || '-'}</span></p>
                <p className="text-[11px] text-slate-400 font-mono">Koordinat: {selectedCustomer.lat}, {selectedCustomer.lng}</p>
              </div>
              {selectedCustomer.lat && selectedCustomer.lng && (
                <div className="pt-3 border-t border-white/10 flex gap-2">
                  <button
                    onClick={() => {
                      setMapFocus([selectedCustomer.lat, selectedCustomer.lng]);
                      setSelectedCustomer(null);
                      setActiveTab('map');
                    }}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Map className="w-4 h-4" /> Lihat di Peta
                  </button>
                  <a href={getWaShareLink(selectedCustomer)} target="_blank" rel="noreferrer"
                    className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5">
                    <Share2 className="w-4 h-4" /> Share ke Teknisi
                  </a>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
