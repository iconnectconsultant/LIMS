window.LIMS = (function(){
  const KEY = 'ic_lims_final_v1';
  const SESSION = 'ic_lims_session_v1';
  const THEME = 'ic_theme';

  const nowISO = () => new Date().toISOString();
  const clone = (x)=> JSON.parse(JSON.stringify(x));

  const WF = {
    ASSIGNED:'ASSIGNED',
    IN_ANALYSIS:'IN_ANALYSIS',
    RESULTS_SUBMITTED:'RESULTS_SUBMITTED',
    IN_REVIEW:'IN_REVIEW',
    QA_APPROVED:'QA_APPROVED',
    CLOSED:'CLOSED',
    REJECTED:'REJECTED'
  };

  function cryptoId(prefix='AUD'){
    return `${prefix}-${Math.random().toString(16).slice(2)}-${Date.now().toString(16)}`;
  }

  function nextSampleId(data){
    const year = new Date().getFullYear();
    data.counters.sampleByYear[year] = (data.counters.sampleByYear[year] || 1000) + 1;
    const seq = data.counters.sampleByYear[year];
    return `SMP-${year}-${String(seq).padStart(4,'0')}`;
  }

  function seed(){
    const year = new Date().getFullYear();
    const data = {
      meta: { createdAt: nowISO(), version: 'final-1.0.0-enterprise-training' },
      counters: { sampleByYear: { [year]: 1000 } },
      users: [
        {id:'admin', username:'admin', password:'admin123', role:'admin', displayName:'Admin – System'},
        {id:'ankit', username:'ankit', password:'analyst123', role:'analyst', displayName:'Analyst – Ankit Patil'},
        {id:'sneha', username:'sneha', password:'analyst123', role:'analyst', displayName:'Analyst – Sneha Kulkarni'},
        {id:'rohit', username:'rohit', password:'analyst123', role:'analyst', displayName:'Analyst – Rohit Sharma'},
        {id:'pooja', username:'pooja', password:'analyst123', role:'analyst', displayName:'Analyst – Pooja Deshmukh'},
        {id:'rahul', username:'rahul', password:'analyst123', role:'analyst', displayName:'Analyst – Rahul Mehta'},
        {id:'reviewer', username:'reviewer', password:'review123', role:'reviewer', displayName:'Reviewer – QC Review'},
        {id:'qa', username:'qa', password:'qa123', role:'qa', displayName:'QA – Final Approver'},
      ],
      masters: {
        products: [
          {id:'PRD-001', name:'Paracetamol Tablets 500mg', market:'Domestic'},
          {id:'PRD-002', name:'Amoxicillin Capsules 250mg', market:'Export'},
        ],
        tests: [
          {id:'TST-ASSAY', name:'Assay', unit:'%', method:'HPLC', specText:'95.0 – 105.0'},
          {id:'TST-DISS', name:'Dissolution', unit:'%', method:'USP', specText:'NMT 30 min ≥ 80%'},
          {id:'TST-LOD', name:'LOD', unit:'%', method:'IR', specText:'NMT 1.0'},
        ],
        instruments: [
          {id:'EQ-HPLC-01', name:'HPLC System 01', status:'Qualified'},
          {id:'EQ-BAL-02', name:'Analytical Balance 02', status:'Qualified'},
        ],
        specs: [
          {id:'SPC-001', productId:'PRD-001', testId:'TST-ASSAY', limits:'95.0 – 105.0'},
          {id:'SPC-002', productId:'PRD-001', testId:'TST-DISS', limits:'NMT 30 min ≥ 80%'},
          {id:'SPC-003', productId:'PRD-001', testId:'TST-LOD', limits:'NMT 1.0'},
          {id:'SPC-004', productId:'PRD-002', testId:'TST-ASSAY', limits:'90.0 – 110.0'},
        ]
      },
      samples: [],
      audit: []
    };

    const mkSample = (productId, assignedToId)=>{
      const sid = nextSampleId(data);
      const product = data.masters.products.find(p=>p.id===productId);
      const assigned = data.users.find(u=>u.id===assignedToId);
      const tests = data.masters.specs
        .filter(s=>s.productId===productId)
        .map(s=>({
          testId: s.testId,
          instrumentId: null,
          result: '',
          unit: data.masters.tests.find(t=>t.id===s.testId)?.unit || '',
          state: 'PENDING',
          lastEditedAt: null
        }));
      const sample = {
        id: sid,
        createdAt: nowISO(),
        createdBy: 'admin',
        productId,
        productName: product?.name || productId,
        batchNo: 'B' + Math.floor(10000 + Math.random()*89999),
        sampleType: 'Finished Product',
        status: WF.ASSIGNED,
        assignedTo: assignedToId,
        assignedToName: assigned?.displayName || assignedToId,
        workflow: { analysisStartedAt:null, resultsSubmittedAt:null, reviewedAt:null, qaApprovedAt:null, closedAt:null },
        review: { reviewerId:null, reviewerName:null, decision:null, comments:'', esign:null },
        qa: { qaId:null, qaName:null, decision:null, comments:'', esign:null },
        coa: { generatedAt:null, generatedBy:null },
        tests
      };
      data.samples.push(sample);
      data.audit.unshift({
        id: cryptoId('AUD'),
        ts: nowISO(),
        actorId: 'admin',
        actorName: 'Admin – System',
        action: 'SAMPLE_CREATED_AND_ASSIGNED',
        objectType: 'SAMPLE',
        objectId: sample.id,
        details: { assignedTo: sample.assignedToName, product: sample.productName },
        before: null,
        after: { status: sample.status }
      });
    };
    mkSample('PRD-001','ankit');
    mkSample('PRD-001','sneha');
    mkSample('PRD-002','rohit');

    save(data);
    return data;
  }

  function load(){
    const raw = localStorage.getItem(KEY);
    if(!raw) return seed();
    try{
      const parsed = JSON.parse(raw);
      if(!parsed?.meta?.version) return seed();
      return parsed;
    }catch(e){
      return seed();
    }
  }
  function save(data){
    localStorage.setItem(KEY, JSON.stringify(data));
  }

  function getTheme(){
    return localStorage.getItem(THEME) || 'gold';
  }
  function setTheme(t){
    localStorage.setItem(THEME, t);
  }

  function getSessionUser(){
    const raw = localStorage.getItem(SESSION);
    if(!raw) return null;
    try{ return JSON.parse(raw); }catch(e){ return null; }
  }
  function setSessionUser(user){
    localStorage.setItem(SESSION, JSON.stringify(user));
  }
  function requireAuth(){
    const u = getSessionUser();
    if(!u){
      location.href='index.html';
      throw new Error('Not authenticated');
    }
    return u;
  }
  function logout(){
    localStorage.removeItem(SESSION);
    location.href='index.html';
  }

  function addAudit(action, objectType, objectId, details, before, after){
    const data = load();
    const u = getSessionUser();
    data.audit.unshift({
      id: cryptoId('AUD'),
      ts: nowISO(),
      actorId: u?.id || 'SYSTEM',
      actorName: u?.displayName || 'System',
      action,
      objectType,
      objectId,
      details: details || {},
      before: before || null,
      after: after || null
    });
    save(data);
  }

  function login(username, password){
    const data = load();
    const user = data.users.find(u=>u.username===username && u.password===password);
    if(!user) throw new Error('Invalid username or password');
    const sessionUser = { id:user.id, username:user.username, role:user.role, displayName:user.displayName };
    setSessionUser(sessionUser);
    addAudit('LOGIN','SESSION', user.id, {role:user.role}, null, {role:user.role});
    return sessionUser;
  }

  function roleGuard(allowedRoles){
    const u = requireAuth();
    if(!allowedRoles.includes(u.role)){
      location.href='dashboard.html';
      throw new Error('Access denied');
    }
    return u;
  }

  function verifyESign(username, password){
    const u = requireAuth();
    const data = load();
    const user = data.users.find(x=>x.id===u.id);
    if(!user) return false;
    if(String(username||'').trim() !== user.username) return false;
    return user.password === password;
  }

  // Utility getters
  function getData(){ return load(); }
  function getUsers(){ return load().users; }
  function getMasters(){ return load().masters; }
  function getSample(id){
    const data = load();
    return data.samples.find(s=>s.id===id) || null;
  }

  function updateSample(id, mutator, auditAction, details){
    const data = load();
    const idx = data.samples.findIndex(s=>s.id===id);
    if(idx<0) throw new Error('Sample not found');
    const before = clone(data.samples[idx]);
    const after = clone(before);
    mutator(after);
    data.samples[idx]=after;
    save(data);
    addAudit(auditAction || 'SAMPLE_UPDATED','SAMPLE', id, details || {}, 
             {status: before.status, assignedTo: before.assignedTo, tests: before.tests},
             {status: after.status, assignedTo: after.assignedTo, tests: after.tests});
    return after;
  }

  // ---------- Masters CRUD (Admin) ----------
  function _idExists(list, id){ return list.some(x=>x.id===id); }
  function mastersAdd(kind, record){
    roleGuard(['admin']);
    const data = load();
    const m = data.masters;
    if(!m[kind]) throw new Error('Unknown master: '+kind);
    const id = String(record.id||'').trim();
    if(!id) throw new Error('ID is required');
    if(_idExists(m[kind], id)) throw new Error('ID already exists');
    m[kind].push(record);
    save(data);
    addAudit('MASTER_ADD', 'MASTER', kind, {kind, id}, null, record);
    return record;
  }
  function mastersUpdate(kind, id, patch){
    roleGuard(['admin']);
    const data = load();
    const m = data.masters;
    const idx = m[kind].findIndex(x=>x.id===id);
    if(idx<0) throw new Error('Not found');
    const before = clone(m[kind][idx]);
    m[kind][idx] = Object.assign({}, m[kind][idx], patch);
    const after = clone(m[kind][idx]);
    save(data);
    addAudit('MASTER_UPDATE','MASTER', kind, {kind, id}, before, after);
    return after;
  }
  function mastersDelete(kind, id){
    roleGuard(['admin']);
    const data = load();
    const m = data.masters;
    const idx = m[kind].findIndex(x=>x.id===id);
    if(idx<0) throw new Error('Not found');
    const before = clone(m[kind][idx]);
    m[kind].splice(idx,1);
    save(data);
    addAudit('MASTER_DELETE','MASTER', kind, {kind, id}, before, null);
    return true;
  }

  // Specs are special: ensure productId/testId exists
  function specAdd(rec){
    roleGuard(['admin']);
    const data = load();
    const m = data.masters;
    if(!m.products.find(p=>p.id===rec.productId)) throw new Error('Invalid product');
    if(!m.tests.find(t=>t.id===rec.testId)) throw new Error('Invalid test');
    const id = String(rec.id||'').trim();
    if(!id) throw new Error('Spec ID required');
    if(m.specs.some(s=>s.id===id)) throw new Error('Spec ID exists');
    m.specs.push(rec);
    save(data);
    addAudit('SPEC_ADD','MASTER','specs', {id}, null, rec);
    return rec;
  }
  function specUpdate(id, patch){
    roleGuard(['admin']);
    const data = load();
    const m = data.masters;
    const idx = m.specs.findIndex(s=>s.id===id);
    if(idx<0) throw new Error('Spec not found');
    const before = clone(m.specs[idx]);
    const next = Object.assign({}, m.specs[idx], patch);
    // validate
    if(!m.products.find(p=>p.id===next.productId)) throw new Error('Invalid product');
    if(!m.tests.find(t=>t.id===next.testId)) throw new Error('Invalid test');
    m.specs[idx]=next;
    save(data);
    addAudit('SPEC_UPDATE','MASTER','specs', {id}, before, next);
    return next;
  }
  function specDelete(id){
    roleGuard(['admin']);
    const data = load();
    const m = data.masters;
    const idx = m.specs.findIndex(s=>s.id===id);
    if(idx<0) throw new Error('Spec not found');
    const before = clone(m.specs[idx]);
    m.specs.splice(idx,1);
    save(data);
    addAudit('SPEC_DELETE','MASTER','specs', {id}, before, null);
    return true;
  }

  // ---------- Samples / workflow ----------
  function createSample(payload){
    const u = roleGuard(['admin']);
    const data = load();
    const id = nextSampleId(data);
    const product = data.masters.products.find(p=>p.id===payload.productId);
    const specs = data.masters.specs.filter(s=>s.productId===payload.productId);
    if(specs.length===0) throw new Error('No specs defined for selected product. Add specs in Masters.');
    const tests = specs.map(s=>({
      testId: s.testId,
      instrumentId: null,
      result: '',
      unit: data.masters.tests.find(t=>t.id===s.testId)?.unit || '',
      state: 'PENDING',
      lastEditedAt: null
    }));
    const assignedUser = data.users.find(us=>us.id===payload.assignedTo);
    const sample = {
      id,
      createdAt: nowISO(),
      createdBy: u.id,
      productId: payload.productId,
      productName: product?.name || payload.productId,
      batchNo: payload.batchNo,
      sampleType: payload.sampleType,
      status: WF.ASSIGNED,
      assignedTo: payload.assignedTo,
      assignedToName: assignedUser?.displayName || payload.assignedTo,
      workflow: { analysisStartedAt:null, resultsSubmittedAt:null, reviewedAt:null, qaApprovedAt:null, closedAt:null },
      review: { reviewerId:null, reviewerName:null, decision:null, comments:'', esign:null },
      qa: { qaId:null, qaName:null, decision:null, comments:'', esign:null },
      coa: { generatedAt:null, generatedBy:null },
      tests
    };
    data.samples.unshift(sample);
    save(data);
    addAudit('SAMPLE_CREATED_AND_ASSIGNED','SAMPLE', id, {assignedTo: sample.assignedToName, product: sample.productName}, null, {status: sample.status});
    return sample;
  }

  function assignSample(id, analystId, esign){
    const u = roleGuard(['admin']);
    const data = load();
    const analyst = data.users.find(x=>x.id===analystId && x.role==='analyst');
    if(!analyst) throw new Error('Invalid analyst');
    const s = getSample(id);
    if(!s) throw new Error('Sample not found');
    if(![WF.ASSIGNED, WF.REJECTED].includes(s.status)) throw new Error('Can reassign only when ASSIGNED or REJECTED');
    return updateSample(id, (x)=>{
      x.assignedTo = analystId;
      x.assignedToName = analyst.displayName;
      // status remains ASSIGNED (or reset from REJECTED)
      x.status = WF.ASSIGNED;
      x.review = { reviewerId:null, reviewerName:null, decision:null, comments:'', esign:null };
      x.qa = { qaId:null, qaName:null, decision:null, comments:'', esign:null };
    }, 'SAMPLE_ASSIGNED', {assignedTo: analyst.displayName, esign: esign||null});
  }

  function startAnalysis(id, esign){
    const u = roleGuard(['analyst']);
    const s = getSample(id);
    if(!s) throw new Error('Sample not found');
    if(s.assignedTo !== u.id) throw new Error('This sample is not assigned to you');
    if(s.status !== WF.ASSIGNED) throw new Error('Analysis can start only when ASSIGNED');
    return updateSample(id, (x)=>{
      x.status=WF.IN_ANALYSIS;
      x.workflow.analysisStartedAt = nowISO();
    }, 'ANALYSIS_STARTED', {esign: esign||null});
  }

  function saveResultsDraft(id, testsPatch, reason){
    const u = roleGuard(['analyst']);
    const s = getSample(id);
    if(!s) throw new Error('Sample not found');
    if(s.assignedTo !== u.id) throw new Error('This sample is not assigned to you');
    if(![WF.IN_ANALYSIS, WF.REJECTED].includes(s.status)) throw new Error('Can edit results only in IN_ANALYSIS/REJECTED');

    const patchBy = {};
    testsPatch.forEach(p=> patchBy[p.testId]=p);

    return updateSample(id, (x)=>{
      x.tests = x.tests.map(t=>{
        const p = patchBy[t.testId];
        if(!p) return t;
        return Object.assign({}, t, {
          instrumentId: (p.instrumentId!==undefined ? p.instrumentId : t.instrumentId),
          result: (p.result!==undefined ? p.result : t.result),
          state: 'ENTERED',
          lastEditedAt: nowISO()
        });
      });
      if(x.status===WF.REJECTED){ x.status=WF.IN_ANALYSIS; } // back to analysis after rework
    }, 'RESULTS_SAVED_DRAFT', {reason: reason || 'N/A'});
  }

  function submitResults(id, esign){
    const u = roleGuard(['analyst']);
    const s = getSample(id);
    if(!s) throw new Error('Sample not found');
    if(s.assignedTo !== u.id) throw new Error('This sample is not assigned to you');
    if(s.status !== WF.IN_ANALYSIS) throw new Error('Can submit only when IN_ANALYSIS');
    const anyMissing = s.tests.some(t=> !String(t.result||'').trim() );
    if(anyMissing) throw new Error('Enter results for all tests before submit');
    return updateSample(id, (x)=>{
      x.status=WF.RESULTS_SUBMITTED;
      x.workflow.resultsSubmittedAt = nowISO();
    }, 'RESULTS_SUBMITTED', {esign: esign||null});
  }

  function reviewerDecision(id, decision, comments, esign){
    const u = roleGuard(['reviewer']);
    const s = getSample(id);
    if(!s) throw new Error('Sample not found');
    if(s.status !== WF.RESULTS_SUBMITTED) throw new Error('Review allowed only when RESULTS_SUBMITTED');
    if(!['APPROVE','REJECT'].includes(decision)) throw new Error('Invalid decision');
    if(decision==='REJECT' && !String(comments||'').trim()) throw new Error('Comments required for reject');
    return updateSample(id, (x)=>{
      x.review.reviewerId = u.id;
      x.review.reviewerName = u.displayName;
      x.review.decision = decision;
      x.review.comments = comments || '';
      x.review.esign = esign || null;
      x.workflow.reviewedAt = nowISO();
      x.status = (decision==='APPROVE') ? WF.IN_REVIEW : WF.REJECTED;
    }, 'REVIEW_DECISION', {decision, esign: esign||null});
  }

  function qaDecision(id, decision, comments, esign){
    const u = roleGuard(['qa']);
    const s = getSample(id);
    if(!s) throw new Error('Sample not found');
    if(s.status !== WF.IN_REVIEW) throw new Error('QA decision allowed only when IN_REVIEW');
    if(!['APPROVE','REJECT'].includes(decision)) throw new Error('Invalid decision');
    if(decision==='REJECT' && !String(comments||'').trim()) throw new Error('Comments required for reject');
    if(decision==='APPROVE' && !String(comments||'').trim()) throw new Error('QA justification required for approve');
    return updateSample(id, (x)=>{
      x.qa.qaId = u.id;
      x.qa.qaName = u.displayName;
      x.qa.decision = decision;
      x.qa.comments = comments || '';
      x.qa.esign = esign || null;
      x.workflow.qaApprovedAt = nowISO();
      x.status = (decision==='APPROVE') ? WF.QA_APPROVED : WF.REJECTED;
    }, 'QA_DECISION', {decision, esign: esign||null});
  }

  function closeSample(id, esign){
    const u = roleGuard(['qa','admin']);
    const s = getSample(id);
    if(!s) throw new Error('Sample not found');
    if(s.status !== WF.QA_APPROVED) throw new Error('Can close only after QA_APPROVED');
    return updateSample(id, (x)=>{
      x.status=WF.CLOSED;
      x.workflow.closedAt = nowISO();
    }, 'SAMPLE_CLOSED', {esign: esign||null});
  }

  function generateCoA(id){
    const u = roleGuard(['qa','admin','reviewer']);
    const s = getSample(id);
    if(!s) throw new Error('Sample not found');
    if(![WF.QA_APPROVED, WF.CLOSED].includes(s.status)) throw new Error('CoA allowed only after QA approval');
    return updateSample(id, (x)=>{
      x.coa.generatedAt = nowISO();
      x.coa.generatedBy = u.displayName;
    }, 'COA_GENERATED', {});
  }

  // ---------- Data IO ----------
  function exportJSON(){
    roleGuard(['admin','qa']);
    const data = load();
    addAudit('DATA_EXPORT','DATA','export', {size: JSON.stringify(data).length}, null, null);
    return JSON.stringify(data, null, 2);
  }
  function importJSON(jsonText){
    roleGuard(['admin','qa']);
    let parsed;
    try{ parsed = JSON.parse(jsonText); }catch(e){ throw new Error('Invalid JSON'); }
    if(!parsed?.meta?.version || !parsed?.users || !parsed?.masters || !parsed?.samples) throw new Error('JSON does not look like LIMS backup');
    localStorage.setItem(KEY, JSON.stringify(parsed));
    addAudit('DATA_IMPORT','DATA','import', {samples: parsed.samples.length}, null, null);
    return true;
  }
  function resetAll(){
    roleGuard(['admin']);
    localStorage.removeItem(KEY);
    localStorage.removeItem(SESSION);
    seed();
    addAudit('DATA_RESET','DATA','reset', {}, null, null);
    return true;
  }

  // Simple report helpers
  function computeKPIs(){
    const data = load();
    const s = data.samples;
    const k = {};
    Object.values(WF).forEach(st=> k[st]= s.filter(x=>x.status===st).length);
    k.TOTAL = s.length;
    return k;
  }

  return {
    WF,
    getData, getUsers, getMasters, getSample,
    mastersAdd, mastersUpdate, mastersDelete,
    specAdd, specUpdate, specDelete,
    createSample, assignSample, startAnalysis, saveResultsDraft, submitResults,
    reviewerDecision, qaDecision, closeSample, generateCoA,
    exportJSON, importJSON, resetAll,
    computeKPIs,
    addAudit, verifyESign,
    login, logout, requireAuth, roleGuard,
    getSessionUser,
    getTheme, setTheme
  };
})();