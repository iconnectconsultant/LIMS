(function(){
  // Apply theme early
  try{
    const theme = window.LIMS?.getTheme?.() || 'gold';
    document.documentElement.setAttribute('data-theme', theme);
  }catch(e){}

  const user = window.LIMS?.getSessionUser?.() || null;
  const path = location.pathname.split('/').pop() || 'index.html';

  const navItems = [
    {href:'dashboard.html', label:'Dashboard', roles:['admin','analyst','reviewer','qa']},
    {href:'samples.html', label:'Samples', roles:['admin','analyst','reviewer','qa']},
    {href:'workqueue.html', label:'Work Queue', roles:['admin','analyst','reviewer','qa']},
    {href:'masters.html', label:'Masters', roles:['admin']},
    {href:'audit.html', label:'Audit Trail', roles:['admin','qa']},
    {href:'coa.html', label:'CoA', roles:['admin','reviewer','qa']},
    {href:'data.html', label:'Backup', roles:['admin','qa']},
    {href:'reports.html', label:'Reports', roles:['admin','qa','reviewer']},
  ];

  const topbar = document.createElement('div');
  topbar.className='topbar';
  topbar.innerHTML = `
    <div class="inner">
      <div class="brand">
        <img src="assets/logo.svg" alt="I Connect" />
        <div class="title">
          <b>I Connect Pharma LIMS</b>
          <span>Enterprise Training Simulator • Part 11 concepts</span>
        </div>
      </div>

      <div class="nav" id="nav"></div>

      <div class="right">
        <select class="input" id="themeSel" style="width:150px; padding:8px 10px; border-radius:14px" title="Theme">
          <option value="gold">Gold</option>
          <option value="rose">Rose</option>
          <option value="blue">Blue</option>
          <option value="emerald">Emerald</option>
          <option value="violet">Violet</option>
          <option value="steel">Steel</option>
          <option value="amber">Amber</option>
          <option value="obsidian">Obsidian</option>
        </select>
        <div class="pill" title="Active session">
          <span class="dot"></span>
          <span id="who"></span>
        </div>
        <button class="btn" id="logoutBtn" title="Logout">Logout</button>
      </div>
    </div>
  `;
  document.body.prepend(topbar);

  const nav = topbar.querySelector('#nav');
  const who = topbar.querySelector('#who');
  const logoutBtn = topbar.querySelector('#logoutBtn');
  const themeSel = topbar.querySelector('#themeSel');

  // Theme selection
  try{
    const current = window.LIMS.getTheme();
    themeSel.value = current;
    themeSel.addEventListener('change', ()=>{
      const t = themeSel.value;
      window.LIMS.setTheme(t);
      document.documentElement.setAttribute('data-theme', t);
    });
  }catch(e){}

  // On login page hide navigation/session
  if(path === 'index.html' || !user){
    who.textContent = user ? `${user.displayName}` : 'Not signed in';
    logoutBtn.style.display='none';
    nav.style.display='none';
    return;
  }

  who.textContent = `${user.displayName} • ${user.role.toUpperCase()}`;

  navItems.forEach(it=>{
    if(!it.roles.includes(user.role)) return;
    const a = document.createElement('a');
    a.href = it.href;
    a.textContent = it.label;
    if(it.href === path) a.classList.add('active');
    nav.appendChild(a);
  });

  logoutBtn.addEventListener('click', ()=> window.LIMS.logout());

})();