window.UI = (function(){
  const qs = (s, el=document)=> el.querySelector(s);
  const qsa = (s, el=document)=> Array.from(el.querySelectorAll(s));

  function escapeHtml(str){
    return String(str??'').replace(/[&<>"']/g, m=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
  }

  function toast(msg){
    const t = document.createElement('div');
    t.style.position='fixed';
    t.style.right='16px';
    t.style.bottom='16px';
    t.style.zIndex='2000';
    t.style.padding='12px 14px';
    t.style.borderRadius='14px';
    t.style.maxWidth='420px';
    t.style.border='1px solid rgba(255,255,255,.14)';
    t.style.background='rgba(0,0,0,.55)';
    t.style.backdropFilter='blur(10px)';
    t.style.color='rgba(234,240,255,.95)';
    t.style.boxShadow='0 18px 60px rgba(0,0,0,.55)';
    t.textContent=msg;
    document.body.appendChild(t);
    setTimeout(()=> t.remove(), 2600);
  }

  function badgeForStatus(status){
    const map = {
      'ASSIGNED':['warn','Assigned'],
      'IN_ANALYSIS':['warn','In Analysis'],
      'RESULTS_SUBMITTED':['warn','Submitted'],
      'IN_REVIEW':['info','In Review'],
      'QA_APPROVED':['ok','QA Approved'],
      'CLOSED':['ok','Closed'],
      'REJECTED':['danger','Rejected'],
    };
    const [cls,label] = map[status] || ['','Unknown'];
    return `<span class="badge ${cls}">${label}</span>`;
  }

  function fmt(ts){
    if(!ts) return '—';
    try{
      const d = new Date(ts);
      return d.toLocaleString();
    }catch(e){ return ts; }
  }

  // Modal infra
  function ensureModalShell(){
    if(document.getElementById('icModal')) return;
    const b = document.createElement('div');
    b.className = 'modal-backdrop';
    b.id = 'icModal';
    b.innerHTML = `
      <div class="card modal" role="dialog" aria-modal="true">
        <div class="hd">
          <h3 id="icModalTitle">Action</h3>
          <button class="btn" id="icModalClose" title="Close">Close</button>
        </div>
        <div class="bd" id="icModalBody"></div>
      </div>
    `;
    document.body.appendChild(b);
    qs('#icModalClose').addEventListener('click', ()=> closeModal());
    b.addEventListener('click', (e)=>{ if(e.target===b) closeModal(); });
    document.addEventListener('keydown', (e)=>{ if(e.key==='Escape') closeModal(); });
  }

  function openModal(title, bodyHtml){
    ensureModalShell();
    qs('#icModalTitle').textContent = title;
    qs('#icModalBody').innerHTML = bodyHtml;
    qs('#icModal').style.display='flex';
  }
  function closeModal(){
    const b = document.getElementById('icModal');
    if(b) b.style.display='none';
  }

  async function esign({title, actionLabel='Confirm', requireReason=true, reasonLabel='Reason / justification', note='', onConfirm}){
    const u = window.LIMS?.getSessionUser?.();
    const username = u?.username || '';
    const body = `
      <div class="small">${escapeHtml(note || 'Electronic signature is required (training simulator concept).')}</div>
      <div class="form" style="margin-top:10px">
        <div class="field full">
          <label class="label">Username</label>
          <input class="input" id="es_user" value="${escapeHtml(username)}" placeholder="username" autocomplete="username"/>
          <div class="hint">Must match the logged-in user.</div>
        </div>
        <div class="field full">
          <label class="label">Password</label>
          <input class="input" id="es_pass" type="password" placeholder="Re-enter password" autocomplete="current-password"/>
        </div>
        ${requireReason ? `
        <div class="field full">
          <label class="label">${escapeHtml(reasonLabel)}</label>
          <textarea id="es_reason" placeholder="Write rationale (ALCOA+)"></textarea>
        </div>` : ``}
      </div>
      <div class="actions">
        <button class="btn" id="es_cancel">Cancel</button>
        <button class="btn primary" id="es_ok">${escapeHtml(actionLabel)}</button>
      </div>
    `;
    openModal(title, body);

    return new Promise((resolve)=>{
      qs('#es_cancel').addEventListener('click', ()=>{ closeModal(); resolve(null); });
      qs('#es_ok').addEventListener('click', async ()=>{
        const un = qs('#es_user').value.trim();
        const pw = qs('#es_pass').value;
        const rs = requireReason ? qs('#es_reason').value.trim() : '';
        if(!un || !pw){ toast('Username + password required'); return; }
        if(requireReason && !rs){ toast('Reason is required'); return; }
        const ok = window.LIMS.verifyESign(un, pw);
        if(!ok){ toast('E-sign failed'); return; }
        const payload = { username: un, reason: rs, at: new Date().toISOString() };
        try{
          await (onConfirm ? onConfirm(payload) : null);
          closeModal();
          resolve(payload);
        }catch(e){
          toast(e.message || 'Action failed');
        }
      });
    });
  }

  function downloadText(filename, text){
    const blob = new Blob([text], {type:'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(()=>{ URL.revokeObjectURL(url); a.remove(); }, 250);
  }

  return {qs,qsa,toast,badgeForStatus,fmt,openModal,closeModal,esign,downloadText,escapeHtml};
})();