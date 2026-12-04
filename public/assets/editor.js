import {groups,defaults,receipt,totals,escapeHTML} from './model.js';
const form=document.querySelector('#receipt-form');
const preview=document.querySelector('#receipt');
const message=document.querySelector('#editor-message');
const numberKeys=groups.flatMap(([,fields])=>fields.filter(([, ,type])=>type==='number').map(([key])=>key));
form.innerHTML=groups.map(([name,fields],index)=>`<fieldset><legend><span class="section-number">0${index+1}</span>${name}</legend><div class="field-grid">${fields.map(([key,label,type,value])=>`<div class="field ${['address','station','time'].includes(key)?'full':''}"><label for="${key}">${label}</label><input id="${key}" name="${key}" type="${type}" value="${escapeHTML(value)}" ${type==='number'?'min="0" max="999999999" step="0.01" inputmode="decimal"':type==='datetime-local'?'step="1"':'maxlength="100"'} required ${key==='fuel'?'list="fuel-options"':''}></div>`).join('')}</div>${index===3?'<button class="calculate" id="calculate" type="button">↻ Hitung total dari volume × harga</button><p class="field-hint">Nominal tetap bisa diubah manual setelah dihitung.</p>':''}</fieldset>`).join('')+'<datalist id="fuel-options"><option value="PERTALITE"><option value="PERTAMAX"><option value="PERTAMAX TURBO"><option value="DEXLITE"><option value="PERTAMINA DEX"><option value="BIO SOLAR"></datalist>';
const data=()=>Object.fromEntries(new FormData(form));
const render=()=>{preview.innerHTML=receipt(data());};
form.addEventListener('input',render);form.addEventListener('submit',event=>event.preventDefault());
document.querySelector('#calculate').addEventListener('click',()=>{
 if(!['volume','nonSubsidy','subsidy','salePrice'].every(key=>form.elements[key].reportValidity()))return;
 const values=totals(data());
 if(Object.values(values).some(v=>Number(v)>999999999)){message.textContent='Total melebihi batas 999.999.999. Periksa volume dan harga.';return;}
 for(const [key,value] of Object.entries(values))form.elements[key].value=value;
 render();message.textContent='Total dan cash dihitung ulang. Anda tetap bisa mengedit nominal.';
});
const printStyle=document.createElement('style');document.head.append(printStyle);
function paperSettings(){
 const paper=document.querySelector('#paper').value;
 preview.style.width=`${paper}mm`;preview.style.fontSize=`${document.querySelector('#font-size').value}px`;
 printStyle.textContent=`@media print { @page { size: ${paper}mm ${Math.ceil(preview.getBoundingClientRect().height * 25.4 / 96) + 2}mm; margin: 0; } html,body {width:${paper}mm!important;} .receipt {width:${paper}mm!important;} }`;
 document.querySelector('.print-help strong').textContent=`Siap untuk printer thermal ${paper} mm`;
}
document.querySelector('#paper').addEventListener('change',paperSettings);document.querySelector('#font-size').addEventListener('change',paperSettings);
async function printReceipt(){
 if(!form.reportValidity())return;
 if(numberKeys.some(key=>!Number.isFinite(Number(form.elements[key].value)))){message.textContent='Periksa nominal transaksi.';return;}
 const buttons=[document.querySelector('#print'),document.querySelector('#print-top')];buttons.forEach(b=>b.disabled=true);message.textContent='Menyiapkan cetak…';
 try {
  const response=await fetch('/api/session');
  if(response.status===401){location.assign('/');return;}
  if(!response.ok)throw new Error('Sesi tidak dapat diperiksa. Coba kembali.');
  await document.fonts.ready;paperSettings();window.print();message.textContent='Dialog cetak telah dibuka.';
 }catch(error){message.textContent=error.message;}
 finally{buttons.forEach(b=>b.disabled=false);}
}
document.querySelector('#print').addEventListener('click',printReceipt);document.querySelector('#print-top').addEventListener('click',printReceipt);
const dialog=document.querySelector('#reset-dialog');
document.querySelector('#reset').addEventListener('click',()=>dialog.showModal());
document.querySelector('#cancel-reset').addEventListener('click',()=>dialog.close());
document.querySelector('#confirm-reset').addEventListener('click',()=>{for(const [key,value] of Object.entries(defaults))form.elements[key].value=value;render();dialog.close();message.textContent='Data contoh dikembalikan.';});
document.querySelector('#logout').addEventListener('click',async event=>{
 const button=event.currentTarget;button.disabled=true;button.textContent='Keluar…';
 try{const response=await fetch('/api/logout',{method:'POST'});if(!response.ok)throw new Error('Gagal keluar. Coba lagi.');location.replace('/');}
 catch(error){message.textContent=error.message;button.disabled=false;button.textContent='Keluar ↗';}
});
window.addEventListener('pageshow',async event=>{if(event.persisted){try{const res=await fetch('/api/session');if(!res.ok)location.replace('/');}catch{location.replace('/');}}});
window.addEventListener('beforeprint',paperSettings);
render();paperSettings();
