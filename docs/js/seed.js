// NetMap: the made-up inventory of the demo account, 87 devices drawn at random from these lists.

// What the devices run, and how often each system is drawn
const OS_LIST = [
  { name: 'Windows 11 Pro', ver: '23H2', type: 'desktop', weight: 25 },
  { name: 'Windows 11 Enterprise', ver: '23H2', type: 'desktop', weight: 18 },
  { name: 'Windows 10 Pro', ver: '22H2', type: 'desktop', weight: 12 },
  { name: 'macOS Sonoma', ver: '14.4', type: 'desktop', weight: 10 },
  { name: 'macOS Ventura', ver: '13.6', type: 'desktop', weight: 5 },
  { name: 'Ubuntu Server', ver: '22.04 LTS', type: 'server', weight: 8 },
  { name: 'Ubuntu Desktop', ver: '22.04 LTS', type: 'desktop', weight: 4 },
  { name: 'RHEL', ver: '9.3', type: 'server', weight: 6 },
  { name: 'Windows Server', ver: '2022', type: 'server', weight: 7 },
  { name: 'Windows Server', ver: '2019', type: 'server', weight: 3 },
  { name: 'VMware ESXi', ver: '8.0 U2', type: 'hypervisor', weight: 4 },
  { type: 'network', weight: 3 },
  { type: 'firewall', weight: 2 }
];

// The hardware, each model with the processor or the system that belongs to it
const PCS = [
  { maker: 'Dell', model: 'Latitude 5540', cpu: 'Intel Core i7-1365U', cores: 10 },
  { maker: 'Dell', model: 'OptiPlex 7090', cpu: 'Intel Core i7-11700', cores: 8 },
  { maker: 'HP', model: 'EliteBook 840 G10', cpu: 'Intel Core i5-1335U', cores: 10 },
  { maker: 'HP', model: 'EliteDesk 800 G9', cpu: 'Intel Core i7-13700', cores: 16 },
  { maker: 'Lenovo', model: 'ThinkPad X1 Carbon G11', cpu: 'Intel Core i7-1365U', cores: 10 },
  { maker: 'Lenovo', model: 'ThinkPad T14 G4', cpu: 'AMD Ryzen 7 PRO 7840U', cores: 8 },
  { maker: 'Microsoft', model: 'Surface Laptop 5', cpu: 'Intel Core i7-1265U', cores: 10 }
];
const MACS = [
  { maker: 'Apple', model: 'MacBook Pro 14" M3', cpu: 'Apple M3', cores: 8 },
  { maker: 'Apple', model: 'MacBook Air 15" M2', cpu: 'Apple M2', cores: 8 },
  { maker: 'Apple', model: 'iMac 24" M3', cpu: 'Apple M3', cores: 8 }
];
const SERVERS = [
  { maker: 'Dell', model: 'PowerEdge R750', cpu: 'Intel Xeon Gold 6338', cores: 32 },
  { maker: 'Dell', model: 'PowerEdge R640', cpu: 'Intel Xeon Gold 6230', cores: 20 },
  { maker: 'HPE', model: 'ProLiant DL380 Gen11', cpu: 'Intel Xeon Gold 6430', cores: 32 },
  { maker: 'Lenovo', model: 'ThinkSystem SR650', cpu: 'Intel Xeon Silver 4210', cores: 10 }
];
const SWITCHES = [
  { maker: 'Cisco', model: 'Catalyst 9300', os: 'Cisco IOS XE', ver: '17.9' },
  { maker: 'Juniper', model: 'EX4300', os: 'Junos OS', ver: '21.4' }
];
const FIREWALLS = [
  { maker: 'Fortinet', model: 'FortiGate 200F', os: 'FortiOS', ver: '7.4' },
  { maker: 'Palo Alto Networks', model: 'PA-440', os: 'PAN-OS', ver: '11.0' }
];

const DEPARTMENTS = ['Engineering', 'Finance', 'HR', 'Marketing', 'Sales', 'IT', 'Operations', 'Executive', 'Support', 'Legal'];
const OFFICES = ['HQ, floor 1', 'HQ, floor 2', 'HQ, floor 3', 'Kuwait City branch', 'Hawally branch'];
const DATA_CENTERS = ['Data center A', 'Data center B'];

const FIRST_NAMES = ['Ahmad', 'Sara', 'Mohammed', 'Fatima', 'Fahad', 'Layla', 'Omar', 'Noura', 'Hassan', 'Mariam', 'Youssef', 'Zainab', 'Khalid', 'Aisha', 'Ibrahim', 'Hala', 'Tariq', 'Rana', 'Waleed', 'Dana'];
const LAST_NAMES = ['AlSalem', 'AlKhaled', 'AlOtaibi', 'AlFarhan', 'AlRashid', 'AlMutairi', 'AlDosari', 'AlShammari', 'AlHarbi', 'AlQahtani', 'AlJasem'];

const SOFTWARE_CATALOG_WIN = [
  { name: 'Microsoft 365 Apps', ver: '2402 (Build 17328.20184)', pub: 'Microsoft' },
  { name: 'Google Chrome', ver: '122.0.6261.112', pub: 'Google' },
  { name: 'Mozilla Firefox', ver: '123.0.1', pub: 'Mozilla' },
  { name: 'Microsoft Edge', ver: '122.0.2365.80', pub: 'Microsoft' },
  { name: '7-Zip', ver: '23.01', pub: 'Igor Pavlov' },
  { name: 'Notepad++', ver: '8.6.4', pub: 'Notepad++ Team' },
  { name: 'VLC media player', ver: '3.0.20', pub: 'VideoLAN' },
  { name: 'Adobe Acrobat Reader DC', ver: '24.001.20629', pub: 'Adobe' },
  { name: 'Zoom', ver: '5.17.10.27295', pub: 'Zoom' },
  { name: 'Microsoft Teams', ver: '1.7.00.5368', pub: 'Microsoft' },
  { name: 'Slack', ver: '4.36.140', pub: 'Slack Technologies' },
  { name: 'Visual Studio Code', ver: '1.87.2', pub: 'Microsoft' },
  { name: 'Git', ver: '2.44.0', pub: 'Git Project' },
  { name: 'Python', ver: '3.12.2', pub: 'Python Software Foundation' },
  { name: 'Node.js', ver: '20.11.1', pub: 'OpenJS Foundation' },
  { name: 'WinRAR', ver: '6.24', pub: 'RARLAB' },
  { name: 'Dropbox', ver: '193.4.5847', pub: 'Dropbox' },
  { name: 'OneDrive', ver: '23.238.1124.0003', pub: 'Microsoft' },
  { name: 'TeamViewer', ver: '15.51.5', pub: 'TeamViewer' },
  { name: 'McAfee Total Protection', ver: '16.0 R53', pub: 'McAfee' }
];

// What a Windows server carries of that list, and what it adds
const SOFTWARE_CATALOG_WIN_SERVER = [
  ...SOFTWARE_CATALOG_WIN.filter(s => ['Microsoft Edge', '7-Zip', 'Notepad++', 'Git', 'Python', 'Node.js'].includes(s.name)),
  { name: 'Internet Information Services', ver: '10.0', pub: 'Microsoft' },
  { name: 'Microsoft SQL Server 2022', ver: '16.0.1000.6', pub: 'Microsoft' }
];

const SOFTWARE_CATALOG_MAC = [
  { name: 'Safari', ver: '17.4', pub: 'Apple' },
  { name: 'Google Chrome', ver: '122.0.6261.112', pub: 'Google' },
  { name: 'Microsoft 365 Apps', ver: '16.83', pub: 'Microsoft' },
  { name: 'Xcode', ver: '15.3', pub: 'Apple' },
  { name: 'Homebrew', ver: '4.2.14', pub: 'Homebrew' },
  { name: 'iTerm2', ver: '3.5.0', pub: 'George Nachman' },
  { name: 'Visual Studio Code', ver: '1.87.2', pub: 'Microsoft' },
  { name: 'Slack', ver: '4.36.140', pub: 'Slack Technologies' },
  { name: 'Zoom', ver: '5.17.10', pub: 'Zoom' },
  { name: 'Firefox', ver: '123.0.1', pub: 'Mozilla' },
  { name: 'Spotify', ver: '1.2.33', pub: 'Spotify' },
  { name: 'Docker Desktop', ver: '4.28.0', pub: 'Docker' },
  { name: 'Postman', ver: '10.24.0', pub: 'Postman' },
  { name: 'Notion', ver: '3.8.0', pub: 'Notion' }
];

const SOFTWARE_CATALOG_LINUX = [
  { name: 'openssh-server', ver: '8.9p1', pub: 'OpenSSH' },
  { name: 'nginx', ver: '1.24.0', pub: 'nginx' },
  { name: 'apache2', ver: '2.4.58', pub: 'Apache Software Foundation' },
  { name: 'postgresql', ver: '15.6', pub: 'PostgreSQL' },
  { name: 'mysql-server', ver: '8.0.36', pub: 'Oracle' },
  { name: 'docker-ce', ver: '25.0.3', pub: 'Docker' },
  { name: 'python3', ver: '3.11.6', pub: 'Python Software Foundation' },
  { name: 'git', ver: '2.43.0', pub: 'Git Project' },
  { name: 'curl', ver: '8.5.0', pub: 'curl' },
  { name: 'openssl', ver: '3.2.1', pub: 'OpenSSL' },
  { name: 'systemd', ver: '255.4', pub: 'systemd' },
  { name: 'nodejs', ver: '20.11.1', pub: 'OpenJS Foundation' }
];

// Weighted random pick
function weightedPick(list) {
  const total = list.reduce((s, x) => s + (x.weight || 1), 0);
  let r = Math.random() * total;
  for (const item of list) {
    r -= (item.weight || 1);
    if (r <= 0) return item;
  }
  return list[list.length - 1];
}

function randPick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

function genMAC() {
  const hex = '0123456789ABCDEF';
  return Array.from({length: 6}, () => hex[randInt(0,15)] + hex[randInt(0,15)]).join(':');
}

function genSerial(prefix) {
  return prefix + Array.from({length: 7}, () => '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ'[randInt(0,33)]).join('');
}

function genDeviceName(type, dept) {
  if (type === 'server') return ['srv', dept.toLowerCase().slice(0, 3), randInt(1, 99).toString().padStart(2, '0')].join('-');
  if (type === 'hypervisor') return 'esxi-' + randInt(1, 20).toString().padStart(2, '0');
  if (type === 'network') return 'sw-core-' + randInt(1, 20).toString().padStart(2, '0');
  if (type === 'firewall') return 'fw-edge-' + randInt(1, 20).toString().padStart(2, '0');
  return ['ws', dept.toLowerCase().slice(0, 3), randInt(100, 999)].join('-');
}

function genIP(subnet) {
  return subnet.split('.').slice(0, 3).join('.') + '.' + randInt(10, 250);
}

// Draws until it gets one that no other device has
function unused(taken, draw) {
  let x;
  do x = draw(); while (taken.has(x));
  taken.add(x);
  return x;
}

async function seedDemoInventory(orgId) {
  const MINUTE = 60000, HOUR = 60 * MINUTE, DAY_LONG = 24 * HOUR;
  const now = Date.now();
  const time = ms => new Date(ms).toISOString();
  const date = ms => time(ms).slice(0, 10);

  const subnets = [
    { org_id: orgId, cidr: '10.10.1.0/24', vlan: 10, name: 'Corporate LAN', description: 'Workstations of the head office and the branches' },
    { org_id: orgId, cidr: '10.10.2.0/24', vlan: 20, name: 'Servers', description: 'Servers and hypervisors of both data centers' },
    { org_id: orgId, cidr: '10.10.3.0/24', vlan: 30, name: 'DMZ', description: 'Services that face the internet' },
    { org_id: orgId, cidr: '10.10.4.0/24', vlan: 40, name: 'Management', description: 'Switches and firewalls' },
    { org_id: orgId, cidr: '10.10.5.0/24', vlan: 50, name: 'Guest Wi-Fi', description: 'Visitors only' }
  ];
  for (const s of subnets) await DB.addSubnet(s);

  const creds = [
    { org_id: orgId, name: 'Windows inventory', type: 'wmi', username: 'corp\\svc-inventory', encrypted: '', description: 'Reads workstations and servers, no administrator rights' },
    { org_id: orgId, name: 'Linux inventory', type: 'ssh', username: 'svc-inventory', encrypted: '', description: 'Signs in with a key and only reads' },
    { org_id: orgId, name: 'Switches and firewalls', type: 'snmp', username: 'inventory-ro', encrypted: '', description: 'SNMP v3, read only' },
    { org_id: orgId, name: 'vCenter', type: 'api', username: 'inventory-ro@vsphere.local', encrypted: '', description: 'Lists the hypervisors' }
  ];
  for (const c of creds) await DB.addCredential(c);

  const TOTAL = 87;
  const devices = [];
  const software = [];
  const accounts = [];
  const names = new Set(), addresses = new Set();
  for (let i = 0; i < TOTAL; i++) {
    const os = weightedPick(OS_LIST);
    const type = os.type;
    const isServer = type === 'server' || type === 'hypervisor';
    const isPC = type === 'desktop';
    const isMac = (os.name || '').includes('macOS');
    const hw = randPick(isServer ? SERVERS : type === 'network' ? SWITCHES : type === 'firewall' ? FIREWALLS : isMac ? MACS : PCS);
    const dept = isPC || type === 'server' ? randPick(DEPARTMENTS) : 'IT';
    const subnet = isServer ? '10.10.2.0' : isPC ? '10.10.1.0' : '10.10.4.0';
    const first = randPick(FIRST_NAMES), last = randPick(LAST_NAMES);
    const owner = first + ' ' + last, login = (first + '.' + last).toLowerCase();

    // Seen within the hour when it is online, within the week when it is not seen lately, and before that when it is offline
    const status = randPick(['up', 'up', 'up', 'up', 'up', 'up', 'warn', 'down']);
    const lastSeen = now - (status === 'up' ? randInt(1, 30) * MINUTE : status === 'warn' ? randInt(26, 144) * HOUR : randInt(7, 45) * DAY_LONG);
    const daysOwned = randInt(90, 1200);
    const bought = now - daysOwned * DAY_LONG;
    const recorded = bought + randInt(1, 20) * DAY_LONG;
    const name = unused(names, () => genDeviceName(type, dept));

    const device = {
      id: 'dev_' + now.toString(36) + '_' + i.toString(36).padStart(3, '0'),
      org_id: orgId,
      name,
      hostname: name + '.corp.local',
      type,
      os: hw.os || os.name,
      os_version: hw.ver || os.ver,
      manufacturer: hw.maker,
      model: hw.model,
      serial: genSerial(hw.maker.slice(0, 2).toUpperCase()),
      asset_tag: 'AST-' + (10000 + i),
      ip: unused(addresses, () => genIP(subnet)),
      mac: genMAC(),
      subnet: subnet + '/24',
      status,
      last_seen: time(lastSeen),
      cpu: hw.cpu || null,
      cores: hw.cores || null,
      ram_gb: isServer ? randPick([128, 256, 512]) : isMac ? randPick([8, 16, 24]) : isPC ? randPick([8, 16, 32]) : null,
      disk_gb: isServer ? randPick([1000, 2000, 4000, 8000]) : isPC ? randPick([256, 512, 1000]) : null,
      department: dept,
      location: isServer ? randPick(DATA_CENTERS) : randPick(OFFICES),
      assigned_to: isPC ? owner : null,
      assigned_email: isPC ? login + '@corp.local' : null,
      purchase_date: date(bought),
      warranty_expiry: date(bought + randPick([1, 3, 3, 3, 5]) * 365 * DAY_LONG),
      cost: isPC ? randInt(600, 2400) : isServer ? randInt(5000, 16000) : randInt(1500, 9000),
      notes: '',
      created_at: time(recorded),
      updated_at: time(lastSeen),
      discovered_by: randPick(['Network scan', 'Agent'])
    };
    devices.push(device);

    const catalog = type === 'network' || type === 'firewall' || type === 'hypervisor' ? [] :
      os.name === 'Windows Server' ? SOFTWARE_CATALOG_WIN_SERVER : os.name.includes('Windows') ? SOFTWARE_CATALOG_WIN : isMac ? SOFTWARE_CATALOG_MAC : SOFTWARE_CATALOG_LINUX;
    const shuffled = [...catalog].sort(() => Math.random() - 0.5);
    shuffled.slice(0, randInt(Math.floor(catalog.length * 0.4), catalog.length)).forEach(sw => software.push({
      org_id: orgId, device_id: device.id, name: sw.name, version: sw.ver, publisher: sw.pub,
      install_date: date(recorded + Math.random() * (lastSeen - recorded))
    }));

    if (isPC || type === 'server') accounts.push({
      org_id: orgId, device_id: device.id, username: os.name.includes('Windows') ? 'Administrator' : 'root', full_name: 'Built-in administrator',
      last_login: time(lastSeen - randInt(5, 60) * DAY_LONG), is_admin: true, source: 'local'
    });
    if (isPC) accounts.push({
      org_id: orgId, device_id: device.id, username: login, full_name: owner,
      last_login: time(lastSeen - randInt(5, 1200) * MINUTE), is_admin: Math.random() < 0.08, source: 'domain'
    });
  }

  // What an inventory is kept to find: a few workstations without an owner, without a serial number or short of space
  const pcs = devices.filter(d => d.type === 'desktop').sort(() => Math.random() - 0.5);
  pcs.slice(0, 3).forEach(d => { d.assigned_to = d.assigned_email = null; });
  pcs.slice(3, 5).forEach(d => { d.serial = ''; });
  pcs.slice(5, 9).forEach(d => { d.disk_gb = 128; });

  // Three scans, each with the devices that had been seen by then and the few it was the first to record
  const log = [{ action: 'org_created', detail: 'The demo inventory, ' + TOTAL + ' devices', at: Math.min(...devices.map(d => Date.parse(d.created_at))) - HOUR }];
  const addScan = (name, subnet, started, took, fresh) => {
    const found = devices.filter(d => (!subnet || d.subnet === subnet) && Date.parse(d.last_seen) >= started);
    const added = found.filter(d => d.type === 'desktop' || d.type === 'server').slice(0, fresh);
    added.forEach((d, i) => {
      d.created_at = time(started + (i + 1) * MINUTE);
      d.discovered_by = 'Network scan';
      log.push({ action: 'device_added', detail: d.name + ', found by the scan', at: started + (i + 1) * MINUTE });
    });
    log.push({ action: 'scan_completed', detail: `${name}: ${found.length} devices, ${added.length} new`, at: started + took });
    return { org_id: orgId, name, subnet: subnet || 'All networks', started_at: time(started), completed_at: time(started + took), status: 'completed', devices_found: found.length, devices_new: added.length, devices_updated: found.length - added.length };
  };
  const scans = [
    addScan('Data center scan', '10.10.2.0/24', now - 3 * DAY_LONG, 12 * MINUTE, 1),
    addScan('Weekly scan of the office LAN', '10.10.1.0/24', now - DAY_LONG, 8 * MINUTE, 3),
    addScan('Nightly agent check-in', '', now - 12 * HOUR, 3 * MINUTE, 0)
  ];

  await DB.addMany('devices', 'dev_', devices);
  await DB.addMany('software', 'sw_', software);
  await DB.addMany('user_accts', 'ua_', accounts);
  for (const s of scans) await DB.addScan(s);
  await DB.addMany('audit_log', 'log_', log.map(e => ({ org_id: orgId, timestamp: time(e.at), action: e.action, detail: e.detail, user: 'demo' })));

  return devices;
}

window.seedDemoInventory = seedDemoInventory;
