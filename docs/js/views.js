// NetMap: what each view shows.

const VIEW_RENDERERS = {};
const DAY = 86400000;

// Pieces the views share
const missing = '<span class="none">Not recorded</span>';
function orMissing(v) { return v || v === 0 ? escapeHtml(v) : missing; }
function facts(pairs) { return '<dl class="kv">' + pairs.map(([name, html]) => `<div><dt>${name}</dt><dd>${html}</dd></div>`).join('') + '</dl>'; }
function figures(list, three) {
  return `<dl class="figures${three ? ' three' : ''}">` + list.map(([name, value, note, tone]) =>
    `<div><dt>${name}</dt><dd class="${value && tone ? tone : ''}">${value}</dd>${note ? `<dd>${note}</dd>` : ''}</div>`).join('') + '</dl>';
}
function bars(rows) {
  const most = rows.length ? rows[0][1] : 1;
  return '<ul class="bars">' + rows.map(([name, count]) =>
    `<li><span>${escapeHtml(name)}</span><span class="track"><span style="width:${(count / most * 100).toFixed(0)}%"></span></span><b>${count}</b></li>`).join('') + '</ul>';
}
function countBy(list, key, none) {
  const counts = {};
  list.forEach(x => { const k = x[key] || none; counts[k] = (counts[k] || 0) + 1; });
  return Object.entries(counts).sort((a, b) => b[1] - a[1]);
}
function part(title, note, html, id) {
  return `<section class="part"${id ? ` id="${id}"` : ''}><div class="part-head"><h2>${title}</h2>${note ? `<span>${note}</span>` : ''}</div>${html}</section>`;
}
function emptyRow(columns, words) { return `<tr><td colspan="${columns}"><p class="empty">${words}</p></td></tr>`; }
function field(label, id, attrs) { return `<label class="field"><span>${label}</span><input class="input" id="${id}" ${attrs || ''}></label>`; }
function choice(label, id, options, chosen) {
  return `<label class="field"><span>${label}</span><select class="select" id="${id}">` + options.map(([value, word]) =>
    `<option value="${escapeHtml(value)}"${value === chosen ? ' selected' : ''}>${escapeHtml(word)}</option>`).join('') + '</select></label>';
}
const howLong = ms => ms < 60000 ? plural(Math.round(ms / 1000), 'second') : plural(Math.round(ms / 60000), 'minute');
const newestFirst = scans => [...scans].sort((a, b) => (b.started_at || '').localeCompare(a.started_at || ''));
const endsWithin = (d, from, to) => { const t = d.warranty_expiry ? new Date(d.warranty_expiry).getTime() : NaN; return t > from && t < to; };

// Overview
VIEW_RENDERERS.dashboard = function() {
  const { devices, software, user_accts } = APP_STATE;
  const now = Date.now();
  const inState = s => devices.filter(d => d.status === s).length;
  const systems = countBy(devices, 'os', 'Unknown');
  const departments = countBy(devices, 'department', 'No department').slice(0, 10);
  const recent = newestFirst(APP_STATE.scans).slice(0, 5);
  const accounts = new Set(user_accts.map(u => u.username)).size;

  if (!devices.length) {
    document.getElementById('view-dashboard').innerHTML = `
      <p class="say">This inventory is empty. Add the first device, and this page and the reports fill in from what you record. A network added first shows how many devices sit in it.</p>
      <div class="doing">
        <button type="button" class="btn primary" onclick="openAddDeviceModal()">Add a device</button>
        <button type="button" class="btn" onclick="openAddSubnetModal()">Add a network</button>
      </div>`;
    return;
  }

  document.getElementById('view-dashboard').innerHTML = figures([
      ['Devices', devices.length, 'of ' + plural(new Set(devices.map(d => d.type)).size, 'kind')],
      ['Online', inState('up'), Math.round(inState('up') / devices.length * 100) + '% of them'],
      ['Not seen lately', inState('warn'), 'worth a look', 'warn'],
      ['Offline', inState('down'), 'not answering', 'crit'],
      ['Applications', new Set(software.map(s => s.name)).size, plural(software.length, 'installation')],
      ['Accounts', accounts, user_accts.length + ' across the devices'],
      ['Warranty ends soon', devices.filter(d => endsWithin(d, now, now + 90 * DAY)).length, 'within 90 days', 'warn'],
      ['Warranty over', devices.filter(d => endsWithin(d, 0, now)).length, 'no longer covered', 'crit']
    ]) + `
    <div class="split">
      ${part('Operating systems', systems.length > 10 ? 'the first 10 of ' + systems.length : systems.length + ' in use', bars(systems.slice(0, 10)), 'part-systems')}
      ${part('Departments', 'devices in each', bars(departments), 'part-departments')}
    </div>
    <div class="split">
      ${part('Last scans', '', recent.length ? '<ul class="rows">' + recent.map(s => `
        <li><p><b>${escapeHtml(s.name)}</b><span>${escapeHtml(s.subnet)}, ${timeAgo(s.started_at)}</span></p>
        <p class="end"><b>${s.devices_found} found</b><span>${s.devices_new} new</span></p></li>`).join('') + '</ul>' : '<p class="empty">No scan yet</p>', 'part-scans')}
      ${part('What to do next', '', `<div class="doing">
        <button type="button" class="btn primary" onclick="openAddDeviceModal()">Add a device</button>
        <button type="button" class="btn" onclick="exportDevicesCSV()">Save the devices as CSV</button>
        <button type="button" class="btn" onclick="showView('reports')">Open the reports</button>
        <button type="button" class="btn" onclick="showView('discovery')">Rehearse a scan</button>
      </div>`, 'part-next')}
    </div>`;
};

// Devices
VIEW_RENDERERS.devices = function() {
  const f = APP_STATE.filters;
  const departments = [...new Set(APP_STATE.devices.map(d => d.department).filter(Boolean))].sort();
  const pick = (id, label, all, options, chosen) => `<select class="select" id="${id}" aria-label="${label}"><option value="">${all}</option>` +
    options.map(([v, w]) => `<option value="${escapeHtml(v)}"${v === chosen ? ' selected' : ''}>${escapeHtml(w)}</option>`).join('') + '</select>';
  const columns = [['status', 'State'], ['name', 'Name'], ['type', 'Kind'], ['os', 'System'], ['ip', 'Address'], ['department', 'Department'], ['assigned_to', 'Assigned to'], ['last_seen', 'Last seen']];

  document.getElementById('view-devices').innerHTML = `
    <div class="filter-bar">
      <input class="input" id="dev-search" aria-label="Search the devices" placeholder="Name, address or person" value="${escapeHtml(f.search)}">
      ${pick('dev-type', 'Kind', 'Any kind', Object.entries(TYPES), f.type)}
      ${pick('dev-status', 'State', 'Any state', Object.entries(STATES).map(([k, v]) => [k, v[0]]), f.status)}
      ${pick('dev-dept', 'Department', 'Any department', departments.map(d => [d, d]), f.dept)}
      <button type="button" class="btn" onclick="exportDevicesCSV()">Save as CSV</button>
      <button type="button" class="btn primary" onclick="openAddDeviceModal()">Add a device</button>
    </div>
    <div class="sheet tall">
      <table class="tbl t-dev">
        <thead><tr>${columns.map(([k, w]) => `<th data-sort="${k}"${['name', 'status', 'last_seen'].includes(k) ? ' class="m"' : ''}><button type="button">${w}</button></th>`).join('')}<th></th></tr></thead>
        <tbody id="dev-body"></tbody>
      </table>
    </div>
    <p id="dev-footer" class="under"></p>`;

  [['dev-search', 'input', 'search'], ['dev-type', 'change', 'type'], ['dev-status', 'change', 'status'], ['dev-dept', 'change', 'dept']].forEach(([id, event, key]) => {
    document.getElementById(id).addEventListener(event, e => { APP_STATE.filters[key] = e.target.value; renderDevicesTable(); });
  });
  document.querySelectorAll('[data-sort]').forEach(th => {
    th.addEventListener('click', () => {
      const by = th.dataset.sort;
      if (APP_STATE.sort.field === by) APP_STATE.sort.asc = !APP_STATE.sort.asc;
      else APP_STATE.sort = { field: by, asc: true };
      renderDevicesTable();
    });
  });
  renderDevicesTable();
};

function renderDevicesTable() {
  const f = APP_STATE.filters;
  const search = f.search.toLowerCase();
  const list = APP_STATE.devices.filter(d => {
    if (f.type && d.type !== f.type) return false;
    if (f.status && d.status !== f.status) return false;
    if (f.dept && d.department !== f.dept) return false;
    if (!search) return true;
    return [d.name, d.hostname, d.ip, d.mac, d.serial, d.asset_tag, d.assigned_to, d.os, d.department, d.location].filter(Boolean).join(' ').toLowerCase().includes(search);
  });

  const { field: by, asc } = APP_STATE.sort;
  list.sort((a, b) => {
    const x = a[by] || '', y = b[by] || '';
    return (x < y ? -1 : x > y ? 1 : 0) * (asc ? 1 : -1);
  });
  document.querySelectorAll('[data-sort]').forEach(th => {
    const on = th.dataset.sort === by;
    th.classList.toggle('sorted', on);
    th.classList.toggle('asc', on && asc);
    if (on) th.setAttribute('aria-sort', asc ? 'ascending' : 'descending'); else th.removeAttribute('aria-sort');
  });

  const body = document.getElementById('dev-body');
  if (!body) return;
  body.innerHTML = list.length ? list.map(d => `
    <tr onclick="showDeviceDetail('${d.id}')">
      <td class="c-state">${statusText(d.status)}</td>
      <td class="whole c-name"><button type="button" class="open">${escapeHtml(d.name)}</button><span>${escapeHtml(d.hostname || '')}</span></td>
      <td class="c-kind">${typeName(d.type)}</td>
      <td class="c-os">${escapeHtml(d.os || '')} <span>${escapeHtml(d.os_version || '')}</span></td>
      <td class="mono whole c-ip">${escapeHtml(d.ip || '')}</td>
      <td class="c-dept">${escapeHtml(d.department || '')}</td>
      <td class="c-who">${escapeHtml(d.assigned_to || '')}</td>
      <td class="whole c-seen">${timeAgo(d.last_seen)}</td>
      <td class="end" onclick="event.stopPropagation()"><button type="button" class="btn" onclick="openEditDeviceModal('${d.id}')">Edit</button></td>
    </tr>`).join('') : emptyRow(9, APP_STATE.devices.length ? 'No device matches' : 'No device yet');
  document.getElementById('dev-footer').textContent = `${list.length} of ${plural(APP_STATE.devices.length, 'device')}`;
}

// Software
VIEW_RENDERERS.software = function() {
  const grouped = {};
  APP_STATE.software.forEach(s => {
    const key = s.name + '::' + s.publisher;
    const g = grouped[key] = grouped[key] || { name: s.name, publisher: s.publisher, versions: new Set(), devices: new Set() };
    g.versions.add(s.version);
    g.devices.add(s.device_id);
  });
  const list = Object.values(grouped).sort((a, b) => b.devices.size - a.devices.size);

  document.getElementById('view-software').innerHTML = figures([
      ['Applications', list.length], ['Installations', APP_STATE.software.length], ['Publishers', new Set(list.map(l => l.publisher)).size]
    ], true) + `
    <div class="filter-bar">
      <input class="input" id="sw-search" aria-label="Search the software" placeholder="Application or publisher">
      <button type="button" class="btn" onclick="exportSoftwareCSV()">Save as CSV</button>
    </div>
    <div class="sheet"><table class="tbl t-soft">
      <thead><tr><th>Application</th><th>Publisher</th><th>Versions</th><th class="num">Devices</th></tr></thead>
      <tbody id="sw-body"></tbody>
    </table></div>`;

  const draw = () => {
    const q = document.getElementById('sw-search').value.toLowerCase();
    const found = list.filter(s => !q || s.name.toLowerCase().includes(q) || (s.publisher || '').toLowerCase().includes(q));
    document.getElementById('sw-body').innerHTML = found.length ? found.map(s => `
      <tr data-name="${escapeHtml(s.name)}" onclick="showSoftwareDetail(this.dataset.name)">
        <td><button type="button" class="open">${escapeHtml(s.name)}</button></td>
        <td class="c-line">${escapeHtml(s.publisher)}</td>
        <td class="c-line">${[...s.versions].slice(0, 3).map(escapeHtml).join(', ')}${s.versions.size > 3 ? ' and ' + (s.versions.size - 3) + ' more' : ''}</td>
        <td class="num devices" data-word="${s.devices.size === 1 ? 'device' : 'devices'}">${s.devices.size}</td>
      </tr>`).join('') : emptyRow(4, list.length ? 'No application matches' : 'No software yet. It is added on the page of each device');
  };
  document.getElementById('sw-search').addEventListener('input', draw);
  draw();
};

// Accounts
VIEW_RENDERERS.users = function() {
  const grouped = {};
  APP_STATE.user_accts.forEach(u => {
    const g = grouped[u.username] = grouped[u.username] || { username: u.username, full_name: u.full_name, devices: new Set(), is_admin: false, last_login: null, source: u.source };
    g.devices.add(u.device_id);
    if (u.is_admin) g.is_admin = true;
    if (u.last_login && (!g.last_login || u.last_login > g.last_login)) g.last_login = u.last_login;
  });
  const list = Object.values(grouped).sort((a, b) => b.devices.size - a.devices.size);

  document.getElementById('view-users').innerHTML = figures([
      ['Accounts', list.length], ['Administrators', list.filter(u => u.is_admin).length, '', 'warn'], ['In the domain', list.filter(u => u.source === 'domain').length]
    ], true) + `
    <div class="filter-bar"><input class="input" id="usr-search" aria-label="Search the accounts" placeholder="Username or full name"></div>
    <div class="sheet"><table class="tbl t-acc">
      <thead><tr><th>Username</th><th>Full name</th><th>Source</th><th>Rights</th><th class="num">Devices</th><th>Last sign-in</th></tr></thead>
      <tbody id="usr-body"></tbody>
    </table></div>`;

  const draw = () => {
    const q = document.getElementById('usr-search').value.toLowerCase();
    const found = list.filter(u => !q || u.username.toLowerCase().includes(q) || (u.full_name || '').toLowerCase().includes(q));
    document.getElementById('usr-body').innerHTML = found.length ? found.map(u => `
      <tr>
        <td><b>${escapeHtml(u.username)}</b></td>
        <td class="c-line">${escapeHtml(u.full_name || '')}</td>
        <td class="c-source">${u.source === 'domain' ? 'Domain' : 'Local'}</td>
        <td class="c-rights">${u.is_admin ? '<span class="state warn">Administrator</span>' : 'User'}</td>
        <td class="num devices" data-word="${u.devices.size === 1 ? 'device' : 'devices'}">${u.devices.size}</td>
        <td class="c-last">${u.last_login ? timeAgo(u.last_login) : ''}</td>
      </tr>`).join('') : emptyRow(6, list.length ? 'No account matches' : 'No account yet. It is added on the page of each device');
  };
  document.getElementById('usr-search').addEventListener('input', draw);
  draw();
};

// Networks
VIEW_RENDERERS.subnets = function() {
  const inSubnet = s => APP_STATE.devices.filter(d => inRange(d.ip, s.cidr)).length;
  const many = n => `<td class="num devices" data-word="${n === 1 ? 'device' : 'devices'}">${n}</td>`;
  document.getElementById('view-subnets').innerHTML = `
    <div class="filter-bar"><button type="button" class="btn primary" onclick="openAddSubnetModal()">Add a network</button></div>
    <div class="sheet"><table class="tbl t-net">
      <thead><tr><th>Name</th><th>Range</th><th>VLAN</th><th>Description</th><th class="num">Devices</th><th></th></tr></thead>
      <tbody>${APP_STATE.subnets.length ? APP_STATE.subnets.map(s => `
        <tr>
          <td><b>${escapeHtml(s.name)}</b></td>
          <td class="mono whole c-range">${escapeHtml(s.cidr)}</td>
          <td class="mono c-vlan">${s.vlan || ''}</td>
          <td class="c-line">${escapeHtml(s.description || '')}</td>
          ${many(inSubnet(s))}
          <td class="end"><button type="button" class="btn" onclick="deleteSubnet('${s.id}')">Delete</button></td>
        </tr>`).join('') : emptyRow(6, 'No network yet')}</tbody>
    </table></div>`;
};

// Credentials
const CREDENTIAL_TYPES = { ssh: 'SSH', wmi: 'WMI (Windows)', snmp: 'SNMP', api: 'API token' };
VIEW_RENDERERS.credentials = function() {
  document.getElementById('view-credentials').innerHTML = `
    <p class="say">This list shows which accounts a scan would need. The scan in NetMap is a rehearsal and uses none of them, and a secret typed here is only scrambled, not encrypted, so do not enter one that is in use.</p>
    <div class="filter-bar"><button type="button" class="btn primary" onclick="openAddCredentialModal()">Add a credential</button></div>
    <div class="sheet"><table class="tbl t-cred">
      <thead><tr><th>Name</th><th>Kind</th><th>Username</th><th>Description</th><th></th></tr></thead>
      <tbody>${APP_STATE.credentials.length ? APP_STATE.credentials.map(c => `
        <tr>
          <td><b>${escapeHtml(c.name)}</b></td>
          <td class="whole c-kind">${escapeHtml(CREDENTIAL_TYPES[c.type] || c.type)}</td>
          <td class="mono whole c-user">${escapeHtml(c.username)}</td>
          <td class="c-line">${escapeHtml(c.description || '')}</td>
          <td class="end"><button type="button" class="btn" onclick="deleteCredential('${c.id}')">Delete</button></td>
        </tr>`).join('') : emptyRow(5, 'No credential yet')}</tbody>
    </table></div>`;
};

// Discovery
VIEW_RENDERERS.discovery = function() {
  const { subnets, credentials } = APP_STATE;
  document.getElementById('view-discovery').innerHTML = `
    <p class="say">A web page cannot scan a network, so nothing is sent from here. The rehearsal shows the steps of a real scan and adds up to three made-up workstations to the inventory.</p>
    <div class="split">
      ${part('Set it up', '', `<div class="form">
        ${choice('Network', 'scan-subnet', subnets.length ? subnets.map(s => [s.cidr, s.name + ', ' + s.cidr]) : [['', 'Add a network first']])}
        ${choice('Credential', 'scan-cred', credentials.length ? credentials.map(c => [c.id, c.name]) : [['', 'None']])}
        ${field('Name of the scan', 'scan-name', `value="Scan of ${day(new Date())}"`)}
        <button type="button" class="btn primary" onclick="runDiscoveryScan()">Start the rehearsal</button>
      </div>`)}
      ${part('What happens', '', `<div class="term" id="scan-console"><span class="dim">The steps appear here once it starts.</span></div>
        <div class="progress" id="scan-progress" hidden><span id="scan-progress-fill"></span></div>`)}
    </div>
    <div class="below">
      ${part('Scans so far', '', `<div class="sheet plain"><table class="tbl t-scan">
        <thead><tr><th>Name</th><th>Network</th><th>Started</th><th class="num">Took</th><th class="num">Found</th><th class="num">New</th><th>State</th></tr></thead>
        <tbody>${APP_STATE.scans.length ? newestFirst(APP_STATE.scans).map(s => `
          <tr>
            <td><b>${escapeHtml(s.name)}</b></td>
            <td class="whole c-range">${escapeHtml(s.subnet)}</td>
            <td class="whole c-when">${timeAgo(s.started_at)}</td>
            <td class="num whole c-took">${s.completed_at ? howLong(new Date(s.completed_at) - new Date(s.started_at)) : ''}</td>
            <td class="num c-found">${s.devices_found || 0}</td>
            <td class="num c-new">${s.devices_new || 0}</td>
            <td class="c-state">${s.status === 'completed' ? 'Finished' : escapeHtml(s.status)}</td>
          </tr>`).join('') : emptyRow(7, 'No scan yet')}</tbody>
      </table></div>`)}
    </div>`;
};

// Reports
VIEW_RENDERERS.reports = function() {
  const now = Date.now();
  const devices = APP_STATE.devices;
  const reports = [
    { title: 'Offline devices', desc: 'They have stopped answering, and what is on them is out of sight', data: devices.filter(d => d.status === 'down'), tone: 'crit' },
    { title: 'Not seen for two weeks', desc: 'Lost, stored away, or taken off the network without anyone being told', data: devices.filter(d => d.last_seen && now - new Date(d.last_seen).getTime() > 14 * DAY), tone: 'warn' },
    { title: 'Systems at the end of support', desc: 'Windows 7 and 10, and Windows Server 2012 and 2016: fixes have stopped or soon will', data: devices.filter(d => ((d.os || '') + ' ' + (d.os_version || '')).match(/Windows 10|Windows 7|Windows Server 201[26]/)), tone: 'crit' },
    { title: 'Warranty over', desc: 'A failed part is no longer replaced by the maker', data: devices.filter(d => endsWithin(d, 0, now)), tone: 'crit' },
    { title: 'Warranty ends within 90 days', desc: 'Time to renew it or to plan a replacement', data: devices.filter(d => endsWithin(d, now, now + 90 * DAY)), tone: 'warn' },
    { title: 'Workstations with no owner', desc: 'Nobody answers for them when something goes wrong', data: devices.filter(d => d.type === 'desktop' && !d.assigned_to), tone: 'warn' },
    { title: 'No serial number', desc: 'The record cannot be matched to the device itself', data: devices.filter(d => !d.serial), tone: 'warn' },
    { title: 'Small disks', desc: 'Workstations with less than 256 GB, which run out of room for updates', data: devices.filter(d => d.type === 'desktop' && d.disk_gb > 0 && d.disk_gb < 256), tone: '' }
  ];
  document.getElementById('view-reports').innerHTML = `
    <div class="sheet"><table class="tbl t-rep">
      <thead><tr><th>Report</th><th>Why it matters</th><th class="num">Devices</th></tr></thead>
      <tbody>${reports.map((r, i) => `
        <tr onclick="openReportModal(${i})">
          <td><button type="button" class="open">${r.title}</button></td>
          <td class="c-line">${r.desc}</td>
          <td class="num"><b class="${r.data.length ? r.tone : ''}">${r.data.length}</b></td>
        </tr>`).join('')}</tbody>
    </table></div>`;
  window.REPORT_CACHE = reports;
};

function openReportModal(i) {
  const r = window.REPORT_CACHE[i];
  if (!r) return;
  const rows = r.data.slice(0, 100);
  openModal(`
    <h2>${r.title}</h2>
    <p>${r.desc}. ${plural(r.data.length, 'device')}${r.data.length > 100 ? ', the first 100 shown' : ''}.</p>
    <div class="sheet"><table class="tbl t-list">
      <thead><tr><th>Name</th><th>Kind</th><th>Address</th><th>Last seen</th></tr></thead>
      <tbody>${rows.length ? rows.map(d => `
        <tr onclick="closeModal();showDeviceDetail('${d.id}')">
          <td><button type="button" class="open">${escapeHtml(d.name)}</button></td>
          <td class="c-second">${typeName(d.type)}</td>
          <td class="mono whole c-third">${escapeHtml(d.ip || '')}</td>
          <td class="whole c-last">${timeAgo(d.last_seen)}</td>
        </tr>`).join('') : emptyRow(4, 'Nothing on this list')}</tbody>
    </table></div>
    <div class="modal-actions">
      <button type="button" class="btn" onclick="closeModal()">Close</button>
      <button type="button" class="btn primary" onclick="exportReport(${i})">Save as CSV</button>
    </div>`, 'lg');
}

function exportReport(i) {
  const r = window.REPORT_CACHE[i];
  if (!r) return;
  if (!r.data.length) { toast('Nothing on this list to save', 'crit'); return; }
  downloadCSV(r.data.map(d => ({
    name: d.name, type: d.type, os: d.os, ip: d.ip, department: d.department,
    assigned_to: d.assigned_to, last_seen: d.last_seen, warranty_expiry: d.warranty_expiry
  })), 'netmap_' + r.title.toLowerCase().replace(/[^a-z0-9]+/g, '_') + '.csv');
  toast('Saved ' + plural(r.data.length, 'row'));
}

// Audit log
const ACTIONS = {
  org_created: 'Inventory created', scan_completed: 'Scan finished', device_added: 'Device added', device_updated: 'Device changed',
  device_deleted: 'Device deleted', software_added: 'Software added', software_deleted: 'Software deleted', account_added: 'Account added', account_deleted: 'Account deleted',
  subnet_added: 'Network added', subnet_deleted: 'Network deleted', credential_added: 'Credential added', credential_deleted: 'Credential deleted'
};
VIEW_RENDERERS.audit = async function() {
  const log = (await DB.getAuditLog(CURRENT_ORG.id)).sort((a, b) => (b.timestamp || '').localeCompare(a.timestamp || ''));
  document.getElementById('view-audit').innerHTML = `
    <div class="sheet"><table class="tbl t-log">
      <thead><tr><th>When</th><th>What</th><th>Detail</th><th>By</th></tr></thead>
      <tbody>${log.length ? log.map(e => `
        <tr>
          <td class="c-when">${dayAndTime(e.timestamp)}</td>
          <td class="whole c-what"><b>${escapeHtml(ACTIONS[e.action] || e.action)}</b></td>
          <td class="c-line">${escapeHtml(e.detail)}</td>
          <td class="c-by">${escapeHtml(e.user)}</td>
        </tr>`).join('') : emptyRow(4, 'Nothing has changed yet')}</tbody>
    </table></div>`;
};

// One device
async function showDeviceDetail(id, tab) {
  const d = APP_STATE.devices.find(x => x.id === id);
  if (!d) return;
  APP_STATE.selectedDevice = d;
  const software = await DB.getSoftwareByDevice(id);
  const accounts = await DB.getUserAcctsByDevice(id);
  const network = networkOf(d);
  const content = document.getElementById('detail-content');

  content.innerHTML = `
    <div class="head">
      <div><h2>${escapeHtml(d.name)}</h2><p>${statusText(d.status)}, ${typeName(d.type).toLowerCase()}, ${escapeHtml(d.os || 'unknown system')} ${escapeHtml(d.os_version || '')}</p></div>
      <button type="button" class="btn" onclick="closeDetail()">Close</button>
    </div>
    <div class="tabs">
      <button type="button" class="tab on" data-tab="overview">Record</button>
      <button type="button" class="tab" data-tab="software">Software (${software.length})</button>
      <button type="button" class="tab" data-tab="users">Accounts (${accounts.length})</button>
      <button type="button" class="tab" data-tab="network">Network</button>
    </div>
    <div class="tab-content on" id="tab-overview">
      <h3>Hardware</h3>
      ${facts([
        ['Maker', orMissing(d.manufacturer)], ['Model', orMissing(d.model)], ['Serial number', orMissing(d.serial)], ['Asset tag', orMissing(d.asset_tag)],
        ['Processor', orMissing(d.cpu)], ['Cores', orMissing(d.cores)], ['Memory', d.ram_gb ? d.ram_gb + ' GB' : missing], ['Storage', d.disk_gb ? d.disk_gb + ' GB' : missing]
      ])}
      <h3>Who has it</h3>
      ${facts([['Department', orMissing(d.department)], ['Place', orMissing(d.location)], ['Assigned to', orMissing(d.assigned_to)], ['Email', orMissing(d.assigned_email)]])}
      <h3>Its life</h3>
      ${facts([
        ['Bought', d.purchase_date ? day(d.purchase_date) : missing], ['Warranty ends', d.warranty_expiry ? day(d.warranty_expiry) : missing],
        ['Cost', d.cost ? escapeHtml(Number(d.cost).toLocaleString('en-US')) : missing],
        ['First recorded', day(d.created_at)], ['Last seen', timeAgo(d.last_seen)], ['Recorded by', escapeHtml(d.discovered_by || 'Hand')]
      ])}
      ${d.notes ? '<h3>Notes</h3><p>' + escapeHtml(d.notes) + '</p>' : ''}
      <div class="modal-actions">
        <button type="button" class="btn danger" onclick="confirmDeleteDevice('${d.id}')">Delete</button>
        <button type="button" class="btn primary" onclick="openEditDeviceModal('${d.id}')">Edit</button>
      </div>
    </div>
    <div class="tab-content" id="tab-software">
      ${software.length ? '<ul class="rows">' + software.map(s => `
        <li><p><b>${escapeHtml(s.name)}</b><span>${escapeHtml(s.publisher || '')}</span></p><p class="end">${escapeHtml(s.version || '')}<br>${s.by_hand ? removeButton('software', s.id, d.id) : `<span>${s.install_date ? day(s.install_date) : ''}</span>`}</p></li>`).join('') + '</ul>' : '<p class="empty">No software recorded</p>'}
      ${addForm('software', d.id, 'Add the application', field('Application', 'a-sw-name', 'name="name" required') + field('Version', 'a-sw-version', 'name="version"') + field('Publisher', 'a-sw-publisher', 'name="publisher"'))}
    </div>
    <div class="tab-content" id="tab-users">
      ${accounts.length ? '<ul class="rows">' + accounts.map(u => `
        <li><p><b>${escapeHtml(u.username)}</b><span>${escapeHtml(u.full_name || '')}</span></p><p class="end">${u.is_admin ? '<span class="warn">Administrator</span>' : 'User'}<br>${u.by_hand ? removeButton('account', u.id, d.id) : `<span>${timeAgo(u.last_login)}</span>`}</p></li>`).join('') + '</ul>' : '<p class="empty">No account recorded</p>'}
      ${addForm('account', d.id, 'Add the account', field('Username', 'a-ac-name', 'name="name" autocomplete="off" required') + field('Full name', 'a-ac-full', 'name="full_name" autocomplete="off"') + choice('Source', 'a-ac-source', [['local', 'Local'], ['domain', 'Domain']], 'local') + choice('Rights', 'a-ac-rights', [['user', 'User'], ['admin', 'Administrator']], 'user'))}
    </div>
    <div class="tab-content" id="tab-network">
      ${facts([['Hostname', orMissing(d.hostname)], ['IP address', orMissing(d.ip)], ['MAC address', orMissing(d.mac)], ['Network', network ? escapeHtml(network.name + ', ' + network.cidr) : missing]])}
    </div>`;

  content.querySelectorAll('.tab').forEach(t => {
    t.addEventListener('click', () => {
      content.querySelectorAll('.tab, .tab-content').forEach(x => x.classList.remove('on'));
      t.classList.add('on');
      content.querySelector('#tab-' + t.dataset.tab).classList.add('on');
    });
  });
  if (tab) content.querySelector(`[data-tab="${tab}"]`).click();
  document.getElementById('detail-panel').classList.add('open');
}

// An application or an account recorded on a device by hand
const removeButton = (kind, id, deviceId) => `<button type="button" class="link" onclick="deleteFromDevice('${kind}', '${id}', '${deviceId}')">Delete</button>`;
const addForm = (kind, deviceId, button, fields) => `<form class="modal-grid" onsubmit="addToDevice(event, '${kind}', '${deviceId}')">${fields}<button type="submit" class="btn">${button}</button></form>`;

async function addToDevice(e, kind, deviceId) {
  e.preventDefault();
  const d = APP_STATE.devices.find(x => x.id === deviceId);
  const get = name => { const input = e.target.elements[name]; return input ? input.value.trim() : ''; };
  const record = { org_id: CURRENT_ORG.id, device_id: deviceId, by_hand: true };
  if (kind === 'software') await DB.addSoftware({ ...record, name: get('name'), version: get('version'), publisher: get('publisher') });
  else await DB.addUserAcct({ ...record, username: get('name'), full_name: get('full_name'), source: get('a-ac-source'), is_admin: get('a-ac-rights') === 'admin' });
  await afterDeviceChange(kind + '_added', get('name') + ', on ' + d.name, deviceId, kind);
}

async function deleteFromDevice(kind, id, deviceId) {
  const d = APP_STATE.devices.find(x => x.id === deviceId);
  const store = kind === 'software' ? 'software' : 'user_accts';
  const record = await dbGet(store, id);
  await dbDelete(store, id);
  await afterDeviceChange(kind + '_deleted', (record.name || record.username) + ', on ' + d.name, deviceId, kind);
}

async function afterDeviceChange(action, detail, deviceId, kind) {
  await DB.log(CURRENT_ORG.id, action, detail);
  await loadCurrentOrgData();
  VIEW_RENDERERS[document.querySelector('.view.active').id.slice(5)]();
  await showDeviceDetail(deviceId, kind === 'software' ? 'software' : 'users');
  toast(ACTIONS[action]);
}

function closeDetail() {
  document.getElementById('detail-panel').classList.remove('open');
  APP_STATE.selectedDevice = null;
}

// Adding and changing a device
const DEVICE_FIELDS = [
  ['f-name', 'name', 'Name', 'ws-eng-123'], ['f-hostname', 'hostname', 'Hostname', 'ws-eng-123.corp.local'],
  ['f-type', 'type'], ['f-status', 'status'],
  ['f-os', 'os', 'Operating system', 'Windows 11 Pro'], ['f-osver', 'os_version', 'Version', '23H2'],
  ['f-mfr', 'manufacturer', 'Maker', 'Dell'], ['f-model', 'model', 'Model', 'OptiPlex 7090'],
  ['f-serial', 'serial', 'Serial number', ''], ['f-asset', 'asset_tag', 'Asset tag', ''],
  ['f-cpu', 'cpu', 'Processor', 'Intel Core i7-11700'], ['f-cores', 'cores', 'Cores', '8', 'number'],
  ['f-ram', 'ram_gb', 'Memory in GB', '16', 'number'], ['f-disk', 'disk_gb', 'Storage in GB', '512', 'number'],
  ['f-ip', 'ip', 'IP address', '10.10.1.50'], ['f-mac', 'mac', 'MAC address', 'AA:BB:CC:DD:EE:FF'],
  ['f-dept', 'department', 'Department', ''], ['f-loc', 'location', 'Place', ''],
  ['f-assigned', 'assigned_to', 'Assigned to', ''], ['f-email', 'assigned_email', 'Email', ''],
  ['f-bought', 'purchase_date', 'Bought', '', 'date'], ['f-warranty', 'warranty_expiry', 'Warranty ends', '', 'date'],
  ['f-cost', 'cost', 'Cost', '', 'number'], ['f-notes', 'notes', 'Notes', '']
];
function deviceForm(d) {
  return '<div class="modal-grid">' + DEVICE_FIELDS.map(([id, key, label, example, kind]) => {
    if (key === 'type') return choice('Kind', id, Object.entries(TYPES), d ? d.type : 'desktop');
    if (key === 'status') return choice('State', id, Object.entries(STATES).map(([k, v]) => [k, v[0]]), d ? d.status : 'up');
    return field(label, id, (kind ? `type="${kind}" ${kind === 'number' ? 'min="0" ' : ''}` : '') + (d ? `value="${escapeHtml(d[key] || '')}"` : `placeholder="${example}"`));
  }).join('') + '</div>';
}
function readDeviceForm() {
  return Object.fromEntries(DEVICE_FIELDS.map(([id, key, , , kind]) => {
    const value = document.getElementById(id).value.trim();
    return [key, kind === 'number' ? Number(value) || null : value];
  }));
}

function openAddDeviceModal() {
  openModal(`
    <h2>Add a device</h2>
    ${deviceForm()}
    <div class="modal-actions">
      <button type="button" class="btn" onclick="closeModal()">Cancel</button>
      <button type="button" class="btn primary" onclick="saveNewDevice()">Add the device</button>
    </div>`, 'lg');
}

async function saveNewDevice() {
  const d = readDeviceForm();
  if (!d.name) { toast('A device needs a name', 'crit'); return; }
  Object.assign(d, { org_id: CURRENT_ORG.id, hostname: d.hostname || d.name, last_seen: new Date().toISOString(), discovered_by: 'Hand' });
  await DB.addDevice(d);
  await DB.log(CURRENT_ORG.id, 'device_added', d.name);
  await loadCurrentOrgData();
  closeModal();
  toast('The device is in the inventory');
  showView('devices');
}

function openEditDeviceModal(id) {
  const d = APP_STATE.devices.find(x => x.id === id);
  if (!d) return;
  openModal(`
    <h2>Change ${escapeHtml(d.name)}</h2>
    ${deviceForm(d)}
    <div class="modal-actions">
      <button type="button" class="btn" onclick="closeModal()">Cancel</button>
      <button type="button" class="btn primary" onclick="saveEditDevice('${d.id}')">Save</button>
    </div>`, 'lg');
}

// What a change replaced, for the audit log. Who had the device before is what gets asked for later
function whatChanged(before, after) {
  const words = { type: v => TYPES[v], status: v => (STATES[v] || [v])[0], assigned_to: v => v || 'nobody' };
  return DEVICE_FIELDS.filter(([, key]) => String(before[key] || '') !== String(after[key] || '')).map(([, key, label]) => {
    const word = v => (words[key] ? words[key](v) : v) || 'empty';
    return `. ${label || { type: 'Kind', status: 'State' }[key]}: ${word(after[key])}, was ${word(before[key])}`;
  }).join('');
}

async function saveEditDevice(id) {
  const d = await DB.getDevice(id);
  if (!d) return;
  const before = { ...d };
  Object.assign(d, readDeviceForm());
  await DB.addDevice(d);
  await DB.log(CURRENT_ORG.id, 'device_updated', d.name + whatChanged(before, d));
  await loadCurrentOrgData();
  closeModal();
  closeDetail();
  toast('Saved');
  renderDevicesTable();
}

function confirmDeleteDevice(id) {
  const d = APP_STATE.devices.find(x => x.id === id);
  if (!d) return;
  openModal(`
    <h2>Delete ${escapeHtml(d.name)}?</h2>
    <p>Its software and its accounts are deleted with it, and this cannot be undone.</p>
    <div class="modal-actions">
      <button type="button" class="btn" onclick="closeModal()">Keep it</button>
      <button type="button" class="btn danger" onclick="deleteDeviceConfirmed('${id}')">Delete</button>
    </div>`);
}

async function deleteDeviceConfirmed(id) {
  const d = APP_STATE.devices.find(x => x.id === id);
  await DB.deleteDevice(id);
  await DB.log(CURRENT_ORG.id, 'device_deleted', d ? d.name : id);
  await loadCurrentOrgData();
  closeModal();
  closeDetail();
  toast('The device is deleted');
  if (document.getElementById('view-devices').classList.contains('active')) renderDevicesTable();
  else if (document.getElementById('view-dashboard').classList.contains('active')) VIEW_RENDERERS.dashboard();
}

// Adding and deleting networks and credentials
function openAddSubnetModal() {
  openModal(`
    <h2>Add a network</h2>
    <div class="modal-grid one">
      ${field('Name', 'f-sn-name', 'placeholder="Office LAN"')}
      ${field('Range', 'f-sn-cidr', 'placeholder="10.10.1.0/24"')}
      ${field('VLAN, if it has one', 'f-sn-vlan', 'placeholder="10" inputmode="numeric"')}
      ${field('Description', 'f-sn-desc')}
    </div>
    <div class="modal-actions">
      <button type="button" class="btn" onclick="closeModal()">Cancel</button>
      <button type="button" class="btn primary" onclick="saveNewSubnet()">Add the network</button>
    </div>`);
}

async function saveNewSubnet() {
  const get = id => document.getElementById(id).value.trim();
  const name = get('f-sn-name'), cidr = get('f-sn-cidr');
  if (!name || !cidr) { toast('A network needs a name and a range', 'crit'); return; }
  await DB.addSubnet({ org_id: CURRENT_ORG.id, name, cidr, vlan: parseInt(get('f-sn-vlan')) || null, description: get('f-sn-desc') });
  await DB.log(CURRENT_ORG.id, 'subnet_added', name);
  await loadCurrentOrgData();
  closeModal();
  toast('The network is added');
  showView('subnets');
}

async function deleteSubnet(id) {
  const s = APP_STATE.subnets.find(x => x.id === id);
  if (!s || !confirm(`Delete the network ${s.name}?`)) return;
  await DB.deleteSubnet(id);
  await DB.log(CURRENT_ORG.id, 'subnet_deleted', s.name);
  await loadCurrentOrgData();
  toast('The network is deleted');
  VIEW_RENDERERS.subnets();
}

function openAddCredentialModal() {
  openModal(`
    <h2>Add a credential</h2>
    <p>The secret is only scrambled in this browser, not encrypted. Do not enter one that is in use.</p>
    <div class="modal-grid one">
      ${field('Name', 'f-cr-name', 'placeholder="SSH for the servers"')}
      ${choice('Kind', 'f-cr-type', Object.entries(CREDENTIAL_TYPES), 'ssh')}
      ${field('Username', 'f-cr-user', 'autocomplete="off"')}
      ${field('Secret', 'f-cr-pass', 'type="password" autocomplete="new-password"')}
      ${field('Description', 'f-cr-desc')}
    </div>
    <div class="modal-actions">
      <button type="button" class="btn" onclick="closeModal()">Cancel</button>
      <button type="button" class="btn primary" onclick="saveNewCredential()">Add the credential</button>
    </div>`);
}

async function saveNewCredential() {
  const get = id => document.getElementById(id).value.trim();
  const name = get('f-cr-name'), username = get('f-cr-user');
  if (!name || !username) { toast('A credential needs a name and a username', 'crit'); return; }
  // base64 turned around: it hides the secret from a glance and is no encryption
  const encrypted = btoa(document.getElementById('f-cr-pass').value).split('').reverse().join('');
  await DB.addCredential({ org_id: CURRENT_ORG.id, name, type: get('f-cr-type'), username, encrypted, description: get('f-cr-desc') });
  await DB.log(CURRENT_ORG.id, 'credential_added', name);
  await loadCurrentOrgData();
  closeModal();
  toast('The credential is added');
  VIEW_RENDERERS.credentials();
}

async function deleteCredential(id) {
  const c = APP_STATE.credentials.find(x => x.id === id);
  if (!c || !confirm(`Delete the credential ${c.name}?`)) return;
  await DB.deleteCredential(id);
  await DB.log(CURRENT_ORG.id, 'credential_deleted', c.name);
  await loadCurrentOrgData();
  toast('The credential is deleted');
  VIEW_RENDERERS.credentials();
}

// The rehearsal of a scan: it waits, writes the steps of a real one, and makes up a few workstations
async function runDiscoveryScan() {
  const subnet = document.getElementById('scan-subnet').value;
  const name = document.getElementById('scan-name').value || 'Scan';
  if (!subnet) { toast('Add a network first', 'crit'); return; }

  const out = document.getElementById('scan-console');
  const bar = document.getElementById('scan-progress-fill');
  document.getElementById('scan-progress').hidden = false;
  out.innerHTML = '';
  const write = (words, tone) => {
    const line = document.createElement('span');
    line.className = tone || '';
    line.textContent = words + '\n';
    out.appendChild(line);
    out.scrollTop = out.scrollHeight;
  };
  const at = share => { bar.style.width = share + '%'; };
  const found = Math.floor(Math.random() * 8) + 3;
  const started = new Date();
  at(0);

  write('Rehearsal of a scan of ' + subnet);
  write('Nothing is sent to the network\n', 'dim');
  const steps = [
    [600, 10, 'Range worked out', (2 ** (32 - Number(subnet.split('/')[1] || 24)) - 2) + ' addresses to try'],
    [900, 25, 'Ping sweep', found + ' hosts would answer'],
    [700, 40, 'Address table read', 'a MAC address for each host'],
    [900, 55, 'Ports tried: 22, 135, 445, 3389', 'which service each host offers'],
    [900, 70, 'Signed in to each host', 'over SSH, WMI or SNMP'],
    [900, 85, 'Records collected', 'hostname, system, hardware, software and accounts']
  ];
  for (const [wait, share, step, note] of steps) {
    await sleep(wait);
    write(step);
    write('  ' + note, 'dim');
    at(share);
  }

  const departments = ['Engineering', 'Sales', 'Marketing'];
  const pick = n => Math.floor(Math.random() * n);
  const added = Math.min(found, 3);
  write('');
  for (let i = 0; i < added; i++) {
    const dept = departments[pick(3)];
    const free = (key, draw) => { let x; do x = draw(); while (APP_STATE.devices.some(d => d[key] === x)); return x; };
    const id = free('name', () => 'ws-' + dept.toLowerCase().slice(0, 3) + '-' + (pick(900) + 100));
    const ip = free('ip', () => subnet.split('/')[0].split('.').slice(0, 3).join('.') + '.' + (pick(200) + 50));
    await DB.addDevice({
      org_id: CURRENT_ORG.id, name: id, hostname: id + '.corp.local', type: 'desktop', status: 'up',
      os: 'Windows 11 Pro', os_version: '23H2', manufacturer: 'Dell', model: 'OptiPlex 7090',
      serial: 'DL' + Math.random().toString(36).slice(2, 9).toUpperCase(), asset_tag: 'AST-' + (20000 + pick(1000)), ip,
      mac: Array.from({ length: 6 }, () => pick(256).toString(16).padStart(2, '0').toUpperCase()).join(':'),
      subnet, cpu: 'Intel Core i7-11700', cores: 8, ram_gb: 32, disk_gb: 512, department: dept, location: 'HQ, floor 2',
      last_seen: new Date().toISOString(), discovered_by: 'Rehearsed scan'
    });
    write('Added ' + id + ' at ' + ip, 'ok');
    await sleep(150);
  }
  at(100);

  const ended = new Date();
  await DB.addScan({
    org_id: CURRENT_ORG.id, name, subnet, started_at: started.toISOString(), completed_at: ended.toISOString(),
    status: 'completed', devices_found: found, devices_new: added, devices_updated: found - added
  });
  await DB.log(CURRENT_ORG.id, 'scan_completed', `${name}: ${found} hosts, ${added} new`);
  write(`\nDone in ${Math.round((ended - started) / 1000)} seconds: ${found} hosts, ${added} new, ${found - added} already recorded`, 'ok');
  await loadCurrentOrgData();
  toast(`Finished: ${added} made-up devices added`);
  setTimeout(() => { if (document.getElementById('view-discovery').classList.contains('active')) VIEW_RENDERERS.discovery(); }, 4000);
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

// Saving to files
function exportDevicesCSV() {
  if (!APP_STATE.devices.length) { toast('There are no devices to save', 'crit'); return; }
  const columns = ['name', 'hostname', 'type', 'status', 'os', 'os_version', 'manufacturer', 'model', 'serial', 'asset_tag', 'ip', 'mac', 'subnet',
    'cpu', 'cores', 'ram_gb', 'disk_gb', 'department', 'location', 'assigned_to', 'assigned_email', 'purchase_date', 'warranty_expiry', 'cost', 'last_seen', 'discovered_by'];
  downloadCSV(APP_STATE.devices.map(d => Object.fromEntries(columns.map(k => [k, d[k]]))), 'netmap_devices_' + new Date().toISOString().slice(0, 10) + '.csv');
  toast('Saved ' + plural(APP_STATE.devices.length, 'device'));
}

function exportSoftwareCSV() {
  if (!APP_STATE.software.length) { toast('There is no software to save', 'crit'); return; }
  const names = Object.fromEntries(APP_STATE.devices.map(d => [d.id, d.name]));
  downloadCSV(APP_STATE.software.map(s => ({
    device: names[s.device_id] || s.device_id, name: s.name, version: s.version, publisher: s.publisher, install_date: s.install_date
  })), 'netmap_software_' + new Date().toISOString().slice(0, 10) + '.csv');
  toast('Saved ' + plural(APP_STATE.software.length, 'row'));
}

function showSoftwareDetail(name) {
  const installs = APP_STATE.software.filter(s => s.name === name);
  const byId = Object.fromEntries(APP_STATE.devices.map(d => [d.id, d]));
  openModal(`
    <h2>${escapeHtml(name)}</h2>
    <p>Installed on ${plural(new Set(installs.map(s => s.device_id)).size, 'device')}.</p>
    <div class="sheet"><table class="tbl t-list">
      <thead><tr><th>Device</th><th>Version</th><th>System</th><th>Installed</th></tr></thead>
      <tbody>${installs.map(s => {
        const d = byId[s.device_id];
        return `<tr onclick="closeModal();showDeviceDetail('${s.device_id}')"><td><button type="button" class="open">${escapeHtml(d ? d.name : 'Unknown')}</button></td><td class="c-second">${escapeHtml(s.version || '')}</td><td class="c-third">${escapeHtml(d ? d.os : '')}</td><td class="whole c-last">${s.install_date ? day(s.install_date) : ''}</td></tr>`;
      }).join('')}</tbody>
    </table></div>
    <div class="modal-actions"><button type="button" class="btn" onclick="closeModal()">Close</button></div>`, 'lg');
}
