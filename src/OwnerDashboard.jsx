import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Crown, Wallet, Users, CheckCircle2, XCircle,
  LogOut, Receipt, Wifi, TrendingUp, Map, Phone, MapPin, X, Download
} from 'lucide-react';
import { supabase } from './supabaseClient';
import NetworkBackground from './NetworkBackground';
import FtthMap from './FtthMap';
import { downloadCsv } from './exportCsv';

export default function OwnerDashboard({ user, onLogout }) {
  const [transactions, setTransactions] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [nodes, setNodes] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [activeTab, setActiveTab] = useState('finance');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [mapFocus, setMapFocus] = useState(null);

  useEffect(() => {
    const fetchAll = async () => {
      const [txRes, cRes, nRes, tRes] = await Promise.all([
        supabase.from('transactions').select('*').order('created_at', { ascending: false }),
        supabase.from('customers').select('*').order('name'),
        supabase.from('ftth_nodes').select('*'),
        supabase.from('tickets').select('*'),
      ]);
      if (txRes.data) setTransactions(txRes.data);
      if (cRes.data) setCustomers(cRes.data);
      if (nRes.data) setNodes(nRes.data);
      if (tRes.data) setTickets(tRes.data);
    };
    fetchAll();
  }, []);

  const formatRupiah = (num) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num);

  const handleExportFinance = () => {
    downloadCsv(
      'APSSnet_Laporan_Keuangan_Owner',
      ['Tanggal', 'Nama Pelanggan', 'No HP', 'Paket', 'Metode Bayar', 'Nominal (Rp)', 'Status'],
      transactions.map((tx) => [
        new Date(tx.created_at).toLocaleDateString('id-ID'),
        tx.customer_name, tx.customer_phone, tx.package_name, tx.payment_method, tx.amount, tx.status.toUpperCase()
      ])
    );
  };

  const handleExportCustomersOwner = () => {
    downloadCsv(
      'APSSnet_Monitoring_Pelanggan_Owner',
      ['Nama Pelanggan', 'No HP', 'Alamat', 'Paket', 'ODP', 'Status'],
      customers.map((c) => [c.name, c.phone, c.address, c.package_name, c.odp_code, c.status.toUpperCase()])
    );
  };

  const totalRevenue = transactions.reduce((sum, tx) => sum + (tx.amount || 0), 0);
  const activeCustomers = customers.filter((c) => c.status === 'online').length;
  const inactiveCustomers = customers.filter((c) => c.status !== 'online').length;
  return (
    <div className="min-h-screen bg-slate-950 text-white relative overflow-x-hidden pb-10">
      <NetworkBackground />
      <header className="relative z-10 border-b border-white/10 bg-slate-900/75 backdrop-blur-xl sticky top-0">
        <div className="max-w-7xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/logo.jpg" alt="APSSnet" className="w-9 h-9 rounded-xl object-cover border border-purple-500/50" />
            <div>
              <h1 className="font-extrabold text-base tracking-wide text-white flex items-center gap-2">
                APSSnet <span className="text-[11px] px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 inline-flex items-center gap-1"><Crown className="w-3 h-3" /> OWNER</span>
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
        <div className="grid grid-cols-2 gap-2 bg-slate-900/80 p-1.5 rounded-2xl border border-white/10 max-w-md">
          <button onClick={() => setActiveTab('finance')} className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${activeTab === 'finance' ? 'bg-purple-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>
            <Wallet className="w-4 h-4" /> Keuangan & Pelanggan
          </button>
          <button onClick={() => setActiveTab('map')} className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${activeTab === 'map' ? 'bg-orange-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>
            <Map className="w-4 h-4" /> Peta FTTH (Full Layar)
          </button>
        </div>

        {activeTab === 'finance' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-gradient-to-br from-purple-900/50 to-slate-900/80 backdrop-blur-xl border border-purple-500/40 rounded-3xl p-5 shadow-xl">
                <p className="text-xs text-purple-300 flex items-center gap-1.5 font-semibold"><Wallet className="w-4 h-4 text-purple-400" /> Total Uang Masuk</p>
                <p className="text-2xl sm:text-3xl font-extrabold text-white mt-2">{formatRupiah(totalRevenue)}</p>
                <p className="text-[11px] text-emerald-400 mt-1.5 flex items-center gap-1"><TrendingUp className="w-3.5 h-3.5" /> {transactions.length} Transaksi Lunas</p>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="bg-slate-900/75 backdrop-blur-xl border border-emerald-500/30 rounded-3xl p-5">
                <p className="text-xs text-emerald-300 flex items-center gap-1.5 font-semibold"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Pelanggan Aktif (Online)</p>
                <p className="text-3xl font-extrabold text-white mt-2">{activeCustomers} <span className="text-sm font-normal text-slate-400">Orang</span></p>
                <p className="text-[11px] text-slate-400 mt-1.5">Berlangganan aktif & lancar</p>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-slate-900/75 backdrop-blur-xl border border-rose-500/30 rounded-3xl p-5">
                <p className="text-xs text-rose-300 flex items-center gap-1.5 font-semibold"><XCircle className="w-4 h-4 text-rose-400" /> Tidak Aktif / Isolir / LOS</p>
                <p className="text-3xl font-extrabold text-white mt-2">{inactiveCustomers} <span className="text-sm font-normal text-slate-400">Orang</span></p>
                <p className="text-[11px] text-slate-400 mt-1.5">Belum perpanjang atau gangguan</p>
              </motion.div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-slate-900/75 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden">
                <div className="p-4 border-b border-white/10 flex items-center justify-between">
                  <h2 className="text-sm font-bold text-white flex items-center gap-2"><Receipt className="w-4 h-4 text-purple-400" /> Riwayat Pembayaran Masuk</h2>
                  <button onClick={handleExportFinance} className="px-2.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-[11px] flex items-center gap-1 cursor-pointer">
                    <Download className="w-3.5 h-3.5" /> Export Keuangan
                  </button>
                </div>
                <div className="overflow-x-auto max-h-96">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950/60 text-slate-400 sticky top-0">
                      <tr><th className="p-3.5">Pelanggan</th><th className="p-3.5">Paket & Metode</th><th className="p-3.5 text-right">Nominal</th></tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {transactions.map((tx) => (
                        <tr key={tx.id} className="hover:bg-white/5">
                          <td className="p-3.5"><p className="font-bold text-white">{tx.customer_name}</p><p className="text-[11px] text-slate-400 font-mono">{tx.customer_phone}</p></td>
                          <td className="p-3.5"><p className="text-slate-200">{tx.package_name}</p><span className="inline-block mt-0.5 px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 text-[10px] font-semibold">{tx.payment_method}</span></td>
                          <td className="p-3.5 text-right font-extrabold text-emerald-400">+{formatRupiah(tx.amount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-slate-900/75 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden">
                <div className="p-4 border-b border-white/10 flex items-center justify-between">
                  <h2 className="text-sm font-bold text-white flex items-center gap-2"><Users className="w-4 h-4 text-orange-400" /> Monitoring Pelanggan ({customers.length})</h2>
                  <button onClick={handleExportCustomersOwner} className="px-2.5 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-[11px] flex items-center gap-1 cursor-pointer">
                    <Download className="w-3.5 h-3.5" /> Export Pelanggan
                  </button>
                </div>
                <div className="overflow-x-auto max-h-96">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950/60 text-slate-400 sticky top-0">
                      <tr><th className="p-3.5">Nama</th><th className="p-3.5">Paket</th><th className="p-3.5 text-right">Status</th></tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {customers.map((c) => (
                        <tr key={c.id} className="hover:bg-white/5">
                          <td onClick={() => setSelectedCustomer(c)} className="p-3.5 cursor-pointer group">
                            <p className="font-bold text-white group-hover:text-orange-400 underline decoration-white/20 underline-offset-4">{c.name}</p>
                            <p className="text-[11px] text-slate-400">{c.odp_code}</p>
                          </td>
                          <td className="p-3.5 text-slate-300">{c.package_name || '-'}</td>
                          <td className="p-3.5 text-right">
                            {c.status === 'online' && <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-[10px]">AKTIF</span>}
                            {c.status === 'offline' && <span className="px-2.5 py-1 rounded-full bg-red-500/20 text-red-400 font-bold text-[10px]">NON-AKTIF</span>}
                            {c.status === 'los' && <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-400 font-bold text-[10px]">LOS</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'map' && (
          <div className="bg-slate-900/75 backdrop-blur-xl border border-white/10 rounded-3xl p-4 space-y-3">
            <h2 className="text-sm font-bold text-white flex items-center gap-2"><Wifi className="w-4 h-4 text-orange-400" /> Peta Infrastruktur & Pelanggan APSSnet Beji, Depok</h2>
            <FtthMap nodes={nodes} customers={customers} tickets={tickets} focusCoords={mapFocus} fullScreen={true} />
          </div>
        )}
      </main>

      <AnimatePresence>
        {selectedCustomer && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              className="bg-slate-900 border border-white/15 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
              <div className="flex items-start justify-between border-b border-white/10 pb-3">
                <div>
                  <span className="text-[11px] uppercase font-bold text-purple-400">Detail Pelanggan</span>
                  <h3 className="text-xl font-extrabold text-white">{selectedCustomer.name}</h3>
                </div>
                <button onClick={() => setSelectedCustomer(null)} className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 cursor-pointer"><X className="w-4 h-4" /></button>
              </div>
              <div className="space-y-2.5 text-xs text-slate-300">
                <p className="flex items-center gap-2"><Phone className="w-4 h-4 text-emerald-400" /> <span className="font-mono font-bold text-white">{selectedCustomer.phone}</span></p>
                <p className="flex items-start gap-2"><MapPin className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" /> <span>{selectedCustomer.address}</span></p>
                <p className="flex items-center gap-2"><Wifi className="w-4 h-4 text-sky-400" /> Paket: <strong className="text-white">{selectedCustomer.package_name || '-'}</strong></p>
                <p>Titik ODP: <span className="font-mono font-bold text-purple-400">{selectedCustomer.odp_code || '-'}</span></p>
              </div>
              {selectedCustomer.lat && selectedCustomer.lng && (
                <button onClick={() => { setMapFocus([selectedCustomer.lat, selectedCustomer.lng]); setSelectedCustomer(null); setActiveTab('map'); }}
                  className="w-full py-2.5 px-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer">
                  <Map className="w-4 h-4" /> Lihat Lokasi di Peta Full Layar
                </button>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
