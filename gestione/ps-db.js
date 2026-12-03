/* Pop Stop – collegamento dell'app gestionale al server (Supabase).
   Offre all'app lo stesso "db" di prima (doc/collection/onSnapshot/set/update/delete),
   con accesso via email (link magico) e ruoli admin / collaboratore. */
(function(){
  const URL_SB="https://zxuylcmizwoirkgsoffj.supabase.co";
  const ANON="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp4dXlsY21pendvaXJrZ3NvZmZqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU5MDQ4MzEsImV4cCI6MjExMTQ4MDgzMX0.evc4OfGM_TeqE3DuMaS7bglyJBtOhQku4b9UAHbnPSI";
  let sb=null, pronto=null, ruolo=null, utente=null;
  const css=`#psl{position:fixed;inset:0;z-index:99999;background:#0b3d45;display:flex;align-items:center;justify-content:center;font-family:system-ui,sans-serif;padding:20px}
#psl .b{background:#fff;border-radius:22px;padding:26px 22px;max-width:380px;width:100%;box-shadow:0 20px 60px rgba(0,0,0,.35);text-align:center}
#psl h1{font-size:22px;margin:6px 0 4px;color:#0b3d45}#psl p{color:#456;font-size:14px;margin:6px 0 16px}
#psl input{width:100%;box-sizing:border-box;font-size:17px;padding:14px;border:2px solid #cfe3e6;border-radius:14px;margin-bottom:10px}
#psl button{width:100%;font-size:17px;font-weight:800;padding:14px;border:0;border-radius:14px;background:#19b5a8;color:#fff;cursor:pointer}
#psl .ok{color:#127a4b;font-weight:700}#psl .err{color:#b3261e;font-weight:700}
#psadm{position:fixed;right:12px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:9000;width:46px;height:46px;border-radius:50%;border:0;background:#0b3d45;color:#fff;font-size:20px;box-shadow:0 6px 18px rgba(0,0,0,.3);cursor:pointer}
#psdlg{position:fixed;inset:0;z-index:99998;background:rgba(0,0,0,.5);display:flex;align-items:flex-end;justify-content:center;font-family:system-ui,sans-serif}
#psdlg .b{background:#fff;width:100%;max-width:520px;max-height:88vh;overflow:auto;border-radius:22px 22px 0 0;padding:20px 18px calc(20px + env(safe-area-inset-bottom))}
#psdlg h2{margin:4px 0 10px;font-size:19px;color:#0b3d45}#psdlg h3{margin:18px 0 8px;font-size:15px;color:#0b3d45}
#psdlg .r{display:flex;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid #eef4f5;font-size:14px}#psdlg .r span{flex:1;min-width:0;overflow-wrap:anywhere}
#psdlg input,#psdlg select{font-size:15px;padding:10px;border:2px solid #cfe3e6;border-radius:12px}#psdlg input{flex:1;min-width:0}
#psdlg button{font-size:14px;font-weight:800;padding:10px 12px;border:0;border-radius:12px;background:#19b5a8;color:#fff;cursor:pointer}
#psdlg button.x{background:#eef4f5;color:#0b3d45}#psdlg small{color:#678}
#psfat{position:fixed;right:12px;bottom:calc(140px + env(safe-area-inset-bottom));z-index:9000;width:46px;height:46px;border-radius:50%;border:0;background:#0b3d45;color:#fff;font-size:20px;box-shadow:0 6px 18px rgba(0,0,0,.3);cursor:pointer}
#psfat i{position:absolute;top:-4px;right:-4px;background:#e5484d;color:#fff;font-style:normal;font-size:11px;font-weight:800;min-width:18px;height:18px;line-height:18px;border-radius:9px;padding:0 4px}
#psdlg .f{border:1px solid #e3eef0;border-radius:14px;padding:10px;margin:8px 0}#psdlg .f .r{border:0;padding:4px 0}
#psdlg .f input[type=number]{flex:0 0 74px}
#pscor{position:fixed;right:12px;bottom:calc(196px + env(safe-area-inset-bottom));z-index:9000;width:46px;height:46px;border-radius:50%;border:0;background:#0b3d45;color:#fff;font-size:20px;box-shadow:0 6px 18px rgba(0,0,0,.3);cursor:pointer}
#psdlg table{width:100%;border-collapse:collapse;font-size:14px;margin:6px 0}#psdlg td,#psdlg th{padding:6px 4px;border-bottom:1px solid #eef4f5;text-align:right}#psdlg td:first-child,#psdlg th:first-child{text-align:left}
#psspe{position:fixed;right:12px;bottom:calc(252px + env(safe-area-inset-bottom));z-index:9000;width:46px;height:46px;border-radius:50%;border:0;background:#0b3d45;color:#fff;font-size:20px;box-shadow:0 6px 18px rgba(0,0,0,.3);cursor:pointer}
#psdlg.reg .b{max-width:820px;max-height:94vh}
#psdlg .kpi{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0}#psdlg .kpi div{background:#f2f8f9;border-radius:14px;padding:10px;text-align:center}#psdlg .kpi b{display:block;font-size:19px;color:#0b3d45}#psdlg .kpi small{font-size:12px}
#psdlg .tabs{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}#psdlg .tabs button{background:#eef4f5;color:#0b3d45;font-size:13px;padding:8px 10px}#psdlg .tabs button.on{background:#0b3d45;color:#fff}
#psdlg .sp{display:flex;gap:6px;align-items:center;padding:8px 0;border-bottom:1px solid #eef4f5;font-size:13px;flex-wrap:wrap}#psdlg .sp>span{flex:1 1 200px;min-width:0;overflow-wrap:anywhere}#psdlg .sp select{font-size:12px;padding:6px;border-radius:10px}
#psdlg .neg{color:#b3261e}#psdlg .pos{color:#127a4b}#psdlg .scroll{overflow-x:auto}
#psdlg .tot{font-size:22px;font-weight:800;color:#0b3d45}
#pscon{position:fixed;right:12px;bottom:calc(308px + env(safe-area-inset-bottom));z-index:9000;width:46px;height:46px;border-radius:50%;border:0;background:#0b3d45;color:#fff;font-size:20px;box-shadow:0 6px 18px rgba(0,0,0,.3);cursor:pointer}#psdlg .mac{border:1px solid #e3eef0;border-radius:14px;padding:10px 12px;margin:10px 0}`;
  function stile(){ if(document.getElementById('pscss')) return; const s=document.createElement('style'); s.id='pscss'; s.textContent=css; document.head.appendChild(s); }

  async function carica(){
    if(!window.supabase){ await new Promise((ok,ko)=>{ const s=document.createElement('script'); s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js'; s.onload=ok; s.onerror=ko; document.head.appendChild(s); }); }
    sb=window.supabase.createClient(URL_SB,ANON,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
    window.PS_SB=sb;
  }

  function login(){
    return new Promise(res=>{
      stile(); const d=document.createElement('div'); d.id='psl';
      d.innerHTML=`<div class="b"><div style="font-size:44px">🍿</div><h1>Pop Stop · Gestionale</h1><p>Scrivi la tua email: ti mandiamo un link per entrare, senza password.</p>
        <input id="psle" type="email" inputmode="email" autocomplete="email" placeholder="la-tua@email.it"><button id="pslb">Mandami il link</button><p id="pslm"></p></div>`;
      document.body.appendChild(d);
      const m=d.querySelector('#pslm'), e=d.querySelector('#psle');
      try{ e.value=localStorage.getItem('ps-email')||''; }catch(_){}
      d.querySelector('#pslb').onclick=async()=>{
        const em=e.value.trim().toLowerCase(); if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){ m.className='err'; m.textContent='Email non valida'; return; }
        try{ localStorage.setItem('ps-email',em); }catch(_){}
        m.className=''; m.textContent='Invio…';
        const {error}=await sb.auth.signInWithOtp({email:em,options:{emailRedirectTo:location.origin+location.pathname,shouldCreateUser:true}});
        if(error){ m.className='err'; m.textContent='Non riuscito: '+error.message; return; }
        m.className='ok'; m.textContent='✅ Controlla la posta e apri il link da questo telefono.';
      };
      sb.auth.onAuthStateChange((ev,s)=>{ if(s&&s.user){ d.remove(); res(s.user); } });
    });
  }

  async function profilo(){
    const {data}=await sb.from('utenti').select('ruolo,nome,email').eq('user_id',utente.id).maybeSingle();
    ruolo=data?data.ruolo:null;
    if(!ruolo){ stile(); const d=document.createElement('div'); d.id='psl';
      d.innerHTML=`<div class="b"><div style="font-size:44px">🔒</div><h1>Accesso non autorizzato</h1><p>L'email <b>${utente.email}</b> non è tra quelle abilitate. Chiedi ad Andrea di aggiungerla, poi riapri l'app.</p><button id="psout">Esci</button></div>`;
      document.body.appendChild(d); d.querySelector('#psout').onclick=async()=>{ await sb.auth.signOut(); location.reload(); };
      return false; }
    document.documentElement.dataset.ruolo=ruolo; return true;
  }

  // ---------- "db" compatibile con l'app ----------
  function creaDb(){
    const docSubs={}, colSubs={}, cache={};
    const snapDoc=(p)=>({exists:cache[p]!==undefined, id:p.split('/')[1], data:()=>cache[p]});
    const snapCol=(c)=>({docs:Object.keys(cache).filter(p=>p.split('/')[0]===c&&cache[p]!==undefined).map(p=>({id:p.split('/')[1],exists:true,data:()=>cache[p]}))});
    const avvisa=(p)=>{ (docSubs[p]||[]).forEach(f=>{try{f(snapDoc(p))}catch(_){}}); const c=p.split('/')[0]; (colSubs[c]||[]).forEach(f=>{try{f(snapCol(c))}catch(_){}}); };
    sb.channel('docs-rt').on('postgres_changes',{event:'*',schema:'public',table:'docs'},pl=>{
      const p=(pl.new&&pl.new.path)||(pl.old&&pl.old.path); if(!p) return;
      if(pl.eventType==='DELETE') delete cache[p]; else cache[p]=pl.new.data; avvisa(p);
    }).subscribe();
    async function leggiDoc(p){ const {data,error}=await sb.from('docs').select('data').eq('path',p).maybeSingle(); if(error) throw error; if(data) cache[p]=data.data; else delete cache[p]; }
    async function leggiCol(c){ let da=0; for(;;){ const {data,error}=await sb.from('docs').select('path,data').eq('coll',c).range(da,da+999); if(error) throw error; data.forEach(r=>cache[r.path]=r.data); if(data.length<1000) break; da+=1000; } }
    function doc(p){ return {
      id:p.split('/')[1],
      onSnapshot(cb,err){ (docSubs[p]=docSubs[p]||[]).push(cb); leggiDoc(p).then(()=>cb(snapDoc(p)),e=>err&&err(e)); return ()=>{ docSubs[p]=(docSubs[p]||[]).filter(f=>f!==cb); }; },
      async get(){ await leggiDoc(p); return snapDoc(p); },
      async set(d){ const {error}=await sb.from('docs').upsert({path:p,data:d}); if(error) throw error; cache[p]=d; avvisa(p); },
      async update(d){ const {data,error}=await sb.rpc('docs_merge',{p,d}); if(error) throw error; cache[p]=data; avvisa(p); },
      async delete(){ const {error}=await sb.from('docs').delete().eq('path',p); if(error) throw error; delete cache[p]; avvisa(p); }
    }; }
    return {
      doc,
      collection(c){ return { doc:(id)=>doc(c+'/'+id),
        onSnapshot(cb,err){ (colSubs[c]=colSubs[c]||[]).push(cb); leggiCol(c).then(()=>cb(snapCol(c)),e=>err&&err(e)); return ()=>{ colSubs[c]=(colSubs[c]||[]).filter(f=>f!==cb); }; },
        async get(){ await leggiCol(c); return snapCol(c); } }; }
    };
  }

  // ---------- pannello di Andrea: collaboratori e importazione ----------
  async function pannello(){
    stile(); const d=document.createElement('div'); d.id='psdlg';
    const {data:ut}=await sb.from('utenti').select('email,nome,ruolo').order('creato');
    const {data:inv}=await sb.from('inviti').select('email,nome,ruolo').order('email');
    const {data:st}=await sb.from('docs').select('data,updated_at').eq('path','vendite/cursore').maybeSingle();
    const rig=(x,att)=>`<div class="r"><span><b>${x.nome||''}</b> ${x.email}<br><small>${x.ruolo==='admin'?'👑 vede tutto':'🧺 stock e carichi'}${att?' · non è ancora entrato':''}</small></span>${x.email===utente.email?'':`<button class="x" data-del="${x.email}">Togli</button>`}</div>`;
    const entrati=new Set((ut||[]).map(x=>x.email));
    d.innerHTML=`<div class="b"><h2>👥 Gestionale</h2>
      <small>Ultima sincronizzazione con Vado: ${st&&st.updated_at?new Date(st.updated_at).toLocaleString('it-IT'):'—'}</small>
      <h3>Chi può entrare</h3>${(inv||[]).map(x=>rig(x,!entrati.has(x.email))).join('')}
      <h3>Aggiungi un collaboratore</h3>
      <div class="r"><input id="psie" type="email" placeholder="email"><select id="psir"><option value="staff">🧺 Collaboratore</option><option value="admin">👑 Come me</option></select></div>
      <div class="r"><input id="psin" placeholder="nome (facoltativo)"><button id="psia">Aggiungi</button></div>
      <h3>Dati</h3>
      <div class="r"><span>Importa il backup del vecchio gestionale (file .json)</span><input id="psif" type="file" accept=".json,application/json" style="display:none"><button id="psib">Importa</button></div>
      <p id="psmsg"></p>
      <div class="r"><span></span><button class="x" id="psout">Esci</button><button class="x" id="psch">Chiudi</button></div></div>`;
    document.body.appendChild(d);
    const msg=t=>d.querySelector('#psmsg').textContent=t;
    d.onclick=e=>{ if(e.target===d) d.remove(); };
    d.querySelector('#psch').onclick=()=>d.remove();
    d.querySelector('#psout').onclick=async()=>{ await sb.auth.signOut(); location.reload(); };
    d.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{ if(!confirm('Togliere l\'accesso a '+b.dataset.del+'?')) return; await sb.from('inviti').delete().eq('email',b.dataset.del); await sb.from('utenti').delete().eq('email',b.dataset.del); d.remove(); pannello(); });
    d.querySelector('#psia').onclick=async()=>{ const em=d.querySelector('#psie').value.trim().toLowerCase(); if(!em.includes('@')) return msg('Email non valida');
      const {error}=await sb.from('inviti').upsert({email:em,ruolo:d.querySelector('#psir').value,nome:d.querySelector('#psin').value.trim()||null});
      if(error) return msg('Non salvato: '+error.message); d.remove(); pannello(); };
    d.querySelector('#psib').onclick=()=>d.querySelector('#psif').click();
    d.querySelector('#psif').onchange=async e=>{ const f=e.target.files[0]; if(!f) return; msg('Importazione…');
      try{ const j=JSON.parse(await f.text()); const righe=Object.entries(j.docs||j).filter(([p])=>/^[A-Za-z0-9_\-]+\/[A-Za-z0-9_\-\.:]+$/.test(p)).map(([path,data])=>({path,data}));
        // non sovrascrivere i dati che ora arrivano da Vado in automatico
        const auto=/^(stock\/(current|macchine)|prezzi\/macchina|vendite\/cursore|allarmi\/vado)$/;
        const da=righe.filter(r=>!auto.test(r.path)); let n=0;
        for(let i=0;i<da.length;i+=200){ const {error}=await sb.from('docs').upsert(da.slice(i,i+200),{onConflict:'path',ignoreDuplicates:!!j.soloNuovi}); if(error) throw error; n+=Math.min(200,da.length-i); msg('Importati '+n+' di '+da.length+'…'); }
        msg('✅ Importati '+n+' documenti. Ricarico…'); setTimeout(()=>location.reload(),1200);
      }catch(err){ msg('Errore: '+(err.message||err)); } };
  }

  // 🧾 righe di fattura che il server non ha saputo abbinare da solo
  const esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  async function leggi(p){ const {data}=await sb.from('docs').select('data').eq('path',p).maybeSingle(); return data?data.data:null; }
  async function contaFatture(){ const q=await leggi('fatture/da-abbinare'); const n=(q&&q.items||[]).length; const b=document.getElementById('psfat'); if(b) b.innerHTML='🧾'+(n?`<i>${n}</i>`:''); return n; }
  async function fatture(){
    stile(); const d=document.createElement('div'); d.id='psdlg';
    const [q,reg,stk,cst,ug]=await Promise.all(['fatture/da-abbinare','fatture/regole','stock/current','costi/current','fatture/ultimo_giro'].map(leggi));
    const items=(q&&q.items)||[];
    const nomi=[...new Set([...((stk&&stk.items)||[]).map(x=>x.n||x.name),...((cst&&cst.items)||[]).map(x=>x.n)].filter(Boolean))].sort((a,b)=>a.localeCompare(b,'it'));
    const gruppi={}; items.forEach(x=>(gruppi[x.k]=gruppi[x.k]||[]).push(x));
    d.innerHTML=`<div class="b"><h2>🧾 Fatture da abbinare</h2>
      <small>Ultima lettura di Fatture in Cloud: ${ug&&ug.ts?new Date(ug.ts).toLocaleString('it-IT')+(ug.ok?' ✅':' ⚠️ '+esc(ug.errore)):'—'}</small>
      <p style="font-size:13px;color:#456">Per ogni riga scegli il prodotto delle macchine e quanti pezzi vendibili ci sono in <b>1</b> unità della fattura (es. cartone da 24 → 24). Lo imposti una volta sola: dalle prossime fatture lo fa da solo.</p>
      <datalist id="psnomi">${nomi.map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
      ${Object.entries(gruppi).map(([k,g],i)=>{ const x=g[0]; const tot=g.reduce((a,y)=>a+Number(y.qta||0),0);
        return `<div class="f" data-k="${esc(k)}"><div class="r"><span><b>${esc(x.descrizione)}</b><br><small>${esc(x.fornitore)} · ${g.map(y=>esc(y.fattura.split(' ').slice(1).join(' '))).join(', ')} · qtà ${tot} · € ${Number(x.totale).toFixed(2)} (IVA ${x.iva}%)</small></span></div>
        <div class="r"><input list="psnomi" placeholder="prodotto" value="${esc(x.proposta||'')}"><input type="number" min="1" step="1" placeholder="pz" value="${x.pezziProposti||''}"></div>
        <div class="r"><span></span><button class="x" data-no>Non è merce</button><button data-ok>Salva</button></div></div>`; }).join('')||'<p>✅ Niente da abbinare.</p>'}
      <p id="psmsg"></p>
      <div class="r"><span></span><button class="x" id="psrun">Leggi le fatture ora</button><button class="x" id="psch">Chiudi</button></div></div>`;
    document.body.appendChild(d);
    const msg=t=>d.querySelector('#psmsg').textContent=t;
    d.onclick=e=>{ if(e.target===d) d.remove(); };
    d.querySelector('#psch').onclick=()=>d.remove();
    async function salva(k,regola){
      const r=(await leggi('fatture/regole'))||{items:{}}; r.items=r.items||{}; r.items[k]={...regola,da:'Andrea',ts:new Date().toISOString()};
      const cq=(await leggi('fatture/da-abbinare'))||{items:[]}; cq.items=(cq.items||[]).filter(x=>x.k!==k);
      const a=await sb.from('docs').upsert({path:'fatture/regole',data:r}); const b=await sb.from('docs').upsert({path:'fatture/da-abbinare',data:cq});
      if(a.error||b.error) return msg('Non salvato: '+((a.error||b.error).message));
      d.querySelector(`[data-k="${CSS.escape(k)}"]`).remove(); msg('Salvato: verrà applicato alla prossima lettura.'); contaFatture();
    }
    d.querySelectorAll('.f').forEach(f=>{ const k=f.dataset.k; const [p,x]=f.querySelectorAll('input');
      f.querySelector('[data-no]').onclick=()=>salva(k,{ignora:true});
      f.querySelector('[data-ok]').onclick=()=>{ const n=p.value.trim(), pz=parseInt(x.value,10); if(!n) return msg('Scegli il prodotto'); if(!(pz>0)) return msg('Indica i pezzi per unità'); salva(k,{p:n,x:pz}); }; });
    d.querySelector('#psrun').onclick=async()=>{ msg('Lettura in corso… (fino a 1 minuto)');
      try{ const {data:{session}}=await sb.auth.getSession(); const r=await fetch(URL_SB+'/functions/v1/sync-fatture',{method:'POST',headers:{Authorization:'Bearer '+session.access_token,apikey:ANON}}); const j=await r.json(); d.remove(); await fatture(); document.querySelector('#psdlg #psmsg').textContent=(j.log||[]).join(' · ')||j.errore||''; contaFatture(); }
      catch(err){ msg('Errore: '+(err.message||err)); } };
  }

  // 🧮 corrispettivi: incasso per macchina dal giorno dopo l'ultimo invio, diviso per IVA
  const eu=n=>'€ '+Number(n||0).toFixed(2).replace('.',',');
  const gg=d=>d.slice(8,10)+'/'+d.slice(5,7)+'/'+d.slice(0,4);
  const oggiR=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome'}).format(new Date());
  const dopo=d=>{const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+1);return x.toISOString().slice(0,10);};
  async function corrispettivi(){
    stile(); const d=document.createElement('div'); d.id='psdlg';
    const st=(await leggi('corrispettivi/stato'))||{ultimoInvio:null,invii:[]};
    const da=st.ultimoInvio?dopo(st.ultimoInvio):'2026-09-01', a=oggiR();
    const {data:righe}=await sb.from('docs').select('path,data').eq('coll','corrispettivi').gte('path','corrispettivi/g-'+da).lte('path','corrispettivi/g-'+a).order('path');
    const POS={TCN41:'1ª da sinistra',TCN42:'2ª da sinistra',TCN43:'2ª da destra',TCN44:'1ª da destra'};
    const M={}; let agg=''; const giorni=[];
    for(const r of righe||[]){ if(!/^corrispettivi\/g-/.test(r.path)) continue; const g=r.path.slice(16); let t=0;
      for(const [m,v] of Object.entries(r.data.macchine||{})){ const x=M[m]=M[m]||{euro:0,pezzi:0,iva:{},contante:0,noContante:0}; x.euro+=v.euro; x.pezzi+=v.pezzi; x.contante+=v.contante||0; x.noContante+=v.noContante||0; t+=v.euro; for(const [al,e] of Object.entries(v.iva||{})) x.iva[al]=(x.iva[al]||0)+e; }
      giorni.push([g,t]); if(r.data.aggiornato>agg) agg=r.data.aggiornato; }
    const tot=Object.values(M).reduce((s,x)=>s+x.euro,0);
    const scorp=(lordo,al)=>{const imp=lordo/(1+al/100);return [imp,lordo-imp];};
    const scad=st.ultimoInvio?(()=>{const x=new Date(st.ultimoInvio+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+60);return x.toISOString().slice(0,10);})():null;
    const giorniMancanti=scad?Math.round((new Date(scad)-new Date(a))/864e5):null;
    d.innerHTML=`<div class="b"><h2>🧮 Corrispettivi</h2>
      <small>Ultimo invio all'Agenzia: <b>${st.ultimoInvio?gg(st.ultimoInvio):'—'}</b>${scad?` · prossimo invio entro il <b>${gg(scad)}</b> (${giorniMancanti} giorni)`:''}</small>
      <p style="font-size:13px;color:#456;margin:8px 0">Periodo da inviare: <b>dal ${gg(da)} a oggi ${gg(a)}</b>. Incassi delle macchine da Vado (IVA inclusa, senza delivery, senza vendite non erogate o rimborsate)${agg?', aggiornati alle '+new Date(agg).toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}):''}. Confrontali con la lettura di Vendinguard: fa fede la macchina.</p>
      <div class="tot">Totale ${eu(tot)}</div>
      <p style="font-size:13px;color:#456;margin:6px 0">In Vendinguard: <b>Rilevazione manuale → Tipo di dati: PARZIALE</b>, poi per ogni macchina copia le caselle qui sotto.</p>
      ${['TCN41','TCN42','TCN43','TCN44'].map(m=>{const x=M[m]||{euro:0,pezzi:0,iva:{},contante:0,noContante:0};const al=Object.keys(x.iva).sort();
        const vecchi=x.euro>0&&!x.contante&&!x.noContante;
        return `<div class="mac"><b>${m}</b> <small>${POS[m]}</small>
        <table><tr><td>VENDUTO</td><td><b>${eu(x.euro)}</b></td></tr>
        <tr><td>VEN. CONTANTE</td><td><b>${vecchi?'—':eu(x.contante)}</b></td></tr>
        <tr><td>VEN. NO CONT.</td><td><b>${vecchi?'—':eu(x.noContante)}</b></td></tr>
        <tr><td>IN CASSA <small>(contali tu: dovrebbero essere circa le vendite in contanti, meno il resto dato)</small></td><td>${vecchi?'—':'≈ '+eu(x.contante)}</td></tr>
        <tr><td>EROGAZIONI</td><td><b>${x.pezzi}</b></td></tr></table>
        <details><summary style="cursor:pointer;font-size:13px;color:#456">Divisione per IVA</summary><table><tr><th>IVA</th><th>Lordo</th><th>Imponibile</th><th>Imposta</th></tr>${al.map(k=>{const [i,t]=scorp(x.iva[k],+k);return `<tr><td>${k}%</td><td>${eu(x.iva[k])}</td><td>${eu(i)}</td><td>${eu(t)}</td></tr>`;}).join('')||'<tr><td colspan="4">nessuna vendita</td></tr>'}</table></details></div>`;}).join('')}
      <details><summary style="cursor:pointer;font-size:14px;color:#0b3d45">Incasso giorno per giorno</summary><table>${giorni.map(([g,t])=>`<tr><td>${gg(g)}</td><td>${eu(t)}</td></tr>`).join('')}</table></details>
      <h3>Quando hai fatto l'invio con Vendinguard</h3>
      <div class="r"><span>Data dell'invio</span><input id="psdinv" type="date" value="${a}" style="flex:0 0 auto"></div>
      <div class="r"><span><small>Il prossimo periodo partirà dal giorno dopo questa data.</small></span><button id="psinv">Segna come inviato</button></div>
      ${(st.invii||[]).length?`<h3>Invii registrati</h3>${st.invii.slice().reverse().map(x=>`<div class="r"><span>${gg(x.data)}${x.totale!=null?' · '+eu(x.totale):''}<br><small>${x.nota||''}</small></span></div>`).join('')}`:''}
      <p id="psmsg"></p><div class="r"><span></span><button class="x" id="psch">Chiudi</button></div></div>`;
    document.body.appendChild(d);
    d.onclick=e=>{ if(e.target===d) d.remove(); };
    d.querySelector('#psch').onclick=()=>d.remove();
    d.querySelector('#psinv').onclick=async()=>{ const dt=d.querySelector('#psdinv').value; if(!dt) return;
      if(!confirm('Segnare come inviati i corrispettivi fino al '+gg(dt)+'?')) return;
      const nuovo={...st,ultimoInvio:dt,invii:[...(st.invii||[]),{data:dt,da,totale:Math.round(tot*100)/100,perMacchina:Object.fromEntries(Object.entries(M).map(([m,x])=>[m,Math.round(x.euro*100)/100])),nota:'segnato da '+(utente.email||'')}]};
      const {error}=await sb.from('docs').upsert({path:'corrispettivi/stato',data:nuovo}); if(error){ d.querySelector('#psmsg').textContent='Non salvato: '+error.message; return; }
      d.remove(); corrispettivi(); };
  }

  // 📒 registro spese e incassi (solo Andrea): fatture passive da Fatture in Cloud + spese a mano + incassi Vado
  const ATT={h24:'🏪 Pop Stop h24',vecchio:'🏬 Negozio precedente',altro:'📦 Altre attività Enjoy Market',da:'❓ Da assegnare'};
  const CAT={merce:'🛒 Merce',macchine:'🎰 Macchine e Vado',affitto:'🏠 Affitto',utenze:'💡 Luce e utenze',telefono:'📶 Telefono e internet',vigilanza:'🚨 Vigilanza e allarme',pulizie:'🧹 Pulizie',assicurazione:'🛡️ Assicurazione',commercialista:'📑 Commercialista e consulenze',allestimento:'🔨 Lavori e allestimento',pubblicita:'📣 Pubblicità e grafica',software:'💻 Software',auto:'🚗 Auto e trasporti',tasse:'🏛️ Tasse e contributi',altro:'🧾 Altro'};
  const APERTURA='2026-09-10';
  function attAuto(x,rg){
    const a=(rg.doc||{})[x.id]; if(a&&a.att) return a.att;
    const f=(rg.fornitori||{})[x.forn]; if(f) return f;
    if(/h\s?24|pop\s?stop/i.test(x.descr||'')) return 'h24';
    const fissi=['merce','macchine','utenze','vigilanza','pulizie','affitto','telefono'];
    if(x.data>='2026-09-01'&&fissi.includes(x.cat)) return 'h24';
    if(x.data>='2025-11-01'&&x.data<'2026-09-01'&&['merce','macchine'].includes(x.cat)) return 'vecchio';
    return 'da';
  }
  const mese=d=>d.slice(0,7), MESI=['gen','feb','mar','apr','mag','giu','lug','ago','set','ott','nov','dic'];
  const nomeMese=m=>MESI[+m.slice(5,7)-1]+' '+m.slice(0,4);
  async function registro(stato){
    stato=stato||{att:'h24',vista:'mesi',cat:'',q:''};
    stile(); document.getElementById('psdlg')?.remove(); const d=document.createElement('div'); d.id='psdlg'; d.className='reg';
    d.innerHTML='<div class="b"><h2>📒 Spese e incassi</h2><p>Carico…</p></div>'; document.body.appendChild(d);
    const [fic,rg0,man0]=await Promise.all(['spese/fic','spese/assegna','spese/manuali'].map(leggi));
    const rg=rg0||{doc:{},fornitori:{}}; rg.doc=rg.doc||{}; rg.fornitori=rg.fornitori||{};
    const man=man0||{items:[]};
    let cor=[]; for(let da=0;;da+=1000){ const {data}=await sb.from('docs').select('path,data').eq('coll','corrispettivi').range(da,da+999); cor=cor.concat(data||[]); if(!data||data.length<1000) break; }
    // incassi per mese e attività
    const inc={}; const add=(att,m,k,e)=>{ const x=((inc[att]=inc[att]||{})[m]=inc[att][m]||{mac:0,del:0}); x[k]+=e; };
    for(const r of cor){ const g=r.path.match(/^corrispettivi\/([gd])-(\d{4}-\d{2}-\d{2})$/); if(!g) continue; const giorno=g[2], att=giorno>=APERTURA?'h24':'vecchio';
      if(g[1]==='g') for(const v of Object.values(r.data.macchine||{})) add(att,mese(giorno),'mac',Number(v.euro||0));
      else for(const v of Object.values(r.data.piattaforme||{})) add(att,mese(giorno),'del',Number(v.euro||0)); }
    // spese
    const tutte=[...((fic&&fic.items)||[]).map(x=>({...x,fonte:'fic'})), ...(man.items||[]).map(x=>({...x,fonte:'man'}))].map(x=>{
      const a=rg.doc[x.id]||{}; return {...x,cat:a.cat||x.cat||'altro',att:x.fonte==='man'?(x.att||'h24'):attAuto(x,rg)}; });
    const vis=x=>stato.att==='tutte'||x.att===stato.att;
    const sp=tutte.filter(vis);
    const daAss=tutte.filter(x=>x.att==='da');
    const attInc=stato.att==='tutte'?['h24','vecchio']:[stato.att];
    const mesi=new Set(); sp.forEach(x=>mesi.add(mese(x.data))); attInc.forEach(a=>Object.keys(inc[a]||{}).forEach(m=>mesi.add(m)));
    const righeM=[...mesi].sort().reverse().map(m=>{ let mac=0,del=0; attInc.forEach(a=>{const x=(inc[a]||{})[m]; if(x){mac+=x.mac;del+=x.del;}});
      const s=sp.filter(x=>mese(x.data)===m).reduce((t,x)=>t+Number(x.lordo||0),0); return {m,mac,del,s,saldo:mac+del-s}; });
    const T=righeM.reduce((t,r)=>({mac:t.mac+r.mac,del:t.del+r.del,s:t.s+r.s}),{mac:0,del:0,s:0});
    const perCat={}; sp.forEach(x=>perCat[x.cat]=(perCat[x.cat]||0)+Number(x.lordo||0));
    const daPagare=sp.filter(x=>x.pagato===false).sort((a,b)=>((a.scad||[]).find(z=>z.s!=='paid')?.d||a.data)<((b.scad||[]).find(z=>z.s!=='paid')?.d||b.data)?-1:1);
    const cls=n=>n<0?'neg':'pos';
    const opt=(o,v)=>Object.entries(o).map(([k,t])=>`<option value="${k}"${k===v?' selected':''}>${t}</option>`).join('');
    const riga=x=>{ const sc=(x.scad||[]).find(z=>z.s!=='paid');
      return `<div class="sp" data-id="${esc(x.id)}" data-f="${x.fonte}"><span><b>${esc(x.forn||x.descr||'—')}</b> · ${gg(x.data)}${x.num?' · n. '+esc(x.num):''}<br><small>${esc(x.descr||'')}${x.fonte==='man'?' · ✍️ inserita a mano'+(x.metodo?' ('+esc(x.metodo)+')':''):''}${x.pagato===false?` · <b class="neg">⏳ da pagare${sc&&sc.d?' entro '+gg(sc.d):''}</b>`:x.pagato?' · ✅ pagata':''}</small></span>
        <b class="${x.lordo<0?'pos':''}">${eu(x.lordo)}</b><select data-c>${opt(CAT,x.cat)}</select><select data-a>${opt(x.fonte==='man'?{h24:ATT.h24,vecchio:ATT.vecchio,altro:ATT.altro}:ATT,x.att)}</select>${x.fonte==='man'?'<button class="x" data-del>🗑️</button>':''}</div>`; };
    let lista=sp;
    if(stato.vista==='daass') lista=daAss;
    if(stato.vista==='pagare') lista=daPagare;
    if(stato.cat) lista=lista.filter(x=>x.cat===stato.cat);
    if(stato.q){ const q=stato.q.toLowerCase(); lista=lista.filter(x=>`${x.forn} ${x.descr} ${x.num}`.toLowerCase().includes(q)); }
    const corpoVista=stato.vista==='mesi'?`<div class="scroll"><table><tr><th>Mese</th><th>Macchine</th><th>Delivery</th><th>Spese</th><th>Saldo</th></tr>${righeM.map(r=>`<tr><td>${nomeMese(r.m)}</td><td>${eu(r.mac)}</td><td>${eu(r.del)}</td><td>${eu(r.s)}</td><td class="${cls(r.saldo)}"><b>${eu(r.saldo)}</b></td></tr>`).join('')}
        <tr><th>Totale</th><th>${eu(T.mac)}</th><th>${eu(T.del)}</th><th>${eu(T.s)}</th><th class="${cls(T.mac+T.del-T.s)}">${eu(T.mac+T.del-T.s)}</th></tr></table></div>
        <h3>Spese per tipo</h3><table>${Object.entries(perCat).sort((a,b)=>b[1]-a[1]).map(([c,e])=>`<tr><td><a href="#" data-vc="${c}">${CAT[c]||c}</a></td><td>${eu(e)}</td></tr>`).join('')}</table>`
      :`<div class="r"><input id="psq" placeholder="cerca fornitore o descrizione" value="${esc(stato.q)}"><select id="pscat"><option value="">Tutti i tipi</option>${opt(CAT,stato.cat)}</select></div>
        <small>${lista.length} spese · ${eu(lista.reduce((t,x)=>t+Number(x.lordo||0),0))}</small>${lista.slice(0,300).map(riga).join('')||'<p>Niente qui.</p>'}${lista.length>300?'<p><small>Mostro le prime 300: usa la ricerca.</small></p>':''}`;
    d.innerHTML=`<div class="b"><h2>📒 Spese e incassi</h2>
      <small>Fatture da Fatture in Cloud aggiornate ${fic&&fic.aggiornato?new Date(fic.aggiornato).toLocaleString('it-IT'):'—'} · incassi da Vado · importi IVA inclusa</small>
      <div class="tabs">${Object.entries({h24:ATT.h24,vecchio:ATT.vecchio,altro:ATT.altro,tutte:'🏢 Tutto'}).map(([k,t])=>`<button data-att="${k}" class="${stato.att===k?'on':''}">${t}</button>`).join('')}</div>
      <div class="kpi"><div><small>Incassi</small><b>${eu(T.mac+T.del)}</b><small>macchine ${eu(T.mac)} · delivery ${eu(T.del)}</small></div><div><small>Spese</small><b>${eu(T.s)}</b><small>${sp.length} documenti</small></div><div><small>Saldo</small><b class="${cls(T.mac+T.del-T.s)}">${eu(T.mac+T.del-T.s)}</b><small>da ${righeM.length?nomeMese(righeM.at(-1).m):'—'}</small></div></div>
      ${daAss.length?`<p style="font-size:13px;background:#fff6e0;border-radius:12px;padding:8px 10px">❓ <b>${daAss.length} spese</b> (${eu(daAss.reduce((t,x)=>t+Number(x.lordo||0),0))}) non so ancora di quale attività sono: <a href="#" data-v="daass">assegnale</a>. Se scegli l'attività per una fattura puoi applicarla a tutte quelle dello stesso fornitore.</p>`:''}
      <div class="tabs">${Object.entries({mesi:'📅 Mese per mese',lista:'🧾 Tutte le spese',pagare:'⏳ Da pagare ('+daPagare.length+')',daass:'❓ Da assegnare ('+daAss.length+')'}).map(([k,t])=>`<button data-v="${k}" class="${stato.vista===k?'on':''}">${t}</button>`).join('')}</div>
      ${corpoVista}
      <h3>➕ Aggiungi una spesa senza fattura</h3>
      <div class="r"><input id="psmd" type="date" value="${oggiR()}" style="flex:0 0 auto"><input id="psmi" type="number" step="0.01" min="0" placeholder="€ totale" style="flex:0 0 100px"></div>
      <div class="r"><input id="psmt" placeholder="cosa (es. scontrino ferramenta)"><select id="psmc">${opt(CAT,'altro')}</select></div>
      <div class="r"><select id="psmp"><option>contanti</option><option>carta</option><option>bonifico</option></select><select id="psma">${opt({h24:ATT.h24,vecchio:ATT.vecchio,altro:ATT.altro},stato.att==='tutte'||stato.att==='da'?'h24':stato.att)}</select><button id="psmadd">Aggiungi</button></div>
      <p id="psmsg"></p><div class="r"><span><small>Le fatture arrivano da sole da Fatture in Cloud due volte al giorno.</small></span><button class="x" id="psch">Chiudi</button></div></div>`;
    const msg=t=>d.querySelector('#psmsg').textContent=t;
    const salvaRg=async()=>{ const {error}=await sb.from('docs').upsert({path:'spese/assegna',data:rg}); if(error) msg('Non salvato: '+error.message); return !error; };
    const salvaMan=async()=>{ const {error}=await sb.from('docs').upsert({path:'spese/manuali',data:man}); if(error) msg('Non salvato: '+error.message); return !error; };
    d.onclick=e=>{ if(e.target===d) d.remove(); };
    d.querySelector('#psch').onclick=()=>d.remove();
    d.querySelectorAll('[data-att]').forEach(b=>b.onclick=()=>registro({...stato,att:b.dataset.att}));
    d.querySelectorAll('[data-v]').forEach(b=>b.onclick=e=>{e.preventDefault(); registro({...stato,vista:b.dataset.v,cat:''});});
    d.querySelectorAll('[data-vc]').forEach(b=>b.onclick=e=>{e.preventDefault(); registro({...stato,vista:'lista',cat:b.dataset.vc});});
    const q=d.querySelector('#psq'); if(q) q.onchange=()=>registro({...stato,q:q.value.trim()});
    const pc=d.querySelector('#pscat'); if(pc) pc.onchange=()=>registro({...stato,cat:pc.value});
    d.querySelectorAll('.sp').forEach(el=>{ const id=el.dataset.id, x=tutte.find(y=>String(y.id)===id); if(!x) return;
      el.querySelector('[data-c]').onchange=async e=>{ if(x.fonte==='man'){ const m=man.items.find(y=>String(y.id)===id); m.cat=e.target.value; if(await salvaMan()) msg('Salvato'); return; }
        rg.doc[id]={...(rg.doc[id]||{}),cat:e.target.value}; if(await salvaRg()) msg('Salvato'); };
      el.querySelector('[data-a]').onchange=async e=>{ const v=e.target.value;
        if(x.fonte==='man'){ const m=man.items.find(y=>String(y.id)===id); m.att=v; if(await salvaMan()) registro(stato); return; }
        const stessi=tutte.filter(y=>y.fonte==='fic'&&y.forn&&y.forn===x.forn).length;
        if(v!=='da'&&stessi>1&&confirm(`Mettere in «${ATT[v]}» anche tutte le altre ${stessi-1} fatture di ${x.forn}?\n(OK = tutte, Annulla = solo questa)`)) rg.fornitori[x.forn]=v;
        rg.doc[id]={...(rg.doc[id]||{}),att:v}; if(v==='da') delete rg.doc[id].att; if(await salvaRg()) registro(stato); };
      const del=el.querySelector('[data-del]'); if(del) del.onclick=async()=>{ if(!confirm('Togliere questa spesa inserita a mano?')) return; man.items=man.items.filter(y=>String(y.id)!==id); if(await salvaMan()) registro(stato); }; });
    d.querySelector('#psmadd').onclick=async()=>{ const e=Number(d.querySelector('#psmi').value), t=d.querySelector('#psmt').value.trim(), dt=d.querySelector('#psmd').value;
      if(!(e>0)) return msg('Scrivi l\'importo'); if(!t) return msg('Scrivi cos\'è'); if(!dt) return msg('Scegli la data');
      man.items=man.items||[]; man.items.push({id:'m'+Date.now(),data:dt,descr:t,forn:'',lordo:Math.round(e*100)/100,cat:d.querySelector('#psmc').value,att:d.querySelector('#psma').value,metodo:d.querySelector('#psmp').value,pagato:true,da:utente.email||''});
      if(await salvaMan()) registro(stato); };
  }

  window.claude=window.claude||{};
  window.claude.use=async function(k){
    if(k!=='db') return null; // il riconoscimento da foto funzionava solo dentro Claude
    if(pronto) return pronto;
    pronto=(async()=>{
      await carica();
      const {data:{session}}=await sb.auth.getSession();
      utente=session&&session.user?session.user:await login();
      if(!(await profilo())) return null;
      if(ruolo==='admin'){ stile(); const b=document.createElement('button'); b.id='psadm'; b.title='Collaboratori e dati'; b.textContent='👥'; b.onclick=pannello; document.body.appendChild(b);
        const f=document.createElement('button'); f.id='psfat'; f.title='Fatture da abbinare'; f.textContent='🧾'; f.onclick=fatture; document.body.appendChild(f); contaFatture();
        const c=document.createElement('button'); c.id='pscor'; c.title='Corrispettivi'; c.textContent='🧮'; c.onclick=corrispettivi; document.body.appendChild(c);
        const r=document.createElement('button'); r.id='psspe'; r.title='Spese e incassi'; r.textContent='📒'; r.onclick=()=>registro(); document.body.appendChild(r);
        if(!/conti\.html$/.test(location.pathname)){ const k=document.createElement('button'); k.id='pscon'; k.title='Conti H24'; k.textContent='\u{1F4BC}'; k.onclick=()=>{ location.href='conti.html'; }; document.body.appendChild(k); } }
      return creaDb();
    })();
    return pronto;
  };
})();
