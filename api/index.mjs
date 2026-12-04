import { configured, credentials, token, session, duration } from '../lib/auth.mjs';
import { login, editor, privacy, notFound } from '../lib/pages.mjs';
const attempts = new Map();
export default async function handler(req,res) {
 const url = new URL(req.url,'http://localhost');
 const path = url.searchParams.get('route') || url.pathname;
 res.setHeader('Cache-Control','no-store');
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('X-Frame-Options','DENY');
 res.setHeader('Referrer-Policy','same-origin');
 res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
 const send = (status,body,type='text/html; charset=utf-8')=>{res.statusCode=status;res.setHeader('Content-Type',type);res.end(body);};
 const json = (status,data)=>send(status,JSON.stringify(data),'application/json');
 const redirect = destination=>{res.statusCode=303;res.setHeader('Location',destination);res.end();};
 const cookie = (value,age)=>res.setHeader('Set-Cookie',`session=${value}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${age}${process.env.VERCEL || process.env.NODE_ENV==='production'?'; Secure':''}`);
 if (req.method==='POST') {
  const allowedOrigins = new Set(['https://struk-bensin.web.id', 'https://www.struk-bensin.web.id']);
  if (process.env.SITE_URL) allowedOrigins.add(process.env.SITE_URL.replace(/\/+$/, ''));
  if (process.env.VERCEL_URL) allowedOrigins.add(`https://${process.env.VERCEL_URL}`);
  if (!process.env.VERCEL && process.env.NODE_ENV!=='production') allowedOrigins.add(`http://localhost:${process.env.PORT || 3000}`);
  if (!allowedOrigins.has(req.headers.origin)) return json(403,{error:'Permintaan ditolak. Muat ulang halaman dari domain resmi.'});
  if (path==='/api/logout') {cookie('',0);return json(200,{ok:true});}
  if (path!=='/api/login') return json(404,{error:'Endpoint tidak ditemukan.'});
  if (!configured()) return json(503,{error:'Login belum dikonfigurasi. Administrator perlu mengatur environment variable di server.'});
  // shortcut: batas percobaan per instance, gunakan Vercel Firewall rate limit untuk perlindungan lintas instance.
  const ip = process.env.VERCEL ? (req.headers['x-vercel-forwarded-for'] || req.socket?.remoteAddress || 'unknown') : (req.socket?.remoteAddress || 'local');
  const now=Date.now();
  for (const [key,value] of attempts) if(value.until<=now) attempts.delete(key);
  const record=attempts.get(ip) || {count:0,until:now+15*60*1000};
  if(record.count>=5) {res.setHeader('Retry-After',String(Math.ceil((record.until-now)/1000)));return json(429,{error:'Terlalu banyak percobaan. Coba lagi dalam 15 menit.'});}
  if(attempts.size>=10000 && !attempts.has(ip)) return json(429,{error:'Server sedang sibuk. Coba kembali nanti.'});
  let body;
  try {
   if (!req.headers['content-type']?.includes('application/json')) return json(415,{error:'Format permintaan tidak didukung.'});
   if (req.body!==undefined) body=typeof req.body==='string'?JSON.parse(req.body):req.body;
   else {let raw='';for await(const chunk of req){raw+=chunk;if(Buffer.byteLength(raw)>4096)return json(413,{error:'Permintaan terlalu besar.'});} body=JSON.parse(raw);}
   if(!body || typeof body!=='object' || JSON.stringify(body).length>4096) return json(400,{error:'Data login tidak valid.'});
  } catch {return json(400,{error:'Data login tidak valid.'});}
  record.count++;attempts.set(ip,record);
  if(!credentials(body.username,body.password)) return json(401,{error:'Username atau password salah.'});
  attempts.delete(ip);cookie(token(),duration);return json(200,{ok:true});
 }
 if(req.method!=='GET' && req.method!=='HEAD') {res.setHeader('Allow','GET, HEAD, POST');return send(405,'Method not allowed','text/plain');}
 if(path==='/api/session') return json(session(req)?200:401,{authenticated:session(req)});
 if(path==='/') return session(req)?redirect('/editor'):send(200,login());
 if(path==='/editor') return session(req)?send(200,editor()):redirect('/');
 if(path==='/privacy-policy') return send(200,privacy());
 if(path==='/robots.txt') return send(200,'User-agent: *\nAllow: /\nDisallow: /editor\nDisallow: /api/\nSitemap: https://struk-bensin.web.id/sitemap.xml\n','text/plain');
 if(path==='/sitemap.xml') return send(200,'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://struk-bensin.web.id/</loc></url><url><loc>https://struk-bensin.web.id/privacy-policy</loc></url></urlset>','application/xml');
 return send(404,notFound());
}
