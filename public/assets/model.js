export const groups = [
  ['Identitas SPBU', [['code','Kode SPBU','text','3441345'],['station','Nama SPBU','text','SPBU TOL JAKARTA CIKAMPEK'],['address','Alamat SPBU','text','JL. TOL JAKARTA CIKAMPEK'],['phone','No. telepon SPBU','tel','081384033450']]],
  ['Detail transaksi', [['shift','Shift','text','3'],['transaction','No. transaksi','text','1704589'],['time','Waktu transaksi (WIB)','datetime-local','2026-11-30T18:21:56'],['pump','Pulau / pompa','text','10'],['operator','Operator','text','RIZA ARIYANTI'],['fuel','Jenis BBM','text','PERTALITE'],['volume','Volume (liter)','number','25.00']]],
  ['Harga per liter', [['nonSubsidy','Harga non subsidi','number','19629'],['subsidy','Subsidi pemerintah / liter','number','9629'],['salePrice','Harga jual','number','10000']]],
  ['Total & pembayaran', [['totalNonSubsidy','Tanpa subsidi','number','490725'],['totalSubsidy','Subsidi pemerintah (total)','number','240725'],['paid','Dibayar konsumen','number','250000'],['cash','Cash','number','250000'],['plate','No. plat','text','B1836HKW']]]
];
export const defaults = Object.fromEntries(groups.flatMap(([,fields])=>fields.map(([key,,,value])=>[key,value])));
export function money(value) { const n = Number(value); return Number.isFinite(n) ? n.toLocaleString('en-US',{maximumFractionDigits:2}) : '0'; }
export function totals(data) {
  const volume = Number(data.volume);
  const rounded = n => String(Math.round((n + Number.EPSILON) * 100) / 100);
  return {totalNonSubsidy:rounded(volume * Number(data.nonSubsidy)),totalSubsidy:rounded(volume * Number(data.subsidy)),paid:rounded(volume * Number(data.salePrice)),cash:rounded(volume * Number(data.salePrice))};
}
export function dateText(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value);
  return match ? `${match[3]}/${match[2]}/${match[1]} ${match[4]}:${match[5]}:${match[6] || '00'}` : value;
}
export function escapeHTML(value) { return String(value).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
export function receipt(data) {
  const d = Object.fromEntries(Object.entries(data).map(([k,v])=>[k,escapeHTML(v)]));
  const row = (label,value)=>`<div class="receipt-row"><span>${label}</span><span>:</span><span>${value}</span></div>`;
  return `<div class="receipt-logo"><svg role="img" aria-label="Logo Pertamina" viewBox="0 0 48 40"><path d="M17 0h15l8 12H25zM14 16h15L14 39H0zM32 16h15L32 39H17z" fill="currentColor"/></svg><b>PERTAMINA</b></div>
  <div class="receipt-center"><div class="station-code">${d.code}</div>${d.station}<br>${d.address}<br>Telp. ${d.phone}</div>
  <div class="receipt-between"><span>Shift: ${d.shift}</span><span>No. Trans: ${d.transaction}</span></div><div>Waktu: ${escapeHTML(dateText(data.time))}</div>
  <hr class="receipt-divider"><section>${row('Pulau/Pompa',d.pump)}${row('Operator',d.operator)}${row('Jenis BBM',d.fuel)}${row('Volume',`${Number(data.volume).toFixed(2)} liter`)}</section>
  <hr class="receipt-divider"><section><div>Informasi Harga BBM (Rp/liter)</div>${row('Harga Non Subsidi',money(data.nonSubsidy))}${row('Subsidi Pemerintah',money(data.subsidy))}${row('Harga Jual',money(data.salePrice))}</section>
  <hr class="receipt-divider"><section><div>Total Penjualan (Rp)</div>${row('Tanpa Subsidi',money(data.totalNonSubsidy))}${row('Subsidi Pemerintah',money(data.totalSubsidy))}${row('Dibayar Konsumen',money(data.paid))}</section>
  <hr class="receipt-divider"><section>CASH<div class="cash-total">${money(data.cash)}</div></section><hr class="receipt-divider"><div>No. Plat : ${d.plate}</div>
  <footer class="receipt-center">Anda mendapat subsidi dari<br>Pemerintah sebesar Rp ${money(data.totalSubsidy)}<br>(Perhitungan Subsidi Kuantitatif<br>atau Estimasi). Gunakan BBM<br>Subsidi secara bijak.<br>TERIMA KASIH<br>ATAS KUNJUNGAN<br>KE SPBU KAMI</footer>`;
}
