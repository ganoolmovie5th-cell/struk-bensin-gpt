const form=document.querySelector('#login-form');
const message=document.querySelector('#message');
document.querySelector('#toggle-password').addEventListener('click',event=>{
 const password=form.elements.password;
 password.type=password.type==='password'?'text':'password';
 event.currentTarget.textContent=password.type==='password'?'Lihat':'Tutup';
 event.currentTarget.setAttribute('aria-label',password.type==='password'?'Tampilkan password':'Sembunyikan password');
});
form.addEventListener('submit',async event=>{
 event.preventDefault();
 const button=form.querySelector('[type=submit]');
 button.disabled=true;button.textContent='Memverifikasi…';form.setAttribute('aria-busy','true');message.textContent='';
 try {
  const response=await fetch('/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form)))});
  const data=await response.json();
  if(!response.ok)throw new Error(data.error || 'Login gagal. Coba kembali.');
  location.assign('/editor');
 }catch(error){message.textContent=error.message==='Failed to fetch'?'Koneksi terputus. Periksa jaringan dan coba lagi.':error.message;}
 finally{button.disabled=false;button.textContent='Masuk ke workspace ↗';form.removeAttribute('aria-busy');}
});
