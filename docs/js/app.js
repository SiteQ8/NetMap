// NetMap: accounts, the open inventory, and moving between its views.

let CURRENT_USER = null;
let CURRENT_ORG = null;
let AUTH_MODE = 'signin';
let APP_STATE = {
  devices: [],
  software: [],
  user_accts: [],
  subnets: [],
  credentials: [],
  scans: [],
  selectedDevice: null,
  filters: { search: '', type: '', os: '', status: '', dept: '' },
  sort: { field: 'name', asc: true }
};

// Crypto helpers
async function hashPassword(password, salt) {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + ':netmap:' + salt);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function genSalt() {
  const arr = new Uint8Array(16);
  crypto.getRandomValues(arr);
  return Array.from(arr).map(b => b.toString(16).padStart(2, '0')).join('');
}

// Auth
function showAuthError(msg) {
  const el = document.getElementById('auth-error');
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 5000);
}

function setupAuthTabs() {
  document.querySelectorAll('[data-auth-tab]').forEach(el => {
    el.addEventListener('click', function() {
      AUTH_MODE = this.dataset.authTab;
      document.querySelectorAll('[data-auth-tab]').forEach(x => x.classList.remove('on'));
      this.classList.add('on');
      document.getElementById('auth-btn').textContent = AUTH_MODE === 'signin' ? 'Sign in' : 'Create the account';
      document.getElementById('auth-password').autocomplete = AUTH_MODE === 'signin' ? 'current-password' : 'new-password';
    });
  });
}

async function handleAuth(ev) {
  ev.preventDefault();
  const username = document.getElementById('auth-username').value.trim();
  const password = document.getElementById('auth-password').value;
  if (!username || password.length < 4) {
    showAuthError('Enter a username, and a password of four characters or more');
    return false;
  }
  if (username === 'demo') {
    showAuthError('The demo account opens with the button above, without a password');
    return false;
  }
  if (AUTH_MODE === 'register') {
    const existing = await DB.getUser(username);
    if (existing) { showAuthError('This browser already has an account with that name'); return false; }
    const salt = genSalt();
    const hash = await hashPassword(password, salt);
    await DB.createUser(username, hash, salt);
    const org = await DB.createOrg('My Organization', username);
    toast('The account is ready');
    setTimeout(() => completeLogin(username, false), 400);
  } else {
    const user = await DB.getUser(username);
    if (!user) { showAuthError('This browser has no account with that name'); return false; }
    const hash = await hashPassword(password, user.salt);
    if (hash !== user.hash) { showAuthError('The password is not right'); return false; }
    completeLogin(username, false);
  }
  return false;
}

async function loginDemo() {
  let demoUser = await DB.getUser('demo');
  if (!demoUser) {
    await DB.createUser('demo', 'demo', 'demo');
  }
  // the demo starts afresh each time
  const existingOrgs = await DB.getOrgsByOwner('demo');
  for (const org of existingOrgs) {
    await DB.deleteOrg(org.id);
  }
  CURRENT_USER = { username: 'demo', isDemo: true };
  sessionStorage.setItem('netmap_session', JSON.stringify(CURRENT_USER));
  const org = await DB.createOrg('Acme Corp (Demo)', 'demo');
  await seedDemoInventory(org.id);
  await completeLogin('demo', true, org);
}

async function completeLogin(username, isDemo, org) {
  CURRENT_USER = { username, isDemo };
  sessionStorage.setItem('netmap_session', JSON.stringify(CURRENT_USER));

  if (!org) {
    const orgs = await DB.getOrgsByOwner(username);
    CURRENT_ORG = orgs[0] || await DB.createOrg('My Organization', username);
  } else {
    CURRENT_ORG = org;
  }

  document.getElementById('auth-screen').style.display = 'none';
  document.getElementById('app').classList.add('active');
  setupUI();
  await loadCurrentOrgData();
  showView('dashboard');
}

function logout() {
  CURRENT_USER = null;
  CURRENT_ORG = null;
  sessionStorage.removeItem('netmap_session');
  document.getElementById('app').classList.remove('active');
  document.getElementById('auth-screen').style.display = '';
  document.getElementById('auth-username').value = '';
  document.getElementById('auth-password').value = '';
}

async function restoreSession() {
  try {
    const s = JSON.parse(sessionStorage.getItem('netmap_session') || 'null');
    if (s && s.username) {
      CURRENT_USER = s;
      const orgs = await DB.getOrgsByOwner(s.username);
      if (!orgs.length) {
        sessionStorage.removeItem('netmap_session');
        return false;
      }
      CURRENT_ORG = orgs[0];
      document.getElementById('auth-screen').style.display = 'none';
      document.getElementById('app').classList.add('active');
      setupUI();
      await loadCurrentOrgData();
      showView('dashboard');
      return true;
    }
  } catch (e) { console.error(e); }
  return false;
}

async function loadCurrentOrgData() {
  if (!CURRENT_ORG) return;
  APP_STATE.devices = await DB.getDevices(CURRENT_ORG.id);
  APP_STATE.software = await DB.getSoftwareByOrg(CURRENT_ORG.id);
  APP_STATE.user_accts = await DB.getUserAcctsByOrg(CURRENT_ORG.id);
  APP_STATE.subnets = (await DB.getSubnets(CURRENT_ORG.id)).sort((a, b) => a.cidr.localeCompare(b.cidr, 'en', { numeric: true }));
  APP_STATE.credentials = (await DB.getCredentials(CURRENT_ORG.id)).sort((a, b) => a.name.localeCompare(b.name));
  APP_STATE.scans = await DB.getScans(CURRENT_ORG.id);
  updateSidebarCounts();
  updateOrgSelector();
}

function setupUI() {
  document.getElementById('user-name').textContent = CURRENT_USER.username;
  document.getElementById('demo-note').style.display = CURRENT_USER.isDemo ? 'block' : 'none';
}

function updateOrgSelector() {
  if (!CURRENT_ORG) return;
  document.getElementById('org-name').textContent = CURRENT_ORG.name;
  document.getElementById('org-meta').textContent = plural(APP_STATE.devices.length, 'device');
}

function updateSidebarCounts() {
  document.getElementById('nav-devices-ct').textContent = APP_STATE.devices.length;
  const uniqueSw = new Set(APP_STATE.software.map(s => s.name)).size;
  document.getElementById('nav-software-ct').textContent = uniqueSw;
  const uniqueUsers = new Set(APP_STATE.user_accts.map(u => u.username)).size;
  document.getElementById('nav-users-ct').textContent = uniqueUsers;
  document.getElementById('nav-subnets-ct').textContent = APP_STATE.subnets.length;
  document.getElementById('nav-creds-ct').textContent = APP_STATE.credentials.length;
  document.getElementById('nav-scans-ct').textContent = APP_STATE.scans.length;
}

// Navigation
function showView(view) {
  document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  const navItem = document.querySelector(`.nav-item[data-view="${view}"]`);
  if (navItem) navItem.classList.add('active');
  const viewEl = document.getElementById('view-' + view);
  if (viewEl) viewEl.classList.add('active');

  const titles = {
    dashboard: ['Overview', 'What the inventory holds and what needs attention'],
    devices: ['Devices', 'Press a device to see all that is recorded about it'],
    software: ['Software', 'What is installed, and on how many devices'],
    users: ['Accounts', 'Local and domain accounts found on the devices'],
    subnets: ['Networks', 'Subnets, their VLANs and the devices in each'],
    credentials: ['Credentials', 'The accounts a scan would sign in with'],
    discovery: ['Discovery', 'A rehearsal of a network scan'],
    reports: ['Reports', 'Ready lists of what usually gets missed'],
    audit: ['Audit log', 'Every change made to this inventory, and who made it']
  };
  const t = titles[view] || ['', ''];
  document.getElementById('topbar-title').textContent = t[0];
  document.getElementById('topbar-sub').textContent = t[1];

  const renderer = VIEW_RENDERERS[view];
  if (renderer) renderer();
}

function setupNavigation() {
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => showView(item.dataset.view));
  });
}

// Modal + toast
function openModal(html, size) {
  const modal = document.getElementById('modal');
  const modalEl = document.getElementById('modal-content');
  modalEl.className = 'modal' + (size === 'lg' ? ' modal-lg' : '');
  modalEl.innerHTML = html;
  modal.classList.add('open');
}
function closeModal() { document.getElementById('modal').classList.remove('open'); }

function toast(msg, type) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'toast show' + (type ? ' ' + type : '');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove('show'), 3000);
}

// Utilities
function escapeHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function plural(n, word) { return n + ' ' + word + (n === 1 ? '' : 's'); }
// Dates in words, so that no one has to ask which number is the month
function day(d) { return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); }
function dayAndTime(d) { return day(d) + ', ' + new Date(d).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); }
function timeAgo(d) {
  if (!d) return 'never';
  const mins = Math.floor((Date.now() - new Date(d).getTime()) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return plural(mins, 'minute') + ' ago';
  const hours = Math.floor(mins / 60);
  if (hours < 24) return plural(hours, 'hour') + ' ago';
  const days = Math.floor(hours / 24);
  if (days < 60) return plural(days, 'day') + ' ago';
  return plural(Math.floor(days / 30), 'month') + ' ago';
}

const STATES = { up: ['Online', 'good'], warn: ['Not seen lately', 'warn'], down: ['Offline', 'crit'] };
function statusText(s) {
  const [word, tone] = STATES[s] || ['Unknown', 'dim'];
  return `<span class="state ${tone}">${word}</span>`;
}

// Whether an address falls in the range of a network, for a device added by hand too
function inRange(ip, cidr) {
  const [base, bits = '32'] = String(cidr || '').split('/');
  const number = a => /^\d+(\.\d+){3}$/.test(a || '') ? a.split('.').reduce((n, x) => n * 256 + Number(x), 0) : NaN;
  const size = 2 ** (32 - Number(bits));
  return Math.floor(number(ip) / size) === Math.floor(number(base) / size);
}
function networkOf(d) { return APP_STATE.subnets.find(s => inRange(d.ip, s.cidr)); }

const TYPES = { desktop: 'Workstation', server: 'Server', hypervisor: 'Hypervisor', network: 'Network device', firewall: 'Firewall' };
function typeName(t) { return escapeHtml(TYPES[t] || t || 'Unknown'); }

// Files to save
function downloadCSV(rows, filename) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(','),
    ...rows.map(r => headers.map(h => {
      const v = r[h];
      if (v == null) return '';
      const s = String(v);
      return s.includes(',') || s.includes('"') || s.includes('\n') ? '"' + s.replace(/"/g, '""') + '"' : s;
    }).join(','))
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
}

// Init
async function init() {
  setupAuthTabs();
  setupNavigation();
  document.getElementById('auth-form').addEventListener('submit', handleAuth);

  document.getElementById('modal').addEventListener('click', e => {
    if (e.target === e.currentTarget) closeModal();
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (document.getElementById('modal').classList.contains('open')) closeModal();
    else closeDetail();
  });

  // The tour walks through the overview, so it opens the demo account first when no inventory is open.
  document.addEventListener('click', async e => {
    const button = e.target.closest('[data-tour]');
    if (!button) return;
    if (!document.getElementById('app').classList.contains('active')) {
      e.preventDefault();
      e.stopImmediatePropagation();
      await loginDemo();
      button.click();
    } else if (!document.getElementById('view-dashboard').classList.contains('active')) {
      showView('dashboard');
    }
  }, true);

  await restoreSession();
}

window.addEventListener('DOMContentLoaded', init);
