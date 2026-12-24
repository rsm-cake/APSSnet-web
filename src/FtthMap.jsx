import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';

const createNodeIcon = (color, label) => {
  const size = new L.Point(68, 22);
  const anchor = new L.Point(34, 11);
  return L.divIcon({
    className: 'custom-ftth-icon',
    html: `<div style="background:${color};color:#fff;font-weight:800;font-size:10px;padding:3px 7px;border-radius:999px;border:2px solid #0f172a;box-shadow:0 0 12px ${color};white-space:nowrap;text-align:center;">${label}</div>`,
    iconSize: size,
    iconAnchor: anchor,
  });
};

export default function FtthMap({ nodes = [], customers = [], tickets = [], focusCoords, fullScreen = false }) {
  const defaultCenter = focusCoords || [-6.1685, 106.7588];

  const olt = nodes.find((n) => n.type === 'OLT');
  const odc = nodes.find((n) => n.type === 'ODC');
  const odps = nodes.filter((n) => n.type === 'ODP');

  const getGmapsUrl = (lat, lng) => `https://google.com{lat},${lng}`;
  const getWaShareUrl = (title, address, odp, lat, lng) => {
    const text = `*INFO LOKASI APSSnet*\nTarget: ${title}\nODP: ${odp || '-'}\nAlamat: ${address || '-'}\nTitik Maps: ${getGmapsUrl(lat, lng)}`;
    return `https://wa.me{encodeURIComponent(text)}`;
  };

  return (
    <div className={`w-full ${fullScreen ? 'h-[calc(100vh-210px)] min-h-[520px]' : 'h-[400px]'} rounded-2xl overflow-hidden border border-white/15 shadow-2xl relative z-0`}>
      <MapContainer center={defaultCenter} zoom={16} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; OpenStreetMap'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {olt && odc && (
          <Polyline positions={[[olt.lat, olt.lng], [odc.lat, odc.lng]]} pathOptions={{ color: '#f97316', weight: 4 }} />
        )}

        {odc && odps.map((odp) => (
          <Polyline key={`line-odp-${odp.id}`} positions={[[odc.lat, odc.lng], [odp.lat, odp.lng]]} pathOptions={{ color: '#38bdf8', weight: 3, dashArray: '6, 6' }} />
        ))}

        {customers.map((c) => {
          const parentOdp = odps.find((o) => o.code === c.odp_code);
          if (!parentOdp || !c.lat || !c.lng) return null;
          const lineColor = c.status === 'online' ? '#10b981' : c.status === 'los' ? '#f59e0b' : '#ef4444';
          return (
            <Polyline key={`line-cust-${c.id}`} positions={[[parentOdp.lat, parentOdp.lng], [c.lat, c.lng]]} pathOptions={{ color: lineColor, weight: 2.5 }} />
          );
        })}
        {/* Pin OLT, ODC, ODP + Tombol Share Lokasi ke Teknisi */}
        {nodes.map((n) => {
          const bg = n.type === 'OLT' ? '#ea580c' : n.type === 'ODC' ? '#0284c7' : '#7c3aed';
          return (
            <Marker key={n.id} position={[n.lat, n.lng]} icon={createNodeIcon(bg, n.code)}>
              <Popup>
                <div className="text-slate-900 text-xs space-y-1.5 min-w-[190px]">
                  <p className="font-extrabold text-sm">{n.code} ({n.type})</p>
                  <p className="text-slate-600">{n.capacity}</p>
                  <p className="font-mono text-[11px] text-slate-500">{n.lat}, {n.lng}</p>
                  <div className="pt-1.5 flex gap-1.5">
                    <a href={getWaShareUrl(`${n.code} (${n.type})`, n.capacity, n.code, n.lat, n.lng)} target="_blank" rel="noreferrer"
                      className="flex-1 text-center py-1.5 px-2 rounded bg-emerald-600 !text-white font-bold text-[11px] no-underline">
                      Share ke WA Teknisi
                    </a>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}

        {/* Pin Pelanggan + Informasi Detail Lengkap */}
        {customers.map((c) => {
          if (!c.lat || !c.lng) return null;
          const bg = c.status === 'online' ? '#059669' : c.status === 'los' ? '#d97706' : '#dc2626';
          return (
            <Marker key={c.id} position={[c.lat, c.lng]} icon={createNodeIcon(bg, c.name.split(' ')[0])}>
              <Popup>
                <div className="text-slate-900 text-xs space-y-1.5 min-w-[210px]">
                  <div className="flex items-center justify-between border-b pb-1">
                    <p className="font-extrabold text-sm">{c.name}</p>
                    <span className="px-1.5 py-0.5 rounded bg-slate-200 font-bold text-[10px] uppercase">{c.status}</span>
                  </div>
                  <p><strong>No. HP:</strong> {c.phone}</p>
                  <p><strong>Paket:</strong> {c.package_name || '-'}</p>
                  <p><strong>Jalur ODP:</strong> {c.odp_code || '-'}</p>
                  <p><strong>Alamat:</strong> {c.address}</p>
                  <div className="pt-1.5 flex gap-1.5">
                    <a href={getWaShareUrl(c.name, c.address, c.odp_code, c.lat, c.lng)} target="_blank" rel="noreferrer"
                      className="flex-1 text-center py-1.5 px-2 rounded bg-emerald-600 !text-white font-bold text-[11px] no-underline">
                      Share Lokasi ke Teknisi
                    </a>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}

        {/* Pin Tiket PSB / LOS Aktif */}
        {tickets.filter((t) => t.status !== 'done' && t.lat && t.lng).map((t) => (
          <Marker key={`ticket-${t.id}`} position={[t.lat, t.lng]} icon={createNodeIcon(t.type === 'PSB' ? '#2563eb' : '#e11d48', `TIKET ${t.type}`)}>
            <Popup>
              <div className="text-slate-900 text-xs space-y-1.5 min-w-[210px]">
                <p className="font-extrabold text-rose-600 text-sm">[{t.type}] {t.customer_name}</p>
                <p><strong>No. HP:</strong> {t.customer_phone}</p>
                <p><strong>ODP:</strong> {t.odp_code}</p>
                <p><strong>Alamat:</strong> {t.address}</p>
                <p className="bg-slate-100 p-1.5 rounded text-[11px]">{t.notes}</p>
                <a href={getWaShareUrl(`[${t.type}] ${t.customer_name}`, t.address, t.odp_code, t.lat, t.lng)} target="_blank" rel="noreferrer"
                  className="block text-center py-1.5 px-2 rounded bg-emerald-600 !text-white font-bold text-[11px] no-underline">
                  Share Titik ke WA Teknisi
                </a>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
