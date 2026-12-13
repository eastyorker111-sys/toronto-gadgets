// Browser-side password stretching for TG Networking (see app/lib/supplier-server.ts).
// The plain password never leaves the browser; only the scrypt-derived key is sent.
import {scryptAsync} from '@noble/hashes/scrypt.js';
const hex=(b:Uint8Array)=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
const base64url=(b:Uint8Array)=>btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
export async function protectPassword(payload:Record<string,unknown>):Promise<Record<string,unknown>> {
  const {password,...rest}=payload;
  if(rest.profile&&typeof rest.profile==='object'){const {password:_p,...profile}=rest.profile as Record<string,unknown>;rest.profile=profile;}
  const action=String(payload.action);
  if(!['register','recover','login','resend-activation'].includes(action)) return rest;
  if(typeof password!=='string'||password.length<12||password.length>128) throw new Error('Use a password between 12 and 128 characters.');
  let salt:string;
  if(action==='register'||action==='recover') salt=base64url(crypto.getRandomValues(new Uint8Array(32)));
  else {
    const r=await fetch('/api/suppliers',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'salt',email:payload.email})});
    const d=await r.json(); if(!r.ok||typeof d.salt!=='string') throw new Error(d.error||'Unable to sign in right now.');
    salt=d.salt;
  }
  const key=await scryptAsync(password,salt,{N:131072,r:8,p:1,dkLen:64,maxmem:256*1024*1024});
  return {...rest,passwordKey:hex(key),passwordSalt:salt};
}
