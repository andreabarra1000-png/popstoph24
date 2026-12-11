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
#pscon{position:fixed;right:12px;bottom:calc(308px + env(safe-area-inset-bottom));z-index:9000;width:46px;height:46px;border-radius:50%;border:0;background:#0b3d45;color:#fff;font-size:20px;box-shadow:0 6px 18px rgba(0,0,0,.3);cursor:pointer}#psvad{position:fixed;right:12px;bottom:calc(420px + env(safe-area-inset-bottom));z-index:9000;width:46px;height:46px;border-radius:50%;border:0;background:#0b3d45;color:#fff;font-size:20px;box-shadow:0 6px 18px rgba(0,0,0,.3);cursor:pointer}#psdlg .mac{border:1px solid #e3eef0;border-radius:14px;padding:10px 12px;margin:10px 0}
#psoff{position:fixed;left:12px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:9000;width:46px;height:46px;border-radius:50%;border:0;background:#FFD23F;color:#0b3d45;font-size:21px;box-shadow:0 6px 18px rgba(0,0,0,.3);cursor:pointer}#pscaf{position:fixed;right:12px;z-index:9000;width:46px;height:46px;border-radius:50%;border:0;background:#5a3622;color:#fff;font-size:21px;box-shadow:0 6px 18px rgba(0,0,0,.3);cursor:pointer}`;
  function stile(){ if(document.getElementById('pscss')) return; const s=document.createElement('style'); s.id='pscss'; s.textContent=css; document.head.appendChild(s); }

  async function carica(){
    if(!window.supabase){ await new Promise((ok,ko)=>{ const s=document.createElement('script'); s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js'; s.onload=ok; s.onerror=ko; document.head.appendChild(s); }); }
    sb=window.supabase.createClient(URL_SB,ANON,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
    window.PS_SB=sb;
  }

  function login(){
    return new Promise(res=>{
      stile(); const d=document.createElement('div'); d.id='psl';
      d.innerHTML=`<div class="b"><div style="font-size:44px">🍿</div><h1>Pop Stop · Gestionale</h1><p>Scrivi la tua email: ti mandiamo un codice (e un link) per entrare, senza password.</p>
        <input id="psle" type="email" inputmode="email" autocomplete="email" placeholder="la-tua@email.it"><button id="pslb">Mandami il codice</button><a id="pslh" href="#" style="display:block;margin-top:10px;font-size:13px;color:#0b8a8c;font-weight:700">Ho già un codice</a><div id="pslc" style="display:none;margin-top:10px"><input id="pslt" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="Codice dall'email" style="letter-spacing:4px;text-align:center;font-size:22px"><button id="pslv">Entra</button></div><p id="pslm"></p></div>`;
      document.body.appendChild(d);
      const m=d.querySelector('#pslm'), e=d.querySelector('#psle');
      try{ e.value=localStorage.getItem('ps-email')||''; }catch(_){}
      const mostraCodice=()=>{ d.querySelector('#pslc').style.display='block'; d.querySelector('#pslh').style.display='none'; d.querySelector('#pslt').focus(); };
      d.querySelector('#pslh').onclick=ev=>{ ev.preventDefault(); mostraCodice(); };
      const errOtp=er=>{ const s=String((er&&er.message)||''), sec=s.match(/after (\d+) second/i);
        if(/rate limit/i.test(s)) return 'Troppe email di accesso nell\'ultima ora: il limite vale per tutti insieme. Riprova più tardi, una volta sola, con l\'email con cui sei registrato (entro un\'ora si sblocca).';
        if(sec) return 'Aspetta '+sec[1]+' secondi e riprova.';
        return 'Non riuscito: '+s; };
      d.querySelector('#pslb').onclick=async()=>{
        const em=e.value.trim().toLowerCase(); if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){ m.className='err'; m.textContent='Email non valida'; return; }
        try{ localStorage.setItem('ps-email',em); }catch(_){}
        m.className=''; m.textContent='Invio…';
        const {error}=await sb.auth.signInWithOtp({email:em,options:{emailRedirectTo:location.origin+location.pathname,shouldCreateUser:true}});
        if(error){ m.className='err'; m.textContent=errOtp(error); return; }
        m.className='ok'; m.textContent='✅ Ti abbiamo scritto: copia qui il codice dell\'email (così resti dentro in questa app). Il link funziona solo se lo apri in questo stesso browser.';
        mostraCodice();
      };
      d.querySelector('#pslv').onclick=async()=>{
        const em=e.value.trim().toLowerCase(), tk=d.querySelector('#pslt').value.replace(/\D/g,'');
        if(tk.length<6){ m.className='err'; m.textContent='Scrivi tutto il codice arrivato per email'; return; }
        m.className=''; m.textContent='Controllo…';
        const {error}=await sb.auth.verifyOtp({email:em,token:tk,type:'email'});
        if(error){ m.className='err'; m.textContent='Codice non valido o scaduto: chiedine uno nuovo'; }
      };
      sb.auth.onAuthStateChange((ev,s)=>{ if(s&&s.user){ d.remove(); res(s.user); } });
    });
  }

  async function profilo(){
    const {data}=await sb.from('utenti').select('ruolo,nome,email').eq('user_id',utente.id).maybeSingle();
    ruolo=data?data.ruolo:null;
    if(!ruolo){ stile(); const d=document.createElement('div'); d.id='psl';
      d.innerHTML=`<div class="b"><div style="font-size:44px">🔒</div><h1>Accesso non autorizzato</h1><p>L'email <b>${utente.email}</b> non è tra quelle abilitate. Se hai un'altra email, premi Esci e rientra con quella con cui sei stato invitato; altrimenti chiedi ad Andrea di aggiungere questa.</p><button id="psout">Esci</button></div>`;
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
    // Riallineamento (07/12/2026): sul telefono la connessione live cade quando l'app va in secondo piano.
    // Al ritorno sulla pagina, e comunque ogni 2 minuti, rilegge tutto quello che la pagina sta guardando.
    let ultimoRiall=Date.now();
    async function riallinea(){ if(document.hidden) return; ultimoRiall=Date.now();
      for(const p of Object.keys(docSubs)) if((docSubs[p]||[]).length){ try{ const prima=JSON.stringify(cache[p]); await leggiDoc(p); if(JSON.stringify(cache[p])!==prima) avvisa(p); }catch(_){} }
      for(const c of Object.keys(colSubs)) if((colSubs[c]||[]).length){ try{ const prima=JSON.stringify(snapCol(c).docs.map(x=>[x.id,x.data()])); for(const k of Object.keys(cache)) if(k.split('/')[0]===c) delete cache[k]; await leggiCol(c); if(JSON.stringify(snapCol(c).docs.map(x=>[x.id,x.data()]))!==prima) (colSubs[c]||[]).forEach(f=>{try{f(snapCol(c))}catch(_){}}); }catch(_){} } }
    document.addEventListener('visibilitychange',()=>{ if(!document.hidden && Date.now()-ultimoRiall>15000) riallinea(); });
    setInterval(riallinea,120000);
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
  // Proposta di assegnazione delle fatture «Da assegnare», approvata da Andrea il 04/12/2026 (11 restano da decidere).
  // Le ultime 11 decise da Andrea il 04/12: tutte «Altre attività», tranne ARIMO (VG Shop, 19/01/2026) che va al Negozio precedente.
  const PROPOSTA11=['447119951','447119949','447119947','447119945','449091960','449091957','449091952','449092039','449092177','449092280','449092238'];
  const PROPOSTA={"h24":["449091985","447119943","447119927"],"vecchio":["447119932","447119928","449092022","449092003","449092004","449092071","449092064","449092042","449092134","449152966","449092116","449152971","449092089","449092179","449092172","449092156","449092158","449092146","449152998","449153000","449092210","449092203","449092204","449092196","449092187","449153006","449092273","449092249","449092296","449092250","449092235","449092325","449092324","449092389","449092400","449092405","449092411","449092413","449153033","449092435"],"altro":["449152911","449152915","449152919","449152920","449091969","447119960","447119952","447119923","447119926","449152926","449152927","449091944","449091943","449092032","449152932","449092027","449092026","449092030","449092025","449152933","449152938","449152939","449092007","449092008","449092016","449091995","449091997","449091994","449091993","449091992","449152945","449091987","449152947","449152950","449152952","449152956","449152955","449092078","449092080","449092081","449092077","449092069","449152957","449092060","449092062","449092065","449092055","449152963","449092056","449152964","449092053","449092054","449092043","449092044","449092045","449092046","449092047","449092048","449092049","449092038","449092128","449092111","449092114","449092117","449092119","449092120","449092121","449092122","449092124","449092125","449092127","449152973","449152977","449152979","449092108","449092088","449092096","449092097","449092098","449092099","449092100","449092102","449092103","449092104","449092105","449092106","449092107","449092087","449092086","449092092","449092095","449152984","449152987","449092170","449092157","449092159","449092160","449092161","449092162","449092164","449092165","449092166","449092167","449092168","449092169","449152993","449092154","449092155","449092152","449092153","449153002","449092143","449092207","449092139","449092136","449092137","449092138","449092140","449092141","449092142","449092206","449092209","449092199","449092197","449153003","449092184","449092185","449092188","449092189","449092190","449092191","449092192","449092193","449092194","449092195","449092182","449092183","449092311","449092307","449092304","449092309","449092181","449092269","449092293","449092295","449092262","449092265","449092271","449092279","449092281","449092283","449092286","449092288","449092291","449092297","449092302","449092267","449092246","449092234","449092292","449092226","449092228","449092315","449092294","449092298","449092299","449092301","449092303","449092305","449092306","449092308","449092310","449092312","449092313","449092289","449092290","449092287","449092284","449092276","449092278","449092268","449092252","449092242","449092244","449092245","449092248","449092255","449092256","449092258","449092260","449092263","449092264","449153011","449092241","449092240","449092233","449092335","449092225","449092327","449153016","449153019","449153023","449092322","449092326","449092222","449092316","449092319","449092320","449092323","449092328","449092329","449092330","449092331","449092332","449092333","449092334","449153013","449092364","449153026","449092390","449092379","449092365","449092366","449092370","449092371","449092372","449092373","449092374","449092375","449092376","449092377","449092380","449092381","449092382","449092383","449092384","449092386","449092387","449092388","449092392","449092395","449092399","449092393","449153029","449092410","449092404","449092433","449092420","449092426","449092431","449092412","449092414","449092415","449092417","449092419","449092423","449092424","449092425","449092427","449092428","449092430","449092432","449092436","449092437","449092438","449092439","449092441","449092442"]};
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
    const att11=id=>{ const x=tutte.find(y=>y.fonte==='fic'&&String(y.id)===id); return x&&/arimo|vg\s?shop/i.test(`${x.forn} ${x.descr}`)?'vecchio':'altro'; };
    const propOk=[...Object.entries(PROPOSTA).flatMap(([a,ids])=>ids.map(id=>[String(id),a])),...PROPOSTA11.map(id=>[id,att11(id)])].filter(([id])=>{ const x=tutte.find(y=>y.fonte==='fic'&&String(y.id)===id); return x&&x.att==='da'; });
    const propN=k=>propOk.filter(p=>p[1]===k).length;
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
    const propBox=stato.vista==='daass'&&ruolo==='admin'&&propOk.length?`<p style="font-size:13px;background:#e2f5f5;border-radius:12px;padding:10px 12px">✅ <b>Proposta pronta</b> per ${propOk.length} fatture: ${propN('h24')} a ${ATT.h24}, ${propN('vecchio')} a ${ATT.vecchio}, ${propN('altro')} a ${ATT.altro}. Le altre restano da decidere.<br><button id="psprop" style="margin-top:8px;padding:9px 14px;border:0;border-radius:14px;background:#0b8a8c;color:#fff;font-weight:800">Applica proposta</button></p>`:'';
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
      ${propBox}${corpoVista}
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
    const pb=d.querySelector('#psprop'); if(pb) pb.onclick=async()=>{
      if(!confirm(`Assegnare ${propOk.length} fatture?\n\n${ATT.h24}: ${propN('h24')}\n${ATT.vecchio}: ${propN('vecchio')}\n${ATT.altro}: ${propN('altro')}\n\nLe fatture già assegnate non vengono toccate.`)) return;
      for(const [id,a] of propOk) rg.doc[id]={...(rg.doc[id]||{}),att:a};
      pb.disabled=true; if(await salvaRg()) registro({...stato,vista:'daass'}); else pb.disabled=false; };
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

  // 🏷️ OFFERTE DELLA SETTIMANA (08/12/2026, richiesto da Andrea): prodotti fermi davvero a −50% in macchina e in delivery,
  // con il kit da stampare (locandina generale, locandine per macchina, foglio di pallini). Tutti lo vedono; solo Andrea ricalcola.
  const POS={TCN41:'1ª macchina da sinistra',TCN42:'2ª macchina da sinistra',TCN43:'2ª macchina da destra',TCN44:'1ª macchina da destra'};
  const ALCOL=/birr|heineken|corona|tennent|peroni|moretti|ceres|beck|budweiser|vino|champagne|prosecco|spritz|jack daniel|gin\b|vodka|rum\b|whisk|amaro|liquor|cocktail|baileys|ichnusa|nastro azzurro|desperados|bud\b|breezer|bacardi|smirnoff|martini|aperol|campari|sake|soju|seltzer|sidro|cider/i;
  const f2=n=>(Math.round(n*100)/100).toFixed(2).replace('.',',')+' €';
  // Prezzi in macchina sempre tondi ai 10 centesimi: le macchine non accettano le monete da 5 cent (Andrea, 09/12/2026).
  const giu05=n=>Math.floor(n*10+1e-6)/10, su05=n=>Math.ceil(n*10-1e-6)/10;
  const tondo=x=>{ if(x&&x.pm50!=null&&Math.abs(x.pm50*10-Math.round(x.pm50*10))>1e-6){ x.pm50=x.pm?Math.max(giu05(x.pm/2),su05(x.costo||0)):su05(x.pm50); } return x; };
  const x9=n=>Math.max(0.49,Math.round(n*10)/10-0.01), x9su=n=>{ let v=Math.ceil(n*10-1e-6)/10-0.01; if(v<n) v+=0.1; return Math.round(v*100)/100; };
  const isoSett=d=>{ const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())); const g=(t.getUTCDay()+6)%7; t.setUTCDate(t.getUTCDate()-g+3); const y=new Date(Date.UTC(t.getUTCFullYear(),0,4)); return t.getUTCFullYear()+'-W'+String(1+Math.round(((t-y)/864e5-3+((y.getUTCDay()+6)%7))/7)).padStart(2,'0'); };
  const ymd=d=>d.toLocaleDateString('sv-SE',{timeZone:'Europe/Rome'});
  async function calcolaOfferte(forza){
    const oggi=new Date(), sett=isoSett(oggi);
    const [vec,cv,stc,stm,dep,cst]=await Promise.all(['offerte/corrente','conti/vado','stock/current','stock/macchine','deposito/current','costi/current'].map(leggi));
    if(vec&&vec.settimana===sett&&!forza) return vec;
    const car=[]; for(let da=0;;da+=1000){ const {data}=await sb.from('docs').select('data').eq('coll','carichi').range(da,da+999); (data||[]).forEach(r=>car.push(r.data)); if(!data||data.length<1000) break; }
    const lim=ymd(new Date(Date.now()-21*864e5)), first={}, v21={};
    const seen=(n,d)=>{ if(n&&d&&(!first[n]||d<first[n])) first[n]=d; };
    car.forEach(c=>seen(c.prodotto,(c.ts||'').slice(0,10)));
    if(cv) for(let i=0;i<cv.d.length;i++){ if(cv.o[i]!==1) continue; const n=cv.prods[cv.p[i]], d=cv.days[cv.d[i]]; seen(n,d); if(d>=lim) v21[n]=(v21[n]||0)+1; }
    const mac={}; for(const [m,arr] of Object.entries((stm&&stm.macchine)||{})) for(const x of arr){ if(!(x.q>0)) continue; const o=mac[x.n]=mac[x.n]||{q:0,pm:x.p,dove:[]}; o.q+=x.q; o.dove.push({m,s:x.s,q:x.q}); if(x.p>o.pm) o.pm=x.p; }
    const pd={}; ((stc&&stc.items)||[]).forEach(x=>{ if(x.n) pd[x.n]=x.p; });
    const costo={}; ((cst&&cst.items)||[]).forEach(x=>{ if(x.n&&x.c) costo[x.n]=x.c*(1+(x.iva||0)/100); });
    const dq=n=>((dep&&dep.items&&dep.items[n])||{}).q||0;
    const riga=(n,s)=>{ const m=mac[n]; const c=costo[n]||0; const pm50=m&&m.pm?Math.max(giu05(m.pm/2),su05(c)):null; const pdv=pd[n]||null; const pd50=pdv?Math.round(Math.max(x9(pdv/2),c?x9su(c):0)*100)/100:null;
      return {n,dove:m?m.dove:[],qMac:m?m.q:0,qDep:dq(n),pm:m?m.pm:null,pm50,pd:pdv,pd50,costo:c?Math.round(c*100)/100:null,v21:v21[n]||0,dal:first[n]||null,sett:s}; };
    const items=[], usciti=[], gia=new Set();
    // prodotti che hanno già fatto 4 settimane di offerta e sono ancora in macchina: non rientrano
    const escl=new Set(((vec&&vec.esclusi)||[]).filter(n=>mac[n]&&mac[n].q>0));
    ((vec&&vec.items)||[]).forEach(o=>{ const m=mac[o.n]; const s=(vec.settimana===sett)?o.sett:o.sett+1;
      if(!m||m.q<=0){ usciti.push({n:o.n,motivo:'finito: venduto tutto'}); return; }
      if(s>4){ usciti.push({n:o.n,motivo:'4 settimane in offerta e ancora fermo: torna a prezzo pieno, meglio non ricomprarlo'}); gia.add(o.n); escl.add(o.n); return; }
      const r=riga(o.n,s); ['pm','pm50','pd','pd50','pa'].forEach(k=>{ if(o[k]!=null) r[k]=o[k]; }); tondo(r); items.push(Object.assign(r,{inizio:o.inizio})); gia.add(o.n); });
    const minCar=car.map(c=>(c.ts||'').slice(0,10)).filter(Boolean).sort()[0]||'2026-11-17';
    Object.keys(mac).forEach(n=>{ if(gia.has(n)||escl.has(n)||ALCOL.test(n)||!first[n]) return; const vecchio=first[n]<=minCar||(Date.now()-new Date(first[n]))/864e5>=21;
      if(!vecchio||(v21[n]||0)>1||(mac[n].q+dq(n))<2) return; items.push(Object.assign(riga(n,1),{inizio:ymd(oggi)})); });
    items.sort((a,b)=>(a.dove[0]?a.dove[0].m:'').localeCompare(b.dove[0]?b.dove[0].m:'')||a.n.localeCompare(b.n,'it'));
    const fine=new Date(oggi); fine.setDate(fine.getDate()+((7-((oggi.getDay()+6)%7))%7||7)-1);
    const doc={settimana:sett,da:ymd(oggi),a:ymd(fine),creata:new Date().toISOString(),regola:'Fermo = in macchina da almeno 21 giorni (o da prima del 17/11), venduto al massimo 1 volta negli ultimi 21 giorni, almeno 2 pezzi tra macchine e deposito; niente alcolici. Prezzo −50% (mai sotto il costo IVA inclusa). Resta in offerta finché finisce, massimo 4 settimane.',items,usciti,
      esclusi:[...escl],delivery:null};
    // Prezzi delivery: da rimettere pieni quelli usciti (più quelli rimasti in sospeso dal giro prima); se non cambia niente resta lo stato di prima.
    const rip=((vec&&vec.items)||[]).filter(o=>!items.some(x=>x.n===o.n)).map(o=>({n:o.n,pd:o.pd,pa:o.pa})); ((vec&&vec.delivery&&vec.delivery.ripristinare)||[]).forEach(r=>{ if(!rip.some(x=>x.n===r.n)&&!items.some(x=>x.n===r.n)) rip.push(r); });
    const nuovi=items.filter(x=>!((vec&&vec.items)||[]).some(o=>o.n===x.n));
    const prevDa=(vec&&vec.delivery&&!vec.delivery.applicato&&vec.delivery.daScontare)||[];
    const daSc=[...new Set(nuovi.map(x=>x.n).concat(prevDa.filter(n=>items.some(x=>x.n===n))))];
    doc.delivery=(vec&&vec.delivery&&vec.delivery.applicato&&!rip.length&&!nuovi.length)?vec.delivery:{applicato:false,ripristinare:rip,daScontare:daSc};
    const {error}=await sb.from('docs').upsert({path:'offerte/corrente',data:doc}); if(error) throw error;
    await sb.from('docs').upsert({path:'offerte/s-'+sett,data:doc});
    return doc;
  }
  window.psCalcolaOfferte=calcolaOfferte;
  // usato dal giro automatico del lunedì dopo aver cambiato i prezzi delivery su Vado
  // stato: {justeat,deliveroo,alfonsino,glovo} con 'online' oppure 'in attesa'
  window.psOfferteApplicate=async function(nota,stato){ const o=await leggi('offerte/corrente'); if(!o) return null; o.delivery={applicato:true,ts:new Date().toISOString(),nota:nota||'',stato:stato||null,ripristinare:[]};
    const {error}=await sb.from('docs').upsert({path:'offerte/corrente',data:o}); if(error) throw error; await sb.from('docs').upsert({path:'offerte/s-'+o.settimana,data:o}); return o.delivery; };
  // Alfonsino ha un listino suo: prima di scontare un prodotto lì, si salva il prezzo pieno di Alfonsino (pa) per poterlo rimettere.
  window.psOfferteAlfonsino=async function(prezzi){ const o=await leggi('offerte/corrente'); if(!o) return null; let n=0; (o.items||[]).forEach(x=>{ if(prezzi&&prezzi[x.n]!=null){ x.pa=prezzi[x.n]; n++; } });
    const {error}=await sb.from('docs').upsert({path:'offerte/corrente',data:o}); if(error) throw error; await sb.from('docs').upsert({path:'offerte/s-'+o.settimana,data:o}); return n; };
  function stampa(titolo,corpo,w0){
    const w=w0||window.open('','_blank'); if(!w){ alert('Il telefono ha bloccato la finestra: consenti i popup per questo sito.'); return; }
    w.document.write(`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(titolo)}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Anton&family=Poppins:wght@600;800;900&display=swap" rel="stylesheet"><style>
    @page{size:A4;margin:0}*{box-sizing:border-box}html,body{margin:0;background:#e9eef0}body{font-family:Poppins,Arial,Helvetica,sans-serif;color:#06333a;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    .pg{width:210mm;height:297mm;margin:0 auto 8mm;background:#fff;position:relative;overflow:hidden;page-break-after:always;display:flex;flex-direction:column}
    .pg:last-child{page-break-after:auto}
    .hd{flex:none;position:relative;background:#0A8A8C;color:#fff;padding:9mm 10mm 13mm;overflow:hidden;clip-path:polygon(0 0,100% 0,100% 86%,0 100%)}
    .hd:before{content:"";position:absolute;inset:-40mm;background:repeating-conic-gradient(from 0deg at 82% 40%,rgba(255,255,255,.10) 0 6deg,transparent 6deg 18deg)}
    .hd .k{position:relative;font-weight:800;font-size:13pt;letter-spacing:3px;text-transform:uppercase;color:#FFD23F}
    .hd h1{position:relative;margin:1mm 0 0;max-width:135mm;font-family:Anton,Impact,'Arial Narrow',sans-serif;font-weight:400;font-size:58pt;line-height:.95;letter-spacing:1px;text-transform:uppercase}
    .hd h1 em{font-style:normal;color:#FFD23F}
    .hd p{position:relative;margin:3mm 0 0;font-size:13pt;font-weight:600;max-width:120mm}
    .burst{position:absolute;right:8mm;top:10mm;width:48mm;height:48mm;background:#FFD23F;color:#06333a;display:flex;flex-direction:column;align-items:center;justify-content:center;transform:rotate(-10deg);
      clip-path:polygon(50% 0,61% 12%,75% 4%,79% 20%,95% 18%,91% 34%,100% 45%,90% 56%,98% 70%,82% 74%,80% 91%,65% 86%,55% 100%,45% 87%,30% 96%,26% 80%,9% 81%,13% 65%,0 55%,11% 44%,3% 29%,19% 25%,20% 8%,36% 13%)}
    .burst b{font-family:Anton,Impact,sans-serif;font-weight:400;font-size:38pt;line-height:.9}.burst span{font-weight:900;font-size:10pt;letter-spacing:1px}
    .info{flex:none;display:flex;align-items:center;justify-content:space-between;gap:4mm;margin:1mm 10mm 3mm;font-size:10.5pt;font-weight:600}
    .info .chip{background:#06333a;color:#fff;border-radius:20mm;padding:1.8mm 5mm;white-space:nowrap}.info .chip i{font-style:normal;color:#FFD23F}
    .grid{flex:1 1 auto;min-height:0;display:grid;gap:4mm;padding:2mm 10mm 5mm;align-content:start}.card{min-height:var(--h)}
    .card{position:relative;border:.6mm solid #d6e8ea;border-radius:5mm;background:#fff;display:flex;align-items:center;gap:4mm;padding:3mm 4mm;box-shadow:0 1.2mm 0 #0A8A8C}
    .ph{flex:none;width:var(--ph);height:var(--ph);border-radius:4mm;background:#f3f8f9;display:flex;align-items:center;justify-content:center;overflow:hidden}
    .ph img{max-width:92%;max-height:92%;object-fit:contain}.ph .no{font-size:calc(var(--ph) * .5)}
    .tx{flex:1;min-width:0}.nm{font-weight:800;font-size:var(--fn);line-height:1.15}.ps{margin-top:1mm;font-size:8.5pt;color:#4a6b70;font-weight:600}
    .pr{margin-top:1.5mm;display:flex;align-items:baseline;gap:2.5mm;flex-wrap:wrap}.old{font-size:10pt;color:#7b8f93;text-decoration:line-through;text-decoration-color:#c2185b;text-decoration-thickness:.5mm;font-weight:600}
    .new{font-family:Anton,Impact,sans-serif;font-size:var(--fp);line-height:1;color:#c2185b;letter-spacing:.5px}
    .tag{position:absolute;top:-3mm;left:-3mm;width:15mm;height:15mm;border-radius:50%;background:#FFD23F;border:.8mm solid #fff;box-shadow:0 0 0 .4mm #06333a;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:9.5pt;transform:rotate(12deg)}
    .ft{flex:none;margin-top:auto;background:#06333a;color:#fff;padding:5mm 10mm;display:flex;align-items:center;gap:5mm}
    .ft .flg{height:24mm;flex:none}.ft .h24{flex:1}.ft .h24 span{display:block;margin-top:2mm;font-family:Poppins,Arial,sans-serif;font-size:8.5pt;line-height:1.35;color:#cfe;font-weight:600}
    .qr{flex:none;width:31mm;text-align:center}.qr div{background:#fff;border-radius:2.5mm;padding:1.2mm;line-height:0}.qr svg{width:100%;height:auto}.qr b{display:block;margin-top:1.2mm;font-size:9pt;color:#FFD23F}.qr small{display:block;font-size:6.5pt;color:#cfe;line-height:1.2}
    .hd .lg{position:relative;float:left;height:19mm;margin:0 4mm 0 0;filter:drop-shadow(0 .8mm 0 rgba(0,0,0,.25))}
    .ft .h24{font-family:Anton,Impact,sans-serif;font-size:22pt;line-height:1;color:#FFD23F}.ft .h24 small{display:block;font-family:Poppins,Arial,sans-serif;font-size:9pt;color:#fff;font-weight:600;letter-spacing:1px}
        .pals{display:grid;grid-template-columns:repeat(5,1fr);gap:4mm;padding:8mm 10mm;justify-items:center}
    .pal{width:32mm;height:32mm;background:#FFD23F;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#06333a;
      clip-path:polygon(50% 0,61% 12%,75% 4%,79% 20%,95% 18%,91% 34%,100% 45%,90% 56%,98% 70%,82% 74%,80% 91%,65% 86%,55% 100%,45% 87%,30% 96%,26% 80%,9% 81%,13% 65%,0 55%,11% 44%,3% 29%,19% 25%,20% 8%,36% 13%)}
    .pal b{font-family:Anton,Impact,sans-serif;font-weight:400;font-size:21pt;line-height:.9}.pal small{font-size:6.5pt;font-weight:900;letter-spacing:.5px}
    .nota{padding:8mm 10mm 0;font-size:11pt;font-weight:600}
    .bar{position:sticky;top:0;z-index:5;background:#fff;padding:8px;text-align:center;border-bottom:1px solid #ddd}.bar button{font-size:16px;padding:10px 16px;border:0;border-radius:10px;background:#0A8A8C;color:#fff;font-weight:700}
    @media screen and (max-width:820px){.pg{zoom:.45}}
    @media print{html,body{background:#fff}.bar{display:none}.pg{margin:0;zoom:1}}</style></head><body><div class="bar"><button onclick="print()">🖨️ Stampa o salva PDF</button></div>${corpo}</body></html>`);
    w.document.close();
    // stampa quando foto e caratteri sono pronti (massimo 5 secondi)
    const pronto=()=>Promise.race([Promise.all([...w.document.images].map(i=>i.complete?1:new Promise(r=>{i.onload=i.onerror=r;}))).then(()=>w.document.fonts&&w.document.fonts.ready),new Promise(r=>setTimeout(r,5000))]);
    setTimeout(()=>pronto().then(()=>{ try{ w.focus(); w.print(); }catch(_){} }),300);
  }
  const dt=s=>s?s.split('-').reverse().join('/'):'';
  // QR delle locandine (generati l'08/12): ordinare a domicilio e sito
  const QR_ORDINA='<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 41 41" shape-rendering="crispEdges"><rect x="-2" y="-2" width="41" height="41" fill="#fff"/><path fill="#06333a" d="M0 0h1v1h-1zM1 0h1v1h-1zM2 0h1v1h-1zM3 0h1v1h-1zM4 0h1v1h-1zM5 0h1v1h-1zM6 0h1v1h-1zM8 0h1v1h-1zM9 0h1v1h-1zM11 0h1v1h-1zM14 0h1v1h-1zM16 0h1v1h-1zM19 0h1v1h-1zM20 0h1v1h-1zM21 0h1v1h-1zM26 0h1v1h-1zM27 0h1v1h-1zM28 0h1v1h-1zM30 0h1v1h-1zM31 0h1v1h-1zM32 0h1v1h-1zM33 0h1v1h-1zM34 0h1v1h-1zM35 0h1v1h-1zM36 0h1v1h-1zM0 1h1v1h-1zM6 1h1v1h-1zM9 1h1v1h-1zM10 1h1v1h-1zM14 1h1v1h-1zM15 1h1v1h-1zM16 1h1v1h-1zM19 1h1v1h-1zM21 1h1v1h-1zM22 1h1v1h-1zM23 1h1v1h-1zM24 1h1v1h-1zM25 1h1v1h-1zM26 1h1v1h-1zM28 1h1v1h-1zM30 1h1v1h-1zM36 1h1v1h-1zM0 2h1v1h-1zM2 2h1v1h-1zM3 2h1v1h-1zM4 2h1v1h-1zM6 2h1v1h-1zM13 2h1v1h-1zM14 2h1v1h-1zM15 2h1v1h-1zM16 2h1v1h-1zM17 2h1v1h-1zM21 2h1v1h-1zM22 2h1v1h-1zM24 2h1v1h-1zM28 2h1v1h-1zM30 2h1v1h-1zM32 2h1v1h-1zM33 2h1v1h-1zM34 2h1v1h-1zM36 2h1v1h-1zM0 3h1v1h-1zM2 3h1v1h-1zM3 3h1v1h-1zM4 3h1v1h-1zM6 3h1v1h-1zM8 3h1v1h-1zM10 3h1v1h-1zM11 3h1v1h-1zM12 3h1v1h-1zM15 3h1v1h-1zM16 3h1v1h-1zM18 3h1v1h-1zM25 3h1v1h-1zM27 3h1v1h-1zM28 3h1v1h-1zM30 3h1v1h-1zM32 3h1v1h-1zM33 3h1v1h-1zM34 3h1v1h-1zM36 3h1v1h-1zM0 4h1v1h-1zM2 4h1v1h-1zM3 4h1v1h-1zM4 4h1v1h-1zM6 4h1v1h-1zM8 4h1v1h-1zM9 4h1v1h-1zM10 4h1v1h-1zM12 4h1v1h-1zM14 4h1v1h-1zM16 4h1v1h-1zM17 4h1v1h-1zM18 4h1v1h-1zM22 4h1v1h-1zM23 4h1v1h-1zM25 4h1v1h-1zM27 4h1v1h-1zM28 4h1v1h-1zM30 4h1v1h-1zM32 4h1v1h-1zM33 4h1v1h-1zM34 4h1v1h-1zM36 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM8 5h1v1h-1zM9 5h1v1h-1zM11 5h1v1h-1zM12 5h1v1h-1zM13 5h1v1h-1zM14 5h1v1h-1zM15 5h1v1h-1zM17 5h1v1h-1zM19 5h1v1h-1zM25 5h1v1h-1zM26 5h1v1h-1zM30 5h1v1h-1zM36 5h1v1h-1zM0 6h1v1h-1zM1 6h1v1h-1zM2 6h1v1h-1zM3 6h1v1h-1zM4 6h1v1h-1zM5 6h1v1h-1zM6 6h1v1h-1zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h1v1h-1zM24 6h1v1h-1zM26 6h1v1h-1zM28 6h1v1h-1zM30 6h1v1h-1zM31 6h1v1h-1zM32 6h1v1h-1zM33 6h1v1h-1zM34 6h1v1h-1zM35 6h1v1h-1zM36 6h1v1h-1zM8 7h1v1h-1zM9 7h1v1h-1zM10 7h1v1h-1zM11 7h1v1h-1zM13 7h1v1h-1zM16 7h1v1h-1zM20 7h1v1h-1zM21 7h1v1h-1zM24 7h1v1h-1zM26 7h1v1h-1zM27 7h1v1h-1zM28 7h1v1h-1zM0 8h1v1h-1zM4 8h1v1h-1zM6 8h1v1h-1zM7 8h1v1h-1zM8 8h1v1h-1zM9 8h1v1h-1zM10 8h1v1h-1zM14 8h1v1h-1zM15 8h1v1h-1zM16 8h1v1h-1zM20 8h1v1h-1zM23 8h1v1h-1zM29 8h1v1h-1zM30 8h1v1h-1zM31 8h1v1h-1zM32 8h1v1h-1zM33 8h1v1h-1zM36 8h1v1h-1zM0 9h1v1h-1zM1 9h1v1h-1zM3 9h1v1h-1zM4 9h1v1h-1zM7 9h1v1h-1zM8 9h1v1h-1zM13 9h1v1h-1zM17 9h1v1h-1zM18 9h1v1h-1zM19 9h1v1h-1zM22 9h1v1h-1zM24 9h1v1h-1zM25 9h1v1h-1zM26 9h1v1h-1zM27 9h1v1h-1zM28 9h1v1h-1zM29 9h1v1h-1zM32 9h1v1h-1zM33 9h1v1h-1zM35 9h1v1h-1zM0 10h1v1h-1zM3 10h1v1h-1zM4 10h1v1h-1zM5 10h1v1h-1zM6 10h1v1h-1zM8 10h1v1h-1zM14 10h1v1h-1zM15 10h1v1h-1zM18 10h1v1h-1zM19 10h1v1h-1zM22 10h1v1h-1zM23 10h1v1h-1zM24 10h1v1h-1zM25 10h1v1h-1zM27 10h1v1h-1zM29 10h1v1h-1zM31 10h1v1h-1zM34 10h1v1h-1zM0 11h1v1h-1zM1 11h1v1h-1zM3 11h1v1h-1zM5 11h1v1h-1zM7 11h1v1h-1zM8 11h1v1h-1zM9 11h1v1h-1zM10 11h1v1h-1zM13 11h1v1h-1zM15 11h1v1h-1zM16 11h1v1h-1zM17 11h1v1h-1zM18 11h1v1h-1zM19 11h1v1h-1zM20 11h1v1h-1zM21 11h1v1h-1zM23 11h1v1h-1zM29 11h1v1h-1zM31 11h1v1h-1zM34 11h1v1h-1zM35 11h1v1h-1zM1 12h1v1h-1zM3 12h1v1h-1zM4 12h1v1h-1zM6 12h1v1h-1zM8 12h1v1h-1zM13 12h1v1h-1zM14 12h1v1h-1zM17 12h1v1h-1zM20 12h1v1h-1zM21 12h1v1h-1zM22 12h1v1h-1zM24 12h1v1h-1zM26 12h1v1h-1zM27 12h1v1h-1zM28 12h1v1h-1zM29 12h1v1h-1zM30 12h1v1h-1zM33 12h1v1h-1zM34 12h1v1h-1zM35 12h1v1h-1zM36 12h1v1h-1zM0 13h1v1h-1zM3 13h1v1h-1zM4 13h1v1h-1zM5 13h1v1h-1zM8 13h1v1h-1zM10 13h1v1h-1zM11 13h1v1h-1zM12 13h1v1h-1zM15 13h1v1h-1zM16 13h1v1h-1zM18 13h1v1h-1zM20 13h1v1h-1zM21 13h1v1h-1zM23 13h1v1h-1zM27 13h1v1h-1zM28 13h1v1h-1zM32 13h1v1h-1zM33 13h1v1h-1zM35 13h1v1h-1zM0 14h1v1h-1zM4 14h1v1h-1zM5 14h1v1h-1zM6 14h1v1h-1zM9 14h1v1h-1zM10 14h1v1h-1zM15 14h1v1h-1zM17 14h1v1h-1zM20 14h1v1h-1zM23 14h1v1h-1zM24 14h1v1h-1zM25 14h1v1h-1zM26 14h1v1h-1zM27 14h1v1h-1zM29 14h1v1h-1zM31 14h1v1h-1zM32 14h1v1h-1zM33 14h1v1h-1zM34 14h1v1h-1zM2 15h1v1h-1zM3 15h1v1h-1zM8 15h1v1h-1zM9 15h1v1h-1zM10 15h1v1h-1zM11 15h1v1h-1zM13 15h1v1h-1zM15 15h1v1h-1zM16 15h1v1h-1zM17 15h1v1h-1zM18 15h1v1h-1zM22 15h1v1h-1zM29 15h1v1h-1zM30 15h1v1h-1zM31 15h1v1h-1zM32 15h1v1h-1zM34 15h1v1h-1zM36 15h1v1h-1zM0 16h1v1h-1zM2 16h1v1h-1zM3 16h1v1h-1zM6 16h1v1h-1zM7 16h1v1h-1zM12 16h1v1h-1zM13 16h1v1h-1zM14 16h1v1h-1zM15 16h1v1h-1zM18 16h1v1h-1zM19 16h1v1h-1zM22 16h1v1h-1zM24 16h1v1h-1zM27 16h1v1h-1zM29 16h1v1h-1zM30 16h1v1h-1zM33 16h1v1h-1zM34 16h1v1h-1zM35 16h1v1h-1zM2 17h1v1h-1zM3 17h1v1h-1zM4 17h1v1h-1zM5 17h1v1h-1zM7 17h1v1h-1zM10 17h1v1h-1zM11 17h1v1h-1zM14 17h1v1h-1zM16 17h1v1h-1zM17 17h1v1h-1zM19 17h1v1h-1zM20 17h1v1h-1zM25 17h1v1h-1zM26 17h1v1h-1zM27 17h1v1h-1zM28 17h1v1h-1zM32 17h1v1h-1zM33 17h1v1h-1zM35 17h1v1h-1zM0 18h1v1h-1zM1 18h1v1h-1zM4 18h1v1h-1zM6 18h1v1h-1zM9 18h1v1h-1zM11 18h1v1h-1zM12 18h1v1h-1zM14 18h1v1h-1zM16 18h1v1h-1zM17 18h1v1h-1zM18 18h1v1h-1zM20 18h1v1h-1zM21 18h1v1h-1zM26 18h1v1h-1zM27 18h1v1h-1zM28 18h1v1h-1zM30 18h1v1h-1zM31 18h1v1h-1zM32 18h1v1h-1zM33 18h1v1h-1zM34 18h1v1h-1zM0 19h1v1h-1zM4 19h1v1h-1zM8 19h1v1h-1zM10 19h1v1h-1zM13 19h1v1h-1zM14 19h1v1h-1zM17 19h1v1h-1zM18 19h1v1h-1zM21 19h1v1h-1zM24 19h1v1h-1zM27 19h1v1h-1zM30 19h1v1h-1zM31 19h1v1h-1zM32 19h1v1h-1zM34 19h1v1h-1zM35 19h1v1h-1zM0 20h1v1h-1zM4 20h1v1h-1zM5 20h1v1h-1zM6 20h1v1h-1zM10 20h1v1h-1zM11 20h1v1h-1zM13 20h1v1h-1zM15 20h1v1h-1zM17 20h1v1h-1zM19 20h1v1h-1zM20 20h1v1h-1zM21 20h1v1h-1zM22 20h1v1h-1zM23 20h1v1h-1zM24 20h1v1h-1zM26 20h1v1h-1zM27 20h1v1h-1zM29 20h1v1h-1zM30 20h1v1h-1zM31 20h1v1h-1zM34 20h1v1h-1zM0 21h1v1h-1zM5 21h1v1h-1zM10 21h1v1h-1zM12 21h1v1h-1zM15 21h1v1h-1zM16 21h1v1h-1zM17 21h1v1h-1zM18 21h1v1h-1zM23 21h1v1h-1zM25 21h1v1h-1zM26 21h1v1h-1zM27 21h1v1h-1zM28 21h1v1h-1zM29 21h1v1h-1zM31 21h1v1h-1zM32 21h1v1h-1zM35 21h1v1h-1zM3 22h1v1h-1zM5 22h1v1h-1zM6 22h1v1h-1zM15 22h1v1h-1zM16 22h1v1h-1zM18 22h1v1h-1zM20 22h1v1h-1zM21 22h1v1h-1zM22 22h1v1h-1zM23 22h1v1h-1zM24 22h1v1h-1zM26 22h1v1h-1zM27 22h1v1h-1zM28 22h1v1h-1zM29 22h1v1h-1zM31 22h1v1h-1zM32 22h1v1h-1zM33 22h1v1h-1zM34 22h1v1h-1zM35 22h1v1h-1zM2 23h1v1h-1zM4 23h1v1h-1zM5 23h1v1h-1zM7 23h1v1h-1zM9 23h1v1h-1zM10 23h1v1h-1zM11 23h1v1h-1zM12 23h1v1h-1zM15 23h1v1h-1zM20 23h1v1h-1zM21 23h1v1h-1zM24 23h1v1h-1zM27 23h1v1h-1zM30 23h1v1h-1zM31 23h1v1h-1zM32 23h1v1h-1zM34 23h1v1h-1zM36 23h1v1h-1zM1 24h1v1h-1zM2 24h1v1h-1zM3 24h1v1h-1zM5 24h1v1h-1zM6 24h1v1h-1zM8 24h1v1h-1zM9 24h1v1h-1zM10 24h1v1h-1zM11 24h1v1h-1zM13 24h1v1h-1zM14 24h1v1h-1zM15 24h1v1h-1zM16 24h1v1h-1zM20 24h1v1h-1zM23 24h1v1h-1zM24 24h1v1h-1zM29 24h1v1h-1zM30 24h1v1h-1zM31 24h1v1h-1zM33 24h1v1h-1zM34 24h1v1h-1zM35 24h1v1h-1zM0 25h1v1h-1zM3 25h1v1h-1zM5 25h1v1h-1zM8 25h1v1h-1zM9 25h1v1h-1zM14 25h1v1h-1zM17 25h1v1h-1zM18 25h1v1h-1zM19 25h1v1h-1zM22 25h1v1h-1zM24 25h1v1h-1zM26 25h1v1h-1zM27 25h1v1h-1zM28 25h1v1h-1zM32 25h1v1h-1zM33 25h1v1h-1zM34 25h1v1h-1zM3 26h1v1h-1zM6 26h1v1h-1zM8 26h1v1h-1zM9 26h1v1h-1zM10 26h1v1h-1zM12 26h1v1h-1zM13 26h1v1h-1zM15 26h1v1h-1zM17 26h1v1h-1zM19 26h1v1h-1zM23 26h1v1h-1zM24 26h1v1h-1zM25 26h1v1h-1zM26 26h1v1h-1zM27 26h1v1h-1zM29 26h1v1h-1zM31 26h1v1h-1zM32 26h1v1h-1zM34 26h1v1h-1zM2 27h1v1h-1zM5 27h1v1h-1zM7 27h1v1h-1zM9 27h1v1h-1zM10 27h1v1h-1zM11 27h1v1h-1zM12 27h1v1h-1zM14 27h1v1h-1zM15 27h1v1h-1zM16 27h1v1h-1zM17 27h1v1h-1zM18 27h1v1h-1zM19 27h1v1h-1zM20 27h1v1h-1zM21 27h1v1h-1zM23 27h1v1h-1zM27 27h1v1h-1zM29 27h1v1h-1zM34 27h1v1h-1zM35 27h1v1h-1zM0 28h1v1h-1zM1 28h1v1h-1zM2 28h1v1h-1zM4 28h1v1h-1zM6 28h1v1h-1zM7 28h1v1h-1zM8 28h1v1h-1zM11 28h1v1h-1zM17 28h1v1h-1zM20 28h1v1h-1zM21 28h1v1h-1zM22 28h1v1h-1zM24 28h1v1h-1zM27 28h1v1h-1zM28 28h1v1h-1zM29 28h1v1h-1zM30 28h1v1h-1zM31 28h1v1h-1zM32 28h1v1h-1zM33 28h1v1h-1zM36 28h1v1h-1zM8 29h1v1h-1zM10 29h1v1h-1zM11 29h1v1h-1zM14 29h1v1h-1zM15 29h1v1h-1zM16 29h1v1h-1zM18 29h1v1h-1zM20 29h1v1h-1zM21 29h1v1h-1zM23 29h1v1h-1zM24 29h1v1h-1zM26 29h1v1h-1zM27 29h1v1h-1zM28 29h1v1h-1zM32 29h1v1h-1zM0 30h1v1h-1zM1 30h1v1h-1zM2 30h1v1h-1zM3 30h1v1h-1zM4 30h1v1h-1zM5 30h1v1h-1zM6 30h1v1h-1zM8 30h1v1h-1zM10 30h1v1h-1zM15 30h1v1h-1zM17 30h1v1h-1zM20 30h1v1h-1zM23 30h1v1h-1zM28 30h1v1h-1zM30 30h1v1h-1zM32 30h1v1h-1zM35 30h1v1h-1zM0 31h1v1h-1zM6 31h1v1h-1zM9 31h1v1h-1zM10 31h1v1h-1zM13 31h1v1h-1zM15 31h1v1h-1zM16 31h1v1h-1zM17 31h1v1h-1zM18 31h1v1h-1zM22 31h1v1h-1zM23 31h1v1h-1zM24 31h1v1h-1zM26 31h1v1h-1zM28 31h1v1h-1zM32 31h1v1h-1zM33 31h1v1h-1zM34 31h1v1h-1zM36 31h1v1h-1zM0 32h1v1h-1zM2 32h1v1h-1zM3 32h1v1h-1zM4 32h1v1h-1zM6 32h1v1h-1zM8 32h1v1h-1zM11 32h1v1h-1zM12 32h1v1h-1zM13 32h1v1h-1zM15 32h1v1h-1zM18 32h1v1h-1zM19 32h1v1h-1zM22 32h1v1h-1zM24 32h1v1h-1zM28 32h1v1h-1zM29 32h1v1h-1zM30 32h1v1h-1zM31 32h1v1h-1zM32 32h1v1h-1zM33 32h1v1h-1zM34 32h1v1h-1zM35 32h1v1h-1zM0 33h1v1h-1zM2 33h1v1h-1zM3 33h1v1h-1zM4 33h1v1h-1zM6 33h1v1h-1zM10 33h1v1h-1zM14 33h1v1h-1zM16 33h1v1h-1zM19 33h1v1h-1zM20 33h1v1h-1zM21 33h1v1h-1zM23 33h1v1h-1zM26 33h1v1h-1zM27 33h1v1h-1zM28 33h1v1h-1zM29 33h1v1h-1zM30 33h1v1h-1zM31 33h1v1h-1zM33 33h1v1h-1zM34 33h1v1h-1zM36 33h1v1h-1zM0 34h1v1h-1zM2 34h1v1h-1zM3 34h1v1h-1zM4 34h1v1h-1zM6 34h1v1h-1zM9 34h1v1h-1zM12 34h1v1h-1zM14 34h1v1h-1zM16 34h1v1h-1zM20 34h1v1h-1zM23 34h1v1h-1zM27 34h1v1h-1zM28 34h1v1h-1zM30 34h1v1h-1zM0 35h1v1h-1zM6 35h1v1h-1zM9 35h1v1h-1zM14 35h1v1h-1zM17 35h1v1h-1zM18 35h1v1h-1zM21 35h1v1h-1zM22 35h1v1h-1zM24 35h1v1h-1zM26 35h1v1h-1zM32 35h1v1h-1zM34 35h1v1h-1zM35 35h1v1h-1zM0 36h1v1h-1zM1 36h1v1h-1zM2 36h1v1h-1zM3 36h1v1h-1zM4 36h1v1h-1zM5 36h1v1h-1zM6 36h1v1h-1zM8 36h1v1h-1zM10 36h1v1h-1zM12 36h1v1h-1zM13 36h1v1h-1zM14 36h1v1h-1zM15 36h1v1h-1zM17 36h1v1h-1zM19 36h1v1h-1zM20 36h1v1h-1zM21 36h1v1h-1zM22 36h1v1h-1zM23 36h1v1h-1zM29 36h1v1h-1zM30 36h1v1h-1zM31 36h1v1h-1zM33 36h1v1h-1zM34 36h1v1h-1zM35 36h1v1h-1zM36 36h1v1h-1z"/></svg>', QR_SITO='<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 37 37" shape-rendering="crispEdges"><rect x="-2" y="-2" width="37" height="37" fill="#fff"/><path fill="#06333a" d="M0 0h1v1h-1zM1 0h1v1h-1zM2 0h1v1h-1zM3 0h1v1h-1zM4 0h1v1h-1zM5 0h1v1h-1zM6 0h1v1h-1zM8 0h1v1h-1zM9 0h1v1h-1zM11 0h1v1h-1zM13 0h1v1h-1zM15 0h1v1h-1zM16 0h1v1h-1zM18 0h1v1h-1zM20 0h1v1h-1zM23 0h1v1h-1zM26 0h1v1h-1zM27 0h1v1h-1zM28 0h1v1h-1zM29 0h1v1h-1zM30 0h1v1h-1zM31 0h1v1h-1zM32 0h1v1h-1zM0 1h1v1h-1zM6 1h1v1h-1zM11 1h1v1h-1zM12 1h1v1h-1zM13 1h1v1h-1zM14 1h1v1h-1zM16 1h1v1h-1zM18 1h1v1h-1zM19 1h1v1h-1zM20 1h1v1h-1zM24 1h1v1h-1zM26 1h1v1h-1zM32 1h1v1h-1zM0 2h1v1h-1zM2 2h1v1h-1zM3 2h1v1h-1zM4 2h1v1h-1zM6 2h1v1h-1zM10 2h1v1h-1zM11 2h1v1h-1zM12 2h1v1h-1zM14 2h1v1h-1zM17 2h1v1h-1zM18 2h1v1h-1zM20 2h1v1h-1zM21 2h1v1h-1zM23 2h1v1h-1zM24 2h1v1h-1zM26 2h1v1h-1zM28 2h1v1h-1zM29 2h1v1h-1zM30 2h1v1h-1zM32 2h1v1h-1zM0 3h1v1h-1zM2 3h1v1h-1zM3 3h1v1h-1zM4 3h1v1h-1zM6 3h1v1h-1zM8 3h1v1h-1zM9 3h1v1h-1zM16 3h1v1h-1zM17 3h1v1h-1zM21 3h1v1h-1zM22 3h1v1h-1zM23 3h1v1h-1zM26 3h1v1h-1zM28 3h1v1h-1zM29 3h1v1h-1zM30 3h1v1h-1zM32 3h1v1h-1zM0 4h1v1h-1zM2 4h1v1h-1zM3 4h1v1h-1zM4 4h1v1h-1zM6 4h1v1h-1zM8 4h1v1h-1zM11 4h1v1h-1zM13 4h1v1h-1zM16 4h1v1h-1zM17 4h1v1h-1zM19 4h1v1h-1zM21 4h1v1h-1zM22 4h1v1h-1zM26 4h1v1h-1zM28 4h1v1h-1zM29 4h1v1h-1zM30 4h1v1h-1zM32 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM8 5h1v1h-1zM9 5h1v1h-1zM11 5h1v1h-1zM12 5h1v1h-1zM13 5h1v1h-1zM15 5h1v1h-1zM17 5h1v1h-1zM20 5h1v1h-1zM21 5h1v1h-1zM22 5h1v1h-1zM23 5h1v1h-1zM24 5h1v1h-1zM26 5h1v1h-1zM32 5h1v1h-1zM0 6h1v1h-1zM1 6h1v1h-1zM2 6h1v1h-1zM3 6h1v1h-1zM4 6h1v1h-1zM5 6h1v1h-1zM6 6h1v1h-1zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h1v1h-1zM24 6h1v1h-1zM26 6h1v1h-1zM27 6h1v1h-1zM28 6h1v1h-1zM29 6h1v1h-1zM30 6h1v1h-1zM31 6h1v1h-1zM32 6h1v1h-1zM8 7h1v1h-1zM10 7h1v1h-1zM11 7h1v1h-1zM12 7h1v1h-1zM14 7h1v1h-1zM17 7h1v1h-1zM18 7h1v1h-1zM19 7h1v1h-1zM20 7h1v1h-1zM21 7h1v1h-1zM24 7h1v1h-1zM0 8h1v1h-1zM4 8h1v1h-1zM6 8h1v1h-1zM7 8h1v1h-1zM8 8h1v1h-1zM9 8h1v1h-1zM10 8h1v1h-1zM12 8h1v1h-1zM15 8h1v1h-1zM17 8h1v1h-1zM18 8h1v1h-1zM21 8h1v1h-1zM22 8h1v1h-1zM23 8h1v1h-1zM25 8h1v1h-1zM26 8h1v1h-1zM27 8h1v1h-1zM28 8h1v1h-1zM29 8h1v1h-1zM32 8h1v1h-1zM0 9h1v1h-1zM1 9h1v1h-1zM3 9h1v1h-1zM4 9h1v1h-1zM5 9h1v1h-1zM7 9h1v1h-1zM8 9h1v1h-1zM9 9h1v1h-1zM15 9h1v1h-1zM16 9h1v1h-1zM17 9h1v1h-1zM21 9h1v1h-1zM22 9h1v1h-1zM23 9h1v1h-1zM25 9h1v1h-1zM29 9h1v1h-1zM30 9h1v1h-1zM3 10h1v1h-1zM5 10h1v1h-1zM6 10h1v1h-1zM8 10h1v1h-1zM9 10h1v1h-1zM11 10h1v1h-1zM13 10h1v1h-1zM14 10h1v1h-1zM15 10h1v1h-1zM18 10h1v1h-1zM20 10h1v1h-1zM23 10h1v1h-1zM24 10h1v1h-1zM25 10h1v1h-1zM26 10h1v1h-1zM29 10h1v1h-1zM0 11h1v1h-1zM2 11h1v1h-1zM3 11h1v1h-1zM4 11h1v1h-1zM5 11h1v1h-1zM7 11h1v1h-1zM8 11h1v1h-1zM10 11h1v1h-1zM11 11h1v1h-1zM12 11h1v1h-1zM13 11h1v1h-1zM16 11h1v1h-1zM22 11h1v1h-1zM26 11h1v1h-1zM31 11h1v1h-1zM0 12h1v1h-1zM5 12h1v1h-1zM6 12h1v1h-1zM9 12h1v1h-1zM10 12h1v1h-1zM12 12h1v1h-1zM13 12h1v1h-1zM16 12h1v1h-1zM22 12h1v1h-1zM24 12h1v1h-1zM26 12h1v1h-1zM28 12h1v1h-1zM29 12h1v1h-1zM32 12h1v1h-1zM0 13h1v1h-1zM4 13h1v1h-1zM7 13h1v1h-1zM8 13h1v1h-1zM10 13h1v1h-1zM11 13h1v1h-1zM14 13h1v1h-1zM17 13h1v1h-1zM18 13h1v1h-1zM19 13h1v1h-1zM20 13h1v1h-1zM24 13h1v1h-1zM25 13h1v1h-1zM27 13h1v1h-1zM29 13h1v1h-1zM0 14h1v1h-1zM2 14h1v1h-1zM3 14h1v1h-1zM5 14h1v1h-1zM6 14h1v1h-1zM8 14h1v1h-1zM9 14h1v1h-1zM14 14h1v1h-1zM15 14h1v1h-1zM18 14h1v1h-1zM20 14h1v1h-1zM21 14h1v1h-1zM22 14h1v1h-1zM23 14h1v1h-1zM24 14h1v1h-1zM25 14h1v1h-1zM26 14h1v1h-1zM28 14h1v1h-1zM31 14h1v1h-1zM0 15h1v1h-1zM1 15h1v1h-1zM2 15h1v1h-1zM4 15h1v1h-1zM5 15h1v1h-1zM7 15h1v1h-1zM8 15h1v1h-1zM9 15h1v1h-1zM11 15h1v1h-1zM14 15h1v1h-1zM15 15h1v1h-1zM16 15h1v1h-1zM17 15h1v1h-1zM18 15h1v1h-1zM21 15h1v1h-1zM22 15h1v1h-1zM23 15h1v1h-1zM25 15h1v1h-1zM26 15h1v1h-1zM27 15h1v1h-1zM28 15h1v1h-1zM0 16h1v1h-1zM1 16h1v1h-1zM3 16h1v1h-1zM4 16h1v1h-1zM6 16h1v1h-1zM7 16h1v1h-1zM10 16h1v1h-1zM13 16h1v1h-1zM14 16h1v1h-1zM16 16h1v1h-1zM17 16h1v1h-1zM19 16h1v1h-1zM20 16h1v1h-1zM21 16h1v1h-1zM22 16h1v1h-1zM26 16h1v1h-1zM28 16h1v1h-1zM31 16h1v1h-1zM3 17h1v1h-1zM4 17h1v1h-1zM5 17h1v1h-1zM10 17h1v1h-1zM11 17h1v1h-1zM15 17h1v1h-1zM16 17h1v1h-1zM23 17h1v1h-1zM29 17h1v1h-1zM30 17h1v1h-1zM31 17h1v1h-1zM0 18h1v1h-1zM1 18h1v1h-1zM4 18h1v1h-1zM6 18h1v1h-1zM7 18h1v1h-1zM9 18h1v1h-1zM10 18h1v1h-1zM13 18h1v1h-1zM15 18h1v1h-1zM17 18h1v1h-1zM21 18h1v1h-1zM22 18h1v1h-1zM23 18h1v1h-1zM25 18h1v1h-1zM27 18h1v1h-1zM29 18h1v1h-1zM31 18h1v1h-1zM1 19h1v1h-1zM2 19h1v1h-1zM5 19h1v1h-1zM8 19h1v1h-1zM11 19h1v1h-1zM12 19h1v1h-1zM17 19h1v1h-1zM18 19h1v1h-1zM19 19h1v1h-1zM20 19h1v1h-1zM21 19h1v1h-1zM23 19h1v1h-1zM27 19h1v1h-1zM31 19h1v1h-1zM32 19h1v1h-1zM1 20h1v1h-1zM2 20h1v1h-1zM6 20h1v1h-1zM7 20h1v1h-1zM9 20h1v1h-1zM10 20h1v1h-1zM12 20h1v1h-1zM14 20h1v1h-1zM15 20h1v1h-1zM18 20h1v1h-1zM20 20h1v1h-1zM24 20h1v1h-1zM26 20h1v1h-1zM28 20h1v1h-1zM29 20h1v1h-1zM31 20h1v1h-1zM32 20h1v1h-1zM0 21h1v1h-1zM2 21h1v1h-1zM3 21h1v1h-1zM7 21h1v1h-1zM8 21h1v1h-1zM10 21h1v1h-1zM11 21h1v1h-1zM12 21h1v1h-1zM13 21h1v1h-1zM16 21h1v1h-1zM19 21h1v1h-1zM21 21h1v1h-1zM22 21h1v1h-1zM23 21h1v1h-1zM25 21h1v1h-1zM27 21h1v1h-1zM29 21h1v1h-1zM31 21h1v1h-1zM2 22h1v1h-1zM3 22h1v1h-1zM6 22h1v1h-1zM9 22h1v1h-1zM10 22h1v1h-1zM11 22h1v1h-1zM12 22h1v1h-1zM13 22h1v1h-1zM16 22h1v1h-1zM17 22h1v1h-1zM18 22h1v1h-1zM19 22h1v1h-1zM21 22h1v1h-1zM22 22h1v1h-1zM23 22h1v1h-1zM29 22h1v1h-1zM31 22h1v1h-1zM4 23h1v1h-1zM9 23h1v1h-1zM10 23h1v1h-1zM17 23h1v1h-1zM18 23h1v1h-1zM19 23h1v1h-1zM20 23h1v1h-1zM21 23h1v1h-1zM22 23h1v1h-1zM24 23h1v1h-1zM27 23h1v1h-1zM28 23h1v1h-1zM31 23h1v1h-1zM32 23h1v1h-1zM0 24h1v1h-1zM1 24h1v1h-1zM2 24h1v1h-1zM5 24h1v1h-1zM6 24h1v1h-1zM7 24h1v1h-1zM10 24h1v1h-1zM11 24h1v1h-1zM12 24h1v1h-1zM14 24h1v1h-1zM15 24h1v1h-1zM16 24h1v1h-1zM17 24h1v1h-1zM20 24h1v1h-1zM21 24h1v1h-1zM23 24h1v1h-1zM24 24h1v1h-1zM25 24h1v1h-1zM26 24h1v1h-1zM27 24h1v1h-1zM28 24h1v1h-1zM31 24h1v1h-1zM8 25h1v1h-1zM10 25h1v1h-1zM11 25h1v1h-1zM16 25h1v1h-1zM17 25h1v1h-1zM20 25h1v1h-1zM21 25h1v1h-1zM22 25h1v1h-1zM23 25h1v1h-1zM24 25h1v1h-1zM28 25h1v1h-1zM30 25h1v1h-1zM31 25h1v1h-1zM0 26h1v1h-1zM1 26h1v1h-1zM2 26h1v1h-1zM3 26h1v1h-1zM4 26h1v1h-1zM5 26h1v1h-1zM6 26h1v1h-1zM8 26h1v1h-1zM9 26h1v1h-1zM10 26h1v1h-1zM13 26h1v1h-1zM14 26h1v1h-1zM15 26h1v1h-1zM18 26h1v1h-1zM24 26h1v1h-1zM26 26h1v1h-1zM28 26h1v1h-1zM29 26h1v1h-1zM31 26h1v1h-1zM0 27h1v1h-1zM6 27h1v1h-1zM10 27h1v1h-1zM11 27h1v1h-1zM12 27h1v1h-1zM14 27h1v1h-1zM15 27h1v1h-1zM20 27h1v1h-1zM22 27h1v1h-1zM24 27h1v1h-1zM28 27h1v1h-1zM32 27h1v1h-1zM0 28h1v1h-1zM2 28h1v1h-1zM3 28h1v1h-1zM4 28h1v1h-1zM6 28h1v1h-1zM8 28h1v1h-1zM9 28h1v1h-1zM12 28h1v1h-1zM15 28h1v1h-1zM16 28h1v1h-1zM19 28h1v1h-1zM22 28h1v1h-1zM24 28h1v1h-1zM25 28h1v1h-1zM26 28h1v1h-1zM27 28h1v1h-1zM28 28h1v1h-1zM29 28h1v1h-1zM31 28h1v1h-1zM32 28h1v1h-1zM0 29h1v1h-1zM2 29h1v1h-1zM3 29h1v1h-1zM4 29h1v1h-1zM6 29h1v1h-1zM12 29h1v1h-1zM13 29h1v1h-1zM18 29h1v1h-1zM19 29h1v1h-1zM20 29h1v1h-1zM23 29h1v1h-1zM26 29h1v1h-1zM27 29h1v1h-1zM28 29h1v1h-1zM29 29h1v1h-1zM31 29h1v1h-1zM0 30h1v1h-1zM2 30h1v1h-1zM3 30h1v1h-1zM4 30h1v1h-1zM6 30h1v1h-1zM10 30h1v1h-1zM11 30h1v1h-1zM14 30h1v1h-1zM15 30h1v1h-1zM17 30h1v1h-1zM18 30h1v1h-1zM20 30h1v1h-1zM22 30h1v1h-1zM24 30h1v1h-1zM26 30h1v1h-1zM27 30h1v1h-1zM28 30h1v1h-1zM30 30h1v1h-1zM0 31h1v1h-1zM6 31h1v1h-1zM12 31h1v1h-1zM13 31h1v1h-1zM14 31h1v1h-1zM15 31h1v1h-1zM16 31h1v1h-1zM17 31h1v1h-1zM21 31h1v1h-1zM22 31h1v1h-1zM23 31h1v1h-1zM24 31h1v1h-1zM26 31h1v1h-1zM0 32h1v1h-1zM1 32h1v1h-1zM2 32h1v1h-1zM3 32h1v1h-1zM4 32h1v1h-1zM5 32h1v1h-1zM6 32h1v1h-1zM8 32h1v1h-1zM9 32h1v1h-1zM11 32h1v1h-1zM14 32h1v1h-1zM17 32h1v1h-1zM19 32h1v1h-1zM21 32h1v1h-1zM23 32h1v1h-1zM24 32h1v1h-1zM26 32h1v1h-1zM32 32h1v1h-1z"/></svg>', LOGO='https://popstoph24.it/assets/logo.png';
  const ICONA=n=>/acqua|water/i.test(n)?'💧':/pepper|cola|fanta|sprite|bibit|soda|tè|the |estath|succo|drink|lattina|ml\b/i.test(n)?'🥤':/nutella|cioccol|kinder|lion|kitkat|bueno|snicker|twix|mars|milka/i.test(n)?'🍫':/rasoi|gillette|venus|sapone|shampoo|dentifric|urine|test|cerott/i.test(n)?'🧴':/patatin|chips|pringles|takis|fonzies/i.test(n)?'🍟':'🛒';
  function pagLocandina(o,its,kick,titolo,sotto,foto){
    const n=its.length, col=n<=8?2:n<=15?3:4, righe=Math.max(1,Math.ceil(n/col));
    const hRiga=Math.min(48,Math.floor((146-(righe-1)*4)/righe));
    const ph=Math.max(16,Math.min(40,hRiga-8)), fn=col===2?(hRiga>34?13:11.5):col===3?10:8.5, fp=col===2?(hRiga>34?30:24):col===3?20:16;
    const card=x=>{ const u=foto&&foto[x.n];
      return `<div class="card"><div class="tag">−50%</div><div class="ph">${u?`<img src="${esc(u)}" alt="">`:`<span class="no">${ICONA(x.n)}</span>`}</div>
      <div class="tx"><div class="nm">${esc(x.n)}</div>${x.dove.length?`<div class="ps">📍 ${x.dove.map(d=>POS[d.m]+' · scomparto '+d.s).join(' · ')}</div>`:''}
      <div class="pr">${x.pm?`<span class="old">${f2(x.pm)}</span>`:''}<span class="new">${x.pm50!=null?f2(x.pm50):''}</span></div></div></div>`; };
    return `<div class="pg"><div class="hd"><div class="burst"><b>−50%</b><span>METÀ PREZZO</span></div>
      <img class="lg" src="${LOGO}" alt="Pop Stop h24"><div class="k">${kick}</div><h1>${titolo}</h1><p>${sotto}</p></div>
      <div class="info"><span>🟡 Cerca il <b>pallino giallo</b> sullo scomparto: paghi la metà!</span><span class="chip">dal ${dt(o.da)} al <i>${dt(o.a)}</i> · fino a esaurimento</span></div>
      <div class="grid" style="grid-template-columns:repeat(${col},1fr);--ph:${ph}mm;--fn:${fn}pt;--fp:${fp}pt;--h:${hRiga}mm">${its.map(card).join('')}</div>
      <div class="ft"><img class="flg" src="${LOGO}" alt=""><div class="h24">SEMPRE APERTI<small>24 ORE SU 24 · GIORNO E NOTTE</small><span>📍 Viale G. Marconi 79, Casavatore<br>🌐 popstoph24.it</span></div>
        <div class="qr"><div>${QR_ORDINA}</div><b>Ordina a casa 🛵</b><small>Glovo · Just Eat · Deliveroo · Alfonsino</small></div>
        <div class="qr"><div>${QR_SITO}</div><b>Scopri tutto</b><small>prodotti, offerte e novità</small></div></div></div>`;
  }
  // cartelli per i rider (11/12): un poster A4 IT/EN + 4 etichette, una per macchina (1–4 da sinistra)
  const QR_WA='<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 45 45" shape-rendering="crispEdges"><rect x="-2" y="-2" width="45" height="45" fill="#fff"/><path fill="#06333a" d="M0 0h1v1h-1zM1 0h1v1h-1zM2 0h1v1h-1zM3 0h1v1h-1zM4 0h1v1h-1zM5 0h1v1h-1zM6 0h1v1h-1zM9 0h1v1h-1zM16 0h1v1h-1zM17 0h1v1h-1zM18 0h1v1h-1zM22 0h1v1h-1zM24 0h1v1h-1zM26 0h1v1h-1zM28 0h1v1h-1zM30 0h1v1h-1zM32 0h1v1h-1zM34 0h1v1h-1zM35 0h1v1h-1zM36 0h1v1h-1zM37 0h1v1h-1zM38 0h1v1h-1zM39 0h1v1h-1zM40 0h1v1h-1zM0 1h1v1h-1zM6 1h1v1h-1zM8 1h1v1h-1zM9 1h1v1h-1zM12 1h1v1h-1zM18 1h1v1h-1zM21 1h1v1h-1zM22 1h1v1h-1zM24 1h1v1h-1zM28 1h1v1h-1zM32 1h1v1h-1zM34 1h1v1h-1zM40 1h1v1h-1zM0 2h1v1h-1zM2 2h1v1h-1zM3 2h1v1h-1zM4 2h1v1h-1zM6 2h1v1h-1zM8 2h1v1h-1zM9 2h1v1h-1zM11 2h1v1h-1zM12 2h1v1h-1zM16 2h1v1h-1zM19 2h1v1h-1zM23 2h1v1h-1zM26 2h1v1h-1zM28 2h1v1h-1zM30 2h1v1h-1zM34 2h1v1h-1zM36 2h1v1h-1zM37 2h1v1h-1zM38 2h1v1h-1zM40 2h1v1h-1zM0 3h1v1h-1zM2 3h1v1h-1zM3 3h1v1h-1zM4 3h1v1h-1zM6 3h1v1h-1zM8 3h1v1h-1zM10 3h1v1h-1zM11 3h1v1h-1zM13 3h1v1h-1zM18 3h1v1h-1zM20 3h1v1h-1zM23 3h1v1h-1zM24 3h1v1h-1zM25 3h1v1h-1zM27 3h1v1h-1zM29 3h1v1h-1zM30 3h1v1h-1zM32 3h1v1h-1zM34 3h1v1h-1zM36 3h1v1h-1zM37 3h1v1h-1zM38 3h1v1h-1zM40 3h1v1h-1zM0 4h1v1h-1zM2 4h1v1h-1zM3 4h1v1h-1zM4 4h1v1h-1zM6 4h1v1h-1zM11 4h1v1h-1zM14 4h1v1h-1zM19 4h1v1h-1zM20 4h1v1h-1zM21 4h1v1h-1zM23 4h1v1h-1zM25 4h1v1h-1zM26 4h1v1h-1zM30 4h1v1h-1zM31 4h1v1h-1zM32 4h1v1h-1zM34 4h1v1h-1zM36 4h1v1h-1zM37 4h1v1h-1zM38 4h1v1h-1zM40 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM11 5h1v1h-1zM12 5h1v1h-1zM13 5h1v1h-1zM14 5h1v1h-1zM15 5h1v1h-1zM17 5h1v1h-1zM18 5h1v1h-1zM20 5h1v1h-1zM21 5h1v1h-1zM24 5h1v1h-1zM25 5h1v1h-1zM26 5h1v1h-1zM28 5h1v1h-1zM29 5h1v1h-1zM32 5h1v1h-1zM34 5h1v1h-1zM40 5h1v1h-1zM0 6h1v1h-1zM1 6h1v1h-1zM2 6h1v1h-1zM3 6h1v1h-1zM4 6h1v1h-1zM5 6h1v1h-1zM6 6h1v1h-1zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h1v1h-1zM24 6h1v1h-1zM26 6h1v1h-1zM28 6h1v1h-1zM30 6h1v1h-1zM32 6h1v1h-1zM34 6h1v1h-1zM35 6h1v1h-1zM36 6h1v1h-1zM37 6h1v1h-1zM38 6h1v1h-1zM39 6h1v1h-1zM40 6h1v1h-1zM8 7h1v1h-1zM9 7h1v1h-1zM10 7h1v1h-1zM12 7h1v1h-1zM13 7h1v1h-1zM14 7h1v1h-1zM16 7h1v1h-1zM20 7h1v1h-1zM23 7h1v1h-1zM26 7h1v1h-1zM28 7h1v1h-1zM0 8h1v1h-1zM6 8h1v1h-1zM8 8h1v1h-1zM10 8h1v1h-1zM12 8h1v1h-1zM14 8h1v1h-1zM15 8h1v1h-1zM16 8h1v1h-1zM17 8h1v1h-1zM18 8h1v1h-1zM20 8h1v1h-1zM23 8h1v1h-1zM25 8h1v1h-1zM27 8h1v1h-1zM29 8h1v1h-1zM32 8h1v1h-1zM33 8h1v1h-1zM34 8h1v1h-1zM37 8h1v1h-1zM38 8h1v1h-1zM39 8h1v1h-1zM2 9h1v1h-1zM3 9h1v1h-1zM4 9h1v1h-1zM8 9h1v1h-1zM10 9h1v1h-1zM12 9h1v1h-1zM17 9h1v1h-1zM19 9h1v1h-1zM20 9h1v1h-1zM21 9h1v1h-1zM23 9h1v1h-1zM24 9h1v1h-1zM27 9h1v1h-1zM28 9h1v1h-1zM29 9h1v1h-1zM30 9h1v1h-1zM31 9h1v1h-1zM33 9h1v1h-1zM35 9h1v1h-1zM36 9h1v1h-1zM0 10h1v1h-1zM3 10h1v1h-1zM6 10h1v1h-1zM7 10h1v1h-1zM8 10h1v1h-1zM9 10h1v1h-1zM13 10h1v1h-1zM14 10h1v1h-1zM16 10h1v1h-1zM17 10h1v1h-1zM22 10h1v1h-1zM24 10h1v1h-1zM25 10h1v1h-1zM27 10h1v1h-1zM28 10h1v1h-1zM29 10h1v1h-1zM32 10h1v1h-1zM33 10h1v1h-1zM35 10h1v1h-1zM36 10h1v1h-1zM2 11h1v1h-1zM3 11h1v1h-1zM4 11h1v1h-1zM7 11h1v1h-1zM10 11h1v1h-1zM14 11h1v1h-1zM18 11h1v1h-1zM20 11h1v1h-1zM22 11h1v1h-1zM28 11h1v1h-1zM31 11h1v1h-1zM32 11h1v1h-1zM34 11h1v1h-1zM35 11h1v1h-1zM36 11h1v1h-1zM37 11h1v1h-1zM39 11h1v1h-1zM0 12h1v1h-1zM1 12h1v1h-1zM2 12h1v1h-1zM3 12h1v1h-1zM4 12h1v1h-1zM5 12h1v1h-1zM6 12h1v1h-1zM8 12h1v1h-1zM9 12h1v1h-1zM10 12h1v1h-1zM11 12h1v1h-1zM13 12h1v1h-1zM15 12h1v1h-1zM18 12h1v1h-1zM19 12h1v1h-1zM20 12h1v1h-1zM22 12h1v1h-1zM23 12h1v1h-1zM24 12h1v1h-1zM26 12h1v1h-1zM27 12h1v1h-1zM28 12h1v1h-1zM30 12h1v1h-1zM32 12h1v1h-1zM33 12h1v1h-1zM34 12h1v1h-1zM40 12h1v1h-1zM0 13h1v1h-1zM2 13h1v1h-1zM3 13h1v1h-1zM5 13h1v1h-1zM7 13h1v1h-1zM9 13h1v1h-1zM14 13h1v1h-1zM15 13h1v1h-1zM17 13h1v1h-1zM18 13h1v1h-1zM20 13h1v1h-1zM24 13h1v1h-1zM26 13h1v1h-1zM27 13h1v1h-1zM28 13h1v1h-1zM30 13h1v1h-1zM31 13h1v1h-1zM32 13h1v1h-1zM33 13h1v1h-1zM34 13h1v1h-1zM36 13h1v1h-1zM37 13h1v1h-1zM39 13h1v1h-1zM40 13h1v1h-1zM3 14h1v1h-1zM4 14h1v1h-1zM6 14h1v1h-1zM7 14h1v1h-1zM11 14h1v1h-1zM12 14h1v1h-1zM13 14h1v1h-1zM14 14h1v1h-1zM15 14h1v1h-1zM17 14h1v1h-1zM19 14h1v1h-1zM21 14h1v1h-1zM22 14h1v1h-1zM26 14h1v1h-1zM27 14h1v1h-1zM32 14h1v1h-1zM33 14h1v1h-1zM36 14h1v1h-1zM1 15h1v1h-1zM4 15h1v1h-1zM7 15h1v1h-1zM12 15h1v1h-1zM16 15h1v1h-1zM19 15h1v1h-1zM23 15h1v1h-1zM27 15h1v1h-1zM28 15h1v1h-1zM31 15h1v1h-1zM33 15h1v1h-1zM35 15h1v1h-1zM36 15h1v1h-1zM37 15h1v1h-1zM38 15h1v1h-1zM40 15h1v1h-1zM1 16h1v1h-1zM2 16h1v1h-1zM3 16h1v1h-1zM4 16h1v1h-1zM6 16h1v1h-1zM7 16h1v1h-1zM9 16h1v1h-1zM11 16h1v1h-1zM12 16h1v1h-1zM13 16h1v1h-1zM14 16h1v1h-1zM15 16h1v1h-1zM16 16h1v1h-1zM17 16h1v1h-1zM19 16h1v1h-1zM20 16h1v1h-1zM23 16h1v1h-1zM24 16h1v1h-1zM25 16h1v1h-1zM27 16h1v1h-1zM29 16h1v1h-1zM30 16h1v1h-1zM31 16h1v1h-1zM33 16h1v1h-1zM35 16h1v1h-1zM38 16h1v1h-1zM39 16h1v1h-1zM2 17h1v1h-1zM3 17h1v1h-1zM7 17h1v1h-1zM9 17h1v1h-1zM11 17h1v1h-1zM15 17h1v1h-1zM16 17h1v1h-1zM17 17h1v1h-1zM18 17h1v1h-1zM19 17h1v1h-1zM20 17h1v1h-1zM22 17h1v1h-1zM23 17h1v1h-1zM26 17h1v1h-1zM27 17h1v1h-1zM28 17h1v1h-1zM32 17h1v1h-1zM33 17h1v1h-1zM34 17h1v1h-1zM35 17h1v1h-1zM36 17h1v1h-1zM39 17h1v1h-1zM40 17h1v1h-1zM1 18h1v1h-1zM2 18h1v1h-1zM3 18h1v1h-1zM6 18h1v1h-1zM7 18h1v1h-1zM8 18h1v1h-1zM12 18h1v1h-1zM13 18h1v1h-1zM15 18h1v1h-1zM16 18h1v1h-1zM19 18h1v1h-1zM20 18h1v1h-1zM21 18h1v1h-1zM22 18h1v1h-1zM23 18h1v1h-1zM25 18h1v1h-1zM27 18h1v1h-1zM28 18h1v1h-1zM29 18h1v1h-1zM31 18h1v1h-1zM35 18h1v1h-1zM36 18h1v1h-1zM37 18h1v1h-1zM40 18h1v1h-1zM0 19h1v1h-1zM1 19h1v1h-1zM4 19h1v1h-1zM7 19h1v1h-1zM10 19h1v1h-1zM14 19h1v1h-1zM15 19h1v1h-1zM17 19h1v1h-1zM18 19h1v1h-1zM22 19h1v1h-1zM31 19h1v1h-1zM33 19h1v1h-1zM36 19h1v1h-1zM37 19h1v1h-1zM39 19h1v1h-1zM40 19h1v1h-1zM4 20h1v1h-1zM6 20h1v1h-1zM7 20h1v1h-1zM9 20h1v1h-1zM10 20h1v1h-1zM11 20h1v1h-1zM12 20h1v1h-1zM15 20h1v1h-1zM16 20h1v1h-1zM20 20h1v1h-1zM21 20h1v1h-1zM24 20h1v1h-1zM25 20h1v1h-1zM26 20h1v1h-1zM29 20h1v1h-1zM30 20h1v1h-1zM35 20h1v1h-1zM38 20h1v1h-1zM40 20h1v1h-1zM1 21h1v1h-1zM3 21h1v1h-1zM8 21h1v1h-1zM14 21h1v1h-1zM18 21h1v1h-1zM19 21h1v1h-1zM21 21h1v1h-1zM23 21h1v1h-1zM26 21h1v1h-1zM27 21h1v1h-1zM28 21h1v1h-1zM31 21h1v1h-1zM34 21h1v1h-1zM36 21h1v1h-1zM37 21h1v1h-1zM3 22h1v1h-1zM4 22h1v1h-1zM6 22h1v1h-1zM7 22h1v1h-1zM9 22h1v1h-1zM13 22h1v1h-1zM16 22h1v1h-1zM17 22h1v1h-1zM21 22h1v1h-1zM25 22h1v1h-1zM27 22h1v1h-1zM28 22h1v1h-1zM30 22h1v1h-1zM32 22h1v1h-1zM33 22h1v1h-1zM35 22h1v1h-1zM36 22h1v1h-1zM37 22h1v1h-1zM1 23h1v1h-1zM5 23h1v1h-1zM9 23h1v1h-1zM12 23h1v1h-1zM13 23h1v1h-1zM14 23h1v1h-1zM16 23h1v1h-1zM18 23h1v1h-1zM22 23h1v1h-1zM23 23h1v1h-1zM26 23h1v1h-1zM27 23h1v1h-1zM34 23h1v1h-1zM35 23h1v1h-1zM36 23h1v1h-1zM37 23h1v1h-1zM40 23h1v1h-1zM0 24h1v1h-1zM1 24h1v1h-1zM2 24h1v1h-1zM3 24h1v1h-1zM4 24h1v1h-1zM6 24h1v1h-1zM7 24h1v1h-1zM9 24h1v1h-1zM10 24h1v1h-1zM12 24h1v1h-1zM13 24h1v1h-1zM18 24h1v1h-1zM19 24h1v1h-1zM22 24h1v1h-1zM26 24h1v1h-1zM27 24h1v1h-1zM28 24h1v1h-1zM30 24h1v1h-1zM32 24h1v1h-1zM33 24h1v1h-1zM34 24h1v1h-1zM35 24h1v1h-1zM37 24h1v1h-1zM39 24h1v1h-1zM40 24h1v1h-1zM0 25h1v1h-1zM7 25h1v1h-1zM9 25h1v1h-1zM10 25h1v1h-1zM14 25h1v1h-1zM16 25h1v1h-1zM19 25h1v1h-1zM22 25h1v1h-1zM23 25h1v1h-1zM24 25h1v1h-1zM26 25h1v1h-1zM27 25h1v1h-1zM28 25h1v1h-1zM30 25h1v1h-1zM31 25h1v1h-1zM34 25h1v1h-1zM35 25h1v1h-1zM36 25h1v1h-1zM37 25h1v1h-1zM40 25h1v1h-1zM0 26h1v1h-1zM1 26h1v1h-1zM2 26h1v1h-1zM5 26h1v1h-1zM6 26h1v1h-1zM8 26h1v1h-1zM9 26h1v1h-1zM10 26h1v1h-1zM12 26h1v1h-1zM13 26h1v1h-1zM15 26h1v1h-1zM16 26h1v1h-1zM21 26h1v1h-1zM22 26h1v1h-1zM27 26h1v1h-1zM28 26h1v1h-1zM32 26h1v1h-1zM33 26h1v1h-1zM36 26h1v1h-1zM0 27h1v1h-1zM1 27h1v1h-1zM2 27h1v1h-1zM4 27h1v1h-1zM7 27h1v1h-1zM8 27h1v1h-1zM9 27h1v1h-1zM10 27h1v1h-1zM11 27h1v1h-1zM13 27h1v1h-1zM14 27h1v1h-1zM19 27h1v1h-1zM23 27h1v1h-1zM24 27h1v1h-1zM26 27h1v1h-1zM31 27h1v1h-1zM34 27h1v1h-1zM35 27h1v1h-1zM36 27h1v1h-1zM37 27h1v1h-1zM38 27h1v1h-1zM40 27h1v1h-1zM0 28h1v1h-1zM1 28h1v1h-1zM2 28h1v1h-1zM6 28h1v1h-1zM7 28h1v1h-1zM8 28h1v1h-1zM9 28h1v1h-1zM11 28h1v1h-1zM14 28h1v1h-1zM17 28h1v1h-1zM18 28h1v1h-1zM20 28h1v1h-1zM24 28h1v1h-1zM25 28h1v1h-1zM26 28h1v1h-1zM28 28h1v1h-1zM29 28h1v1h-1zM30 28h1v1h-1zM31 28h1v1h-1zM35 28h1v1h-1zM37 28h1v1h-1zM38 28h1v1h-1zM40 28h1v1h-1zM0 29h1v1h-1zM1 29h1v1h-1zM3 29h1v1h-1zM5 29h1v1h-1zM7 29h1v1h-1zM9 29h1v1h-1zM10 29h1v1h-1zM11 29h1v1h-1zM13 29h1v1h-1zM16 29h1v1h-1zM22 29h1v1h-1zM23 29h1v1h-1zM26 29h1v1h-1zM27 29h1v1h-1zM28 29h1v1h-1zM31 29h1v1h-1zM32 29h1v1h-1zM34 29h1v1h-1zM35 29h1v1h-1zM36 29h1v1h-1zM37 29h1v1h-1zM39 29h1v1h-1zM40 29h1v1h-1zM0 30h1v1h-1zM1 30h1v1h-1zM2 30h1v1h-1zM4 30h1v1h-1zM5 30h1v1h-1zM6 30h1v1h-1zM7 30h1v1h-1zM8 30h1v1h-1zM11 30h1v1h-1zM14 30h1v1h-1zM16 30h1v1h-1zM18 30h1v1h-1zM19 30h1v1h-1zM22 30h1v1h-1zM23 30h1v1h-1zM24 30h1v1h-1zM26 30h1v1h-1zM27 30h1v1h-1zM28 30h1v1h-1zM30 30h1v1h-1zM31 30h1v1h-1zM33 30h1v1h-1zM35 30h1v1h-1zM36 30h1v1h-1zM38 30h1v1h-1zM39 30h1v1h-1zM40 30h1v1h-1zM0 31h1v1h-1zM4 31h1v1h-1zM8 31h1v1h-1zM12 31h1v1h-1zM18 31h1v1h-1zM23 31h1v1h-1zM24 31h1v1h-1zM30 31h1v1h-1zM31 31h1v1h-1zM34 31h1v1h-1zM37 31h1v1h-1zM40 31h1v1h-1zM0 32h1v1h-1zM2 32h1v1h-1zM3 32h1v1h-1zM5 32h1v1h-1zM6 32h1v1h-1zM7 32h1v1h-1zM8 32h1v1h-1zM11 32h1v1h-1zM12 32h1v1h-1zM14 32h1v1h-1zM16 32h1v1h-1zM17 32h1v1h-1zM20 32h1v1h-1zM25 32h1v1h-1zM27 32h1v1h-1zM29 32h1v1h-1zM30 32h1v1h-1zM32 32h1v1h-1zM33 32h1v1h-1zM34 32h1v1h-1zM35 32h1v1h-1zM36 32h1v1h-1zM37 32h1v1h-1zM38 32h1v1h-1zM39 32h1v1h-1zM8 33h1v1h-1zM9 33h1v1h-1zM10 33h1v1h-1zM14 33h1v1h-1zM15 33h1v1h-1zM18 33h1v1h-1zM19 33h1v1h-1zM21 33h1v1h-1zM23 33h1v1h-1zM25 33h1v1h-1zM27 33h1v1h-1zM31 33h1v1h-1zM32 33h1v1h-1zM36 33h1v1h-1zM39 33h1v1h-1zM0 34h1v1h-1zM1 34h1v1h-1zM2 34h1v1h-1zM3 34h1v1h-1zM4 34h1v1h-1zM5 34h1v1h-1zM6 34h1v1h-1zM9 34h1v1h-1zM11 34h1v1h-1zM13 34h1v1h-1zM14 34h1v1h-1zM16 34h1v1h-1zM18 34h1v1h-1zM22 34h1v1h-1zM24 34h1v1h-1zM27 34h1v1h-1zM29 34h1v1h-1zM30 34h1v1h-1zM31 34h1v1h-1zM32 34h1v1h-1zM34 34h1v1h-1zM36 34h1v1h-1zM37 34h1v1h-1zM39 34h1v1h-1zM0 35h1v1h-1zM6 35h1v1h-1zM9 35h1v1h-1zM12 35h1v1h-1zM16 35h1v1h-1zM21 35h1v1h-1zM24 35h1v1h-1zM26 35h1v1h-1zM30 35h1v1h-1zM32 35h1v1h-1zM36 35h1v1h-1zM37 35h1v1h-1zM39 35h1v1h-1zM0 36h1v1h-1zM2 36h1v1h-1zM3 36h1v1h-1zM4 36h1v1h-1zM6 36h1v1h-1zM11 36h1v1h-1zM12 36h1v1h-1zM14 36h1v1h-1zM17 36h1v1h-1zM18 36h1v1h-1zM19 36h1v1h-1zM21 36h1v1h-1zM23 36h1v1h-1zM24 36h1v1h-1zM27 36h1v1h-1zM28 36h1v1h-1zM30 36h1v1h-1zM31 36h1v1h-1zM32 36h1v1h-1zM33 36h1v1h-1zM34 36h1v1h-1zM35 36h1v1h-1zM36 36h1v1h-1zM37 36h1v1h-1zM40 36h1v1h-1zM0 37h1v1h-1zM2 37h1v1h-1zM3 37h1v1h-1zM4 37h1v1h-1zM6 37h1v1h-1zM10 37h1v1h-1zM12 37h1v1h-1zM13 37h1v1h-1zM14 37h1v1h-1zM19 37h1v1h-1zM23 37h1v1h-1zM25 37h1v1h-1zM26 37h1v1h-1zM28 37h1v1h-1zM29 37h1v1h-1zM31 37h1v1h-1zM35 37h1v1h-1zM40 37h1v1h-1zM0 38h1v1h-1zM2 38h1v1h-1zM3 38h1v1h-1zM4 38h1v1h-1zM6 38h1v1h-1zM10 38h1v1h-1zM12 38h1v1h-1zM13 38h1v1h-1zM16 38h1v1h-1zM18 38h1v1h-1zM21 38h1v1h-1zM22 38h1v1h-1zM27 38h1v1h-1zM29 38h1v1h-1zM31 38h1v1h-1zM33 38h1v1h-1zM34 38h1v1h-1zM35 38h1v1h-1zM36 38h1v1h-1zM37 38h1v1h-1zM0 39h1v1h-1zM6 39h1v1h-1zM9 39h1v1h-1zM10 39h1v1h-1zM11 39h1v1h-1zM12 39h1v1h-1zM13 39h1v1h-1zM14 39h1v1h-1zM15 39h1v1h-1zM17 39h1v1h-1zM18 39h1v1h-1zM19 39h1v1h-1zM20 39h1v1h-1zM22 39h1v1h-1zM23 39h1v1h-1zM24 39h1v1h-1zM27 39h1v1h-1zM28 39h1v1h-1zM30 39h1v1h-1zM34 39h1v1h-1zM36 39h1v1h-1zM38 39h1v1h-1zM40 39h1v1h-1zM0 40h1v1h-1zM1 40h1v1h-1zM2 40h1v1h-1zM3 40h1v1h-1zM4 40h1v1h-1zM5 40h1v1h-1zM6 40h1v1h-1zM8 40h1v1h-1zM9 40h1v1h-1zM10 40h1v1h-1zM11 40h1v1h-1zM12 40h1v1h-1zM13 40h1v1h-1zM14 40h1v1h-1zM15 40h1v1h-1zM17 40h1v1h-1zM20 40h1v1h-1zM25 40h1v1h-1zM27 40h1v1h-1zM29 40h1v1h-1zM31 40h1v1h-1zM34 40h1v1h-1zM35 40h1v1h-1zM36 40h1v1h-1zM38 40h1v1h-1z"/></svg>';
  window.psCartelliRider=function(){
    const css=`<style>.rd .hd h1{font-size:50pt}.rd .hd p{max-width:150mm}.rd .en{display:block;font-size:10.5pt;color:#5d7c81;font-weight:600;margin-top:1mm}
    .steps{flex:1;display:flex;flex-direction:column;gap:3.2mm;padding:2mm 10mm 4mm}.st{display:flex;gap:4mm;align-items:center;border:.6mm solid #d6e8ea;border-radius:5mm;padding:3mm 4mm;box-shadow:0 1.2mm 0 #0A8A8C}
    .st .n{flex:none;width:15mm;height:15mm;border-radius:50%;background:#0A8A8C;color:#fff;font-family:Anton,Impact,sans-serif;font-size:24pt;display:flex;align-items:center;justify-content:center}
    .st .e{flex:none;font-size:25pt}.st b{display:block;font-size:13.5pt;line-height:1.2}.st.big{border-color:#1db954;box-shadow:0 1.2mm 0 #1db954;background:#effbf3}.st.big .n{background:#1db954}
    .warn{margin:0 10mm 4mm;background:#FFD23F;border-radius:5mm;padding:3.5mm 5mm;font-weight:800;font-size:12.5pt;display:flex;gap:4mm;align-items:center}.warn .e{font-size:28pt}
    .dots{display:flex;gap:3mm;justify-content:center;margin:0 10mm 3mm}.dots i{width:34mm;height:16mm;border-radius:3mm;background:#e9eef0;display:flex;align-items:center;justify-content:center;font-style:normal;font-family:Anton,Impact,sans-serif;font-size:15pt;color:#06333a;border:.6mm solid #c9d6d8}
    .dots i.g{background:#1db954;color:#fff;border-color:#1db954;box-shadow:0 0 6mm #1db954}
    .lab{height:148.5mm;width:105mm;float:left;border:.3mm dashed #9bb;padding:8mm 7mm;display:flex;flex-direction:column;align-items:center;text-align:center;gap:3mm;position:relative}
    .lab .num{font-family:Anton,Impact,sans-serif;font-size:96pt;line-height:.9;color:#06333a}.lab .num small{display:block;font-size:15pt;letter-spacing:2px;color:#0A8A8C}
    .lab .gl{width:100%;border-radius:5mm;background:#1db954;color:#fff;padding:4mm;font-weight:900;font-size:15pt;line-height:1.15;box-shadow:0 0 0 1.2mm #b9f0cc}
    .lab .gl small{display:block;font-weight:600;font-size:10pt;opacity:.95;margin-top:1mm}.lab .ot{font-weight:800;font-size:12pt}.lab .ot small{display:block;font-weight:600;color:#5d7c81;font-size:9.5pt}
    .lab img{height:15mm;margin-top:auto}</style>`;
    const step=(n,e,it,en,big)=>`<div class="st ${big?'big':''}"><div class="n">${n}</div><div class="e">${e}</div><div><b>${it}</b><span class="en">${en}</span></div></div>`;
    const poster=`<div class="pg rd"><div class="hd"><img class="lg" src="${LOGO}" alt="Pop Stop h24"><div class="k">🛵 Rider · Glovo · Deliveroo · Just Eat · Alfonsino</div><h1>Ritira da <em>tutte</em> le macchine verdi</h1><p>Il tuo ordine può essere su 2, 3 o 4 macchine. Pick up from EVERY machine blinking green.</p></div>
      <div class="dots"><i class="g">1</i><i>2</i><i class="g">3</i><i class="g">4</i></div>
      <div class="steps">
        ${step(1,'🔑','Inserisci il codice di ritiro che vedi nella tua app.','Enter the pickup code from your app.')}
        ${step(2,'👀','Guarda TUTTE e 4 le macchine: ogni macchina con la luce VERDE che lampeggia ha prodotti del tuo ordine.','Look at ALL 4 machines: every one blinking GREEN has items of your order.',1)}
        ${step(3,'🧍','Se un cliente sta usando la macchina, aspetta che finisca.','If a customer is using the machine, wait until they finish.')}
        ${step(4,'⏳','La macchina dà UN prodotto alla volta: prendi ogni prodotto dallo sportello in basso, solo così esce il successivo. Ripeti finché la luce verde si spegne.','The machine drops ONE item at a time: take each item from the bottom door, only then the next one comes out. Repeat until the green light goes off.',1)}
        ${step(5,'✅','Prima di andare via: nessuna luce verde accesa e tutti i prodotti dell’ordine nella borsa.','Before leaving: no green light on and every item of the order in your bag.',1)}
      </div>
      <div class="warn"><span class="e">⚠️</span><span>Se salti una macchina il cliente riceve l'ordine incompleto e l'ordine viene segnalato.<span class="en" style="color:#06333a">If you skip a machine the customer gets an incomplete order.</span></span></div>
      <div class="ft"><img class="flg" src="${LOGO}" alt=""><div class="h24">SEMPRE APERTI<small>24 ORE SU 24 · GIORNO E NOTTE</small><span>📍 Viale G. Marconi 79, Casavatore<br>🌐 popstoph24.it</span></div>
        <div class="qr"><div>${QR_WA}</div><b>Problemi? 💬</b><small>Scrivici su WhatsApp<br>342 946 4365</small></div>
        <div class="qr"><div>${QR_SITO}</div><b>popstoph24.it</b><small>prodotti e novità</small></div></div></div>`;
    const lab=n=>`<div class="lab"><div class="num"><small>MACCHINA · MACHINE</small>${n}</div><div class="gl">🟢 Lampeggia verde?<br>Qui c'è una parte del tuo ordine<small>Blinking green? Part of your order is here</small></div>
      <div class="ot">✋ Esce un prodotto alla volta: prendilo dallo sportello e aspetta il prossimo<small>One item at a time: take it and wait for the next</small></div><div class="ot">👉 Controlla anche le altre 3 macchine<small>Check the other 3 machines too</small></div><img src="${LOGO}" alt=""></div>`;
    const etich=`<div class="pg" style="display:block">${[1,2,3,4].map(lab).join('')}</div>`;
    stampa('Cartelli rider – Pop Stop h24',css+poster+etich);
  };
  // Quadro progetti su Tecnomante (12/12): sezioni aggiornate per tecnomante-quadro.pages.dev/data/popstop.json
  window.psQuadroPopstop=async function(){
    const e2=v=>'€ '+(Math.round(v*100)/100).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2});
    const dK=d=>d.toLocaleDateString('sv-SE',{timeZone:'Europe/Rome'});
    const gL=k=>new Date(k+'T12:00:00').toLocaleDateString('it-IT',{weekday:'short',day:'2-digit',month:'2-digit'});
    const oggi=new Date(); const giorni=[]; for(let i=0;i<35;i++) giorni.push(dK(new Date(Date.now()-i*864e5)));
    const {data:vd}=await sb.from('docs').select('path,data').in('path',giorni.map(g=>'vendite/g-'+g));
    const V={}; (vd||[]).forEach(r=>V[r.path.slice(10)]=r.data||{});
    const tot=g=>{ const x=V[g]||{}; return (+x.euro||0)+(+x.euroDelivery||0); }, mac=g=>+(V[g]||{}).euro||0, del=g=>+(V[g]||{}).euroDelivery||0;
    const somma=(a,b)=>giorni.slice(a,b).reduce((s,g)=>s+tot(g),0);
    const lun=(()=>{ const d=new Date(); const w=(d.getDay()+6)%7; return dK(new Date(Date.now()-w*864e5)); })();
    const settGiorni=giorni.filter(g=>g>=lun), meseGiorni=giorni.filter(g=>g.slice(0,7)===giorni[0].slice(0,7));
    const [sum,ord,sm,off,nvs,nvi,dep,cur]=await Promise.all(['sales/summary','ordini/live','stock/macchine','offerte/corrente','nuovi/scelte','nuovi/idee','deposito/current','vendite/cursore'].map(leggi));
    const secs=[];
    const ult=cur&&(cur.ultimoTs||cur.ts); const fermo=ult&&Date.now()-Date.parse(ult)>6*3600e3;
    secs.push({title:'Stato dei dati',kind:'list',items:[{t:fermo?'Vendite Vado ferme':'Vendite aggiornate da Vado ogni 10 minuti',s:'Ultima vendita registrata: '+(ult?new Date(ult).toLocaleString('it-IT',{timeZone:'Europe/Rome',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'?')+' · fonte: gestionale popstoph24.it/gestione (server Supabase, via API Vado)',badge:fermo?'da controllare':'ok'}]});
    const mediaSett=giorni.slice(1,29).reduce((s,g)=>s+tot(g),0)/28;
    secs.push({title:'Incassi',kind:'stats',u:'https://popstoph24.it/gestione/',items:[
      {l:'Oggi (finora)',v:e2(tot(giorni[0])),sub:'macchine '+e2(mac(giorni[0]))+' · delivery '+e2(del(giorni[0]))},
      {l:'Ieri',v:e2(tot(giorni[1])),sub:gL(giorni[1])},
      {l:'Questa settimana',v:e2(settGiorni.reduce((s,g)=>s+tot(g),0)),sub:'da lunedì '+gL(lun)},
      {l:'Questo mese',v:e2(meseGiorni.reduce((s,g)=>s+tot(g),0)),sub:'media ultimi 28 gg '+e2(mediaSett)+' al giorno'}]});
    secs.push({title:'Incasso giorno per giorno',kind:'bars',u:'https://popstoph24.it/gestione/',items:giorni.slice(0,14).reverse().map(g=>({l:gL(g),v:Math.round(tot(g)),txt:e2(tot(g))}))});
    if(sum&&sum.perProdotto){ const pp=Object.entries(sum.perProdotto).sort((a,b)=>b[1]-a[1]);
      secs.push({title:'Top 10 per pezzi venduti ('+(sum.period||'30 giorni')+')',kind:'bars',items:pp.slice(0,10).map(([n,q])=>({l:n,v:q,txt:q+' pz'}))}); }
    if(ord&&ord.ordini){ const O=ord.ordini, sett=O.filter(o=>Date.now()-Date.parse(o.ts)<7*864e5), R=ord.riepilogo||{};
      const sk=O.filter(o=>(o.macchine||[]).some(m=>m.erogati<m.pezzi&&/cancel|error/.test(m.stato))&&o.stato!=='annullato');
      secs.push({title:'Ordini delivery',kind:'stats',u:'https://popstoph24.it/gestione/',items:[
        {l:'Ultimi 7 giorni',v:String(sett.length),sub:e2(sett.reduce((s,o)=>s+(o.tot||0),0))+' (prezzi app)'},
        {l:'In corso',v:String(R.aperti||0),sub:R.inRitardo?R.inRitardo+' in ritardo':'nessuno in ritardo'},
        {l:'Dall\'ordine al ritiro',v:R.ritiroMediano!=null?R.ritiroMediano+' min':'–',sub:'di solito (60 gg)'},
        {l:'Ritiri incompleti 60 gg',v:String(sk.length),sub:'rider che saltano una macchina o errori'}]});
      secs.push({title:'Ultimi ordini',kind:'list',items:O.slice(0,6).map(o=>({t:(o.app||'')+' · '+new Date(o.ts).toLocaleString('it-IT',{timeZone:'Europe/Rome',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}),s:(o.pz||0)+' pz · '+e2(o.tot||0)+(o.tempi&&o.tempi.ritiro!=null?' · ritirato in '+o.tempi.ritiro+' min':''),badge:o.stato}))}); }
    if(sm&&sm.macchine){ const M=sm.macchine, nome={TCN41:'Macchina 1 (41)',TCN42:'Macchina 2 (42)',TCN43:'Macchina 3 (43)',TCN44:'Macchina 4 (44)'};
      const pz=Object.values(M).reduce((a,l)=>a+l.reduce((s,x)=>s+(+x.q||0),0),0);
      secs.push({title:'Le 4 macchine ora · '+pz+' pezzi',kind:'stats',items:Object.keys(nome).map(k=>({l:nome[k],v:(M[k]||[]).reduce((s,x)=>s+(+x.q||0),0)+' pezzi',sub:(M[k]||[]).filter(x=>x.n&&!(+x.q)).length+' scomparti vuoti'}))});
      const vuoti=[]; Object.entries(M).forEach(([k,l])=>l.forEach(x=>{ if(x.n&&!(+x.q)) vuoti.push({t:x.n,s:(nome[k]||k)+' · scomparto '+x.s,badge:'vuoto'}); }));
      secs.push({title:'Scomparti vuoti ('+vuoti.length+')',kind:'list',items:vuoti.slice(0,25)}); }
    if(off&&off.items&&off.items.length) secs.push({title:'Offerte della settimana ('+off.items.length+')',kind:'list',items:off.items.slice(0,20).map(x=>({t:x.n,s:'metà prezzo'+(off.da?' dal '+off.da.split('-').reverse().join('/'):'')+(off.a?' al '+off.a.split('-').reverse().join('/'):'')}))});
    const prova=Object.values((nvs&&nvs.items)||{}).filter(x=>x.stato==='prova');
    secs.push({title:'Prodotti nuovi',kind:'list',items:[{t:((nvi&&nvi.items)||[]).length+' idee da provare nel gestionale',s:'sezione «Prodotti nuovi da provare»: idee di Claude, novità del catalogo Vado, già comprati, spirali lente'},...prova.map(x=>({t:x.n,s:'in prova dal '+new Date(x.ts).toLocaleDateString('it-IT'),badge:'in prova'}))]});
    return {sections:secs,updatedAt:new Date().toISOString()};
  };
  async function kit(o,cosa){
    const w=window.open('','_blank'); if(w) w.document.write('<p style="font-family:sans-serif;padding:20px">Preparo il kit…</p>');
    const its=o.items||[]; let h=''; let foto={}; try{ const f=await leggi('catalogo/foto'); foto=(f&&f.foto)||{}; }catch(_){}
    if(cosa==='tutto'||cosa==='gen') h+=pagLocandina(o,its,'Offerte della settimana','<em>Metà</em> prezzo!','Questi prodotti costano la metà in tutte le macchine, finché ci sono.',foto);
    if(cosa==='tutto'||cosa==='mac') Object.keys(POS).forEach(m=>{ const L=its.filter(x=>x.dove.some(d=>d.m===m)); if(L.length) h+=pagLocandina(o,L.map(x=>Object.assign({},x,{dove:x.dove.filter(d=>d.m===m)})),'In questa macchina','Offerte <em>−50%</em>','Questa è la '+POS[m]+': ecco cosa costa la metà qui dentro.',foto); });
    if(cosa==='tutto'||cosa==='pal'){ const q=its.reduce((a,x)=>a+x.dove.length,0); const n=Math.max(25,Math.ceil((q+5)/5)*5); h+=`<div class="pg"><div class="nota">Pallini da ritagliare e attaccare sul prodotto o sul numero dello scomparto (${q} scomparti in offerta, più qualcuno di scorta). Meglio su carta adesiva.</div><div class="pals">${Array.from({length:n},()=>'<div class="pal"><b>−50%</b><small>OFFERTA</small></div>').join('')}</div></div>`; }
    if(w) w.document.open(); stampa('Kit offerte '+dt(o.da),h,w);
  }
  async function offerte(){
    stile(); const d=document.createElement('div'); d.id='psdlg'; d.onclick=e=>{ if(e.target===d) d.remove(); };
    d.innerHTML='<div class="b"><h2>🏷️ Offerte della settimana</h2><p>Carico…</p></div>'; document.body.appendChild(d);
    let o=await leggi('offerte/corrente'); if(o&&o.items) o.items.forEach(tondo);
    if(ruolo==='admin'&&(!o||o.settimana!==isoSett(new Date()))){ try{ o=await calcolaOfferte(); }catch(e){ d.querySelector('p').textContent='Errore: '+e.message; return; } }
    const draw=()=>{ const its=(o&&o.items)||[], A=ruolo==='admin';
      const per={}; its.forEach(x=>x.dove.forEach(dv=>(per[dv.m]=per[dv.m]||[]).push([x,dv])));
      d.innerHTML=`<div class="b"><h2>🏷️ Offerte della settimana</h2>
        ${o?`<small>Dal ${dt(o.da)} al ${dt(o.a)} · ${its.length} prodotti a −50%${A?' · delivery: '+(o.delivery&&o.delivery.applicato?'✅ prezzi cambiati il '+new Date(o.delivery.ts).toLocaleString('it-IT'):'⏳ prezzi non ancora cambiati'):''}</small>${A&&o.delivery&&o.delivery.stato?`<div class="r" style="flex-wrap:wrap;font-size:13px">${[['justeat','Just Eat'],['deliveroo','Deliveroo'],['alfonsino','Alfonsino'],['glovo','Glovo']].map(([k,l])=>`<span style="flex:none">${o.delivery.stato[k]==='online'?'✅':'⏳'} ${l}</span>`).join('')}</div>`:''}${A&&o.delivery&&o.delivery.nota?`<small>${esc(o.delivery.nota)}</small>`:''}`:'<p>Nessuna offerta ancora.</p>'}
        <h3>🖨️ Kit da stampare</h3><div class="r" style="flex-wrap:wrap">
          <button data-k="tutto">Kit completo</button><button data-k="gen">Locandina generale</button><button data-k="mac">Locandine per macchina</button><button data-k="pal">🟡 Foglio pallini</button></div>
        <h3>🔧 Da fare nelle macchine</h3><small>Cambiate il prezzo in macchina e attaccate il pallino giallo sullo scomparto.</small>
        ${Object.keys(POS).filter(m=>per[m]).map(m=>`<h3 style="margin-top:12px">${POS[m]} (${m})</h3>`+per[m].sort((a,b)=>a[1].s-b[1].s).map(([x,dv])=>`<div class="r"><span><b>Scomparto ${dv.s}</b> · ${esc(x.n)} <small>(${dv.q} pz${x.sett>1?' · settimana '+x.sett+' di 4':' · nuovo'})</small></span><span style="flex:none;text-align:right"><s>${x.pm?f2(x.pm):''}</s> <b>${x.pm50!=null?f2(x.pm50):''}</b></span></div>`).join('')).join('')}
        ${A&&its.length?`<h3>🛵 Delivery (Glovo, Just Eat, Deliveroo, Alfonsino)</h3>${its.filter(x=>x.pd).map(x=>`<div class="r"><span>${esc(x.n)}</span><span style="flex:none"><s>${f2(x.pd)}</s> <b>${f2(x.pd50)}</b></span></div>`).join('')}`:''}
        ${o&&o.usciti&&o.usciti.length?`<h3>↩️ Tornano a prezzo pieno (rimettete il prezzo e togliete il pallino)</h3>${o.usciti.map(u=>`<div class="r"><span>${esc(u.n)}<br><small>${esc(u.motivo)}</small></span></div>`).join('')}`:''}
        ${A?`<h3>Regola</h3><small>${esc(o?o.regola:'')}</small><div class="r"><button id="psoffr" class="x">🔄 Ricalcola adesso</button></div>`:''}
        <div class="r"><button class="x" id="psoffx">Chiudi</button></div><small id="psoffm"></small></div>`;
      d.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>o&&kit(o,b.dataset.k));
      d.querySelector('#psoffx').onclick=()=>d.remove();
      const r=d.querySelector('#psoffr'); if(r) r.onclick=async()=>{ d.querySelector('#psoffm').textContent='Ricalcolo…'; try{ o=await calcolaOfferte(true); draw(); }catch(e){ d.querySelector('#psoffm').textContent='Errore: '+e.message; } };
    };
    draw();
  }
  window.psOfferte=offerte;
  window.claude=window.claude||{};
  window.claude.use=async function(k){
    if(k!=='db') return null; // il riconoscimento da foto funzionava solo dentro Claude
    if(pronto) return pronto;
    pronto=(async()=>{
      await carica();
      const {data:{session}}=await sb.auth.getSession();
      utente=session&&session.user?session.user:await login();
      if(!(await profilo())) return null;
      { stile(); const of=document.createElement('button'); of.id='psoff'; of.title='Offerte della settimana'; of.textContent='\u{1F3F7}\uFE0F'; of.onclick=offerte; document.body.appendChild(of); }
      if(!/caffe\.html$/.test(location.pathname)){ stile(); const cf=document.createElement('button'); cf.id='pscaf'; cf.title='Macchina caff\u00e8'; cf.textContent='\u2615'; cf.style.bottom='calc('+(ruolo==='admin'?364:84)+'px + env(safe-area-inset-bottom))'; cf.onclick=()=>{ location.href='caffe.html'; }; document.body.appendChild(cf); }
      if(ruolo==='admin'){ stile(); const vd=document.createElement('button'); vd.id='psvad'; vd.title='Portale Vado'; vd.textContent='\u{1F3B0}'; vd.onclick=()=>window.open('https://portal.vadosrl.com/','_blank','noopener'); document.body.appendChild(vd); }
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
// Tecnomante (12/12): aperta come popup da tecnomante-quadro.pages.dev con ?tm=1, manda i dati di Pop Stop alla pagina che l'ha aperta e si chiude.
(function(){
  if(!/[?&]tm=1\b/.test(location.search)||!window.opener) return;
  const DEST='https://tecnomante-quadro.pages.dev';
  (async()=>{
    for(let i=0;i<30;i++){
      try{ if(window.psQuadroPopstop){ const q=await window.psQuadroPopstop(); if(q&&q.sections&&q.sections.length>3){ window.opener.postMessage({tipo:'popstop-quadro',q},DEST); setTimeout(()=>{ try{ window.close(); }catch(_){} },2000); return; } } }catch(_){}
      await new Promise(r=>setTimeout(r,1500));
    }
    window.opener.postMessage({tipo:'popstop-quadro',errore:'gestionale non collegato su questo browser (accedi con il link via email)'},DEST);
  })();
})();
