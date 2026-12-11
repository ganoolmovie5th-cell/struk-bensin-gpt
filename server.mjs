import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import handler from './api/index.mjs';
const root=resolve('public');
const types={'.ttf':'font/ttf','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon','.webmanifest':'application/manifest+json'};
createServer(async(req,res)=>{
 try {
  const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const file=resolve(root,'.'+path);
  if((req.method==='GET'||req.method==='HEAD') && file.startsWith(root+sep) && types[extname(file)]) {
   try {const data=await readFile(file);res.setHeader('Content-Type',types[extname(file)]);res.setHeader('X-Content-Type-Options','nosniff');return res.end(req.method==='HEAD'?undefined:data);}catch(error){if(error.code!=='ENOENT')throw error;}
  }
  await handler(req,res);
 }catch{res.statusCode=500;res.end('Terjadi kesalahan server. Silakan coba kembali.');}
}).listen(process.env.PORT||3000,()=>console.log(`Struk Bensin running at http://localhost:${process.env.PORT||3000}`));
