let currentUser = null;
let csrfToken = '';
let currentReportType = 'Lost';
const $ = (s) => document.querySelector(s);
const authScreen = $('#authScreen'), appScreen = $('#appScreen');

async function api(url, options = {}) {
  const headers = { ...(options.body ? {'Content-Type':'application/json'} : {}), ...(options.headers || {}) };
  if (options.method && options.method !== 'GET' && csrfToken) headers['X-CSRF-Token'] = csrfToken;
  const response = await fetch(url, { ...options, headers, credentials:'same-origin' });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Something went wrong.');
  return data;
}
function showMessage(selector, text, good=false) { const el=$(selector); el.textContent=text; el.style.color=good?'#36734d':'#9a493d'; }
function showAuth() { authScreen.classList.remove('hidden'); appScreen.classList.add('hidden'); $('#navUser').classList.add('hidden'); }
function showApp() { authScreen.classList.add('hidden'); appScreen.classList.remove('hidden'); $('#navUser').classList.remove('hidden'); $('#navUser').innerHTML=`<span class="muted">Signed in as ${escapeHTML(currentUser.name)}</span>`; loadItems(); }
function escapeHTML(value='') { return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function setTab(which) { const login=which==='login'; $('#loginForm').classList.toggle('hidden',!login); $('#registerForm').classList.toggle('hidden',login); $('#loginTab').classList.toggle('active',login); $('#registerTab').classList.toggle('active',!login); showMessage('#authMessage',''); }
$('#loginTab').onclick=()=>setTab('login'); $('#registerTab').onclick=()=>setTab('register');
$('#loginForm').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);try{const d=await api('/api/login',{method:'POST',body:JSON.stringify(Object.fromEntries(f))});currentUser=d.user;csrfToken=d.csrfToken;showApp();}catch(err){showMessage('#authMessage',err.message);}};
$('#registerForm').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);try{const d=await api('/api/register',{method:'POST',body:JSON.stringify(Object.fromEntries(f))});currentUser=d.user;csrfToken=d.csrfToken;showApp();}catch(err){showMessage('#authMessage',err.message);}};
$('#logoutBtn').onclick=async()=>{try{await api('/api/logout',{method:'POST'});}catch(e){}currentUser=null;csrfToken='';showAuth();setTab('login');};
async function loadItems(){try{const d=await api('/api/items');renderItems(d.items);}catch(e){if(e.message.includes('sign in'))showAuth();else showMessage('#appMessage',e.message);}}
function renderItems(items){const q=$('#search').value.toLowerCase();const filtered=items.filter(i=>`${i.name} ${i.location} ${i.type} ${i.description}`.toLowerCase().includes(q));$('#itemList').innerHTML=filtered.length?filtered.map(i=>`<article class="item"><span class="pill">${escapeHTML(i.type)} · ${escapeHTML(i.date)}</span><h3>${escapeHTML(i.name)}</h3><p><b>Location:</b> ${escapeHTML(i.location)}</p><p>${escapeHTML(i.description)}</p><p class="tiny">Reported by ${escapeHTML(i.reporter)}</p>${i.type==='Found'?`<button class="outline claim" data-claim="${i.id}">This is mine</button>`:''}</article>`).join(''):'<p class="muted">No matching items yet.</p>';document.querySelectorAll('[data-claim]').forEach(b=>b.onclick=()=>openClaim(b.dataset.claim));}
$('#search').oninput=loadItems;
function openModal(id){$('#'+id).classList.remove('hidden');}function closeModal(id){$('#'+id).classList.add('hidden');}
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>closeModal(b.dataset.close));
$('#lostBtn').onclick=()=>openReport('Lost');$('#foundBtn').onclick=()=>openReport('Found');
function openReport(type){currentReportType=type;$('#reportTitle').textContent=`Report a ${type.toLowerCase()} item`;$('#reportForm').elements.type.value=type;$('#reportForm').reset();$('#reportForm').elements.type.value=type;openModal('reportModal');}
$('#reportForm').onsubmit=async e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target));try{await api('/api/items',{method:'POST',body:JSON.stringify(data)});closeModal('reportModal');e.target.reset();showMessage('#appMessage','Your report has been added.',true);loadItems();}catch(err){alert(err.message);}};
function openClaim(id){$('#claimForm').reset();$('#claimForm').elements.itemId.value=id;openModal('claimModal');}
$('#claimForm').onsubmit=async e=>{e.preventDefault();const id=e.target.elements.itemId.value;const proof=e.target.elements.proof.value;try{await api(`/api/items/${id}/claims`,{method:'POST',body:JSON.stringify({proof})});closeModal('claimModal');showMessage('#appMessage','Your private claim has been submitted.',true);}catch(err){alert(err.message);}};
$('#claimsBtn').onclick=async()=>{try{const d=await api('/api/my-claims');$('#claimsList').innerHTML=d.claims.length?d.claims.map(c=>`<div class="claim-row"><b>${escapeHTML(c.item_name)}</b><p>Claimed by ${escapeHTML(c.claimant_name)} (${escapeHTML(c.claimant_email)})</p><p><b>Private identifying detail:</b> ${escapeHTML(c.proof)}</p><p>Status: ${escapeHTML(c.status)}</p>${c.status==='Pending'?`<button class="primary" data-decision="Accepted" data-id="${c.id}">Accept</button><button class="outline" data-decision="Declined" data-id="${c.id}">Decline</button>`:''}</div>`).join(''):'<p class="muted">No claims have been submitted on your reports.</p>';document.querySelectorAll('[data-decision]').forEach(b=>b.onclick=async()=>{try{await api(`/api/claims/${b.dataset.id}`,{method:'PATCH',body:JSON.stringify({status:b.dataset.decision})});$('#claimsBtn').click();}catch(err){alert(err.message);}});openModal('claimsModal');}catch(e){alert(e.message);}};
(async()=>{try{const d=await api('/api/me');if(d.user){currentUser=d.user;csrfToken=d.csrfToken;showApp();}else showAuth();}catch(e){showAuth();}})();
