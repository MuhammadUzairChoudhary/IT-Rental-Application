/**
 * Everything that can be listed: category, then equipment type, and for each type
 * the brands, models and spec fields it has. Adding, editing and browsing all
 * read this one list, so a new kind of equipment is added here and nowhere else.
 *
 * Dropdowns also let a person type a value that is not listed, so no item is
 * ever impossible to describe.
 */
import type { IconName } from '../features/market/Icon';
import type { GearItem } from '../types/gear';

export interface SpecField {
  key: string;
  label: string;
  required: boolean;
  options: readonly string[];
  /** Options that replace the usual ones once this brand is chosen. */
  byBrand?: Record<string, readonly string[]>;
}

export interface EquipmentType {
  /** Kept in the database as the item's category. */
  id: string;
  label: string;
  /** One of them, to name an item that has no model: "UGREEN HDMI cable". */
  one: string;
  icon: IconName;
  fields: SpecField[];
  brands: Record<string, readonly string[]>;
  /** Cables and the like: a model is often not printed anywhere. */
  modelOptional?: boolean;
}

export interface CatalogCategory {
  id: string;
  label: string;
  icon: IconName;
  types: EquipmentType[];
}

/** "a|b|c" keeps the long lists readable. */
const list = (text: string) => text.split('|');

/** A field the shop must fill in. */
const f = (key: string, label: string, options: string, byBrand?: Record<string, string>): SpecField => ({
  key,
  label,
  required: true,
  options: list(options),
  byBrand: byBrand && Object.fromEntries(Object.entries(byBrand).map(([b, v]) => [b, list(v)])),
});
/** A field that may be left empty. */
const o = (key: string, label: string, options: string, byBrand?: Record<string, string>): SpecField => ({
  ...f(key, label, options, byBrand),
  required: false,
});

/** Brand names, each with its models where the common ones are worth listing. */
function brands(names: string, models: Record<string, string> = {}): Record<string, readonly string[]> {
  return Object.fromEntries(list(names).map((name) => [name, models[name] ? list(models[name]) : []]));
}

function type(
  id: string,
  label: string,
  one: string,
  icon: IconName,
  fields: SpecField[],
  makers: Record<string, readonly string[]>,
  modelOptional?: boolean,
): EquipmentType {
  return { id, label, one, icon, fields, brands: makers, modelOptional };
}

// Lists that several types share.
const CPU =
  'Intel Core i3|Intel Core i5|Intel Core i7|Intel Core i9|Intel Core Ultra 5|Intel Core Ultra 7|Intel Core Ultra 9|AMD Ryzen 3|AMD Ryzen 5|AMD Ryzen 7|AMD Ryzen 9|Intel Celeron / Pentium|Intel Xeon|AMD Threadripper|Qualcomm Snapdragon X';
const APPLE_CPU = 'Apple M1|Apple M1 Pro|Apple M1 Max|Apple M2|Apple M2 Pro|Apple M2 Max|Apple M3|Apple M3 Pro|Apple M3 Max|Apple M4|Apple M4 Pro|Apple M4 Max|Intel Core i5|Intel Core i7|Intel Core i9';
const RAM = '4 GB|8 GB|12 GB|16 GB|18 GB|24 GB|32 GB|36 GB|48 GB|64 GB|96 GB|128 GB|256 GB';
const DRIVE = '128 GB SSD|256 GB SSD|512 GB SSD|1 TB SSD|2 TB SSD|4 TB SSD|8 TB SSD|500 GB HDD|1 TB HDD|2 TB HDD|4 TB HDD';
const CAPACITY = '16 GB|32 GB|64 GB|128 GB|256 GB|512 GB|1 TB|2 TB|4 TB|5 TB|8 TB|10 TB|12 TB|16 TB|18 TB|20 TB|22 TB|24 TB';
const GPU =
  'Integrated|NVIDIA GTX 1650|NVIDIA GTX 1660|NVIDIA RTX 2060|NVIDIA RTX 3050|NVIDIA RTX 3060|NVIDIA RTX 3070|NVIDIA RTX 3080|NVIDIA RTX 3090|NVIDIA RTX 4050|NVIDIA RTX 4060|NVIDIA RTX 4070|NVIDIA RTX 4080|NVIDIA RTX 4090|NVIDIA RTX 5060|NVIDIA RTX 5070|NVIDIA RTX 5080|NVIDIA RTX 5090|NVIDIA Quadro / RTX Ada|AMD Radeon RX|AMD Radeon Pro|Intel Arc|Apple integrated';
const PC_OS = 'Windows 11 Home|Windows 11 Pro|Windows 10 Home|Windows 10 Pro|Ubuntu Linux|Other Linux|ChromeOS|No OS';
const WIFI = 'Wi-Fi 4 (N)|Wi-Fi 5 (AC)|Wi-Fi 6 (AX)|Wi-Fi 6E|Wi-Fi 7 (BE)';
const RESOLUTION = '720p HD|1080p FHD|1200p WUXGA|1440p QHD|3440x1440 UWQHD|4K UHD|5K|6K|8K';
const LENGTH = '0.5 m|1 m|1.5 m|2 m|3 m|5 m|10 m|15 m|20 m|30 m|50 m|100 m|305 m box';
const PORTS = '4|5|8|10|12|16|24|28|48|52';
const UNITS = '1U|2U|3U|4U|6U|9U|12U|15U|18U|22U|27U|32U|37U|42U|45U|47U';
const PRINT_LINK = 'USB only|USB + Wi-Fi|USB + Ethernet|USB + Ethernet + Wi-Fi|Bluetooth|Serial / Parallel';

const PC_MAKERS = 'Dell|HP|Lenovo|Apple|Asus|Acer|MSI|Microsoft|Samsung|LG|Huawei|Razer|Gigabyte|Toshiba / Dynabook|Fujitsu|Panasonic|Framework|Alienware|Custom built';
const NET_MAKERS = 'Cisco|TP-Link|D-Link|Netgear|Ubiquiti|MikroTik|Huawei|Aruba (HPE)|Juniper|Zyxel|Tenda|Asus|Linksys|Ruijie|Grandstream|Cambium|Ruckus|Fortinet|Allied Telesis';
const DRIVE_MAKERS = 'Samsung|Western Digital|Seagate|SanDisk|Kingston|Crucial|Toshiba|Transcend|ADATA|Lexar|SK hynix|Kioxia';
const CABLE_MAKERS = 'Generic|UGREEN|Belkin|Anker|Baseus|Vention|Cable Matters|Amazon Basics|D-Link|Schneider|3M|CommScope|Panduit';

export const CATALOG: CatalogCategory[] = [
  {
    id: 'computers',
    label: 'Computers',
    icon: 'laptopcomputer',
    types: [
      type('laptops', 'Laptops', 'Laptop', 'laptopcomputer', [
        o('use', 'Laptop type', 'Business|Everyday / Student|Gaming|Creator|Ultrabook|Mobile workstation|2-in-1|Chromebook|Rugged'),
        f('cpu', 'Processor', CPU, { Apple: APPLE_CPU }),
        o('cpuGen', 'Processor generation', '4th–7th gen|8th gen|9th gen|10th gen|11th gen|12th gen|13th gen|14th gen|Core Ultra Series 1|Core Ultra Series 2|Ryzen 3000|Ryzen 4000|Ryzen 5000|Ryzen 6000|Ryzen 7000|Ryzen 8000|Ryzen AI 300'),
        f('ram', 'RAM', RAM),
        f('storage', 'Storage', DRIVE),
        f('screenSize', 'Screen size', '11.6"|12.5"|13.3"|13.6"|14"|14.2"|15.3"|15.6"|16"|16.2"|17.3"|18"'),
        o('gpu', 'Graphics', GPU),
        o('os', 'Operating system', PC_OS, { Apple: 'macOS Tahoe|macOS Sequoia|macOS Sonoma|macOS Ventura|macOS Monterey' }),
        o('batteryBackup', 'Battery backup', 'Under 2 hours|2–4 hours|4–6 hours|6–10 hours|10+ hours|Needs charger'),
      ], brands(PC_MAKERS, {
        Dell: 'Latitude 3420|Latitude 5420|Latitude 5430|Latitude 5440|Latitude 7420|Latitude 7440|Inspiron 14|Inspiron 15|Vostro 3510|XPS 13|XPS 15|XPS 17|Precision 3560|Precision 5560|Precision 7670|G15',
        HP: 'ProBook 440|ProBook 450|EliteBook 830|EliteBook 840|EliteBook 850|ZBook Firefly|ZBook Fury|ZBook Studio|Pavilion 15|Envy x360|Spectre x360|Omen 16|Victus 16|HP 250',
        Lenovo: 'ThinkPad T14|ThinkPad T480|ThinkPad L14|ThinkPad E14|ThinkPad X1 Carbon|ThinkPad P15|ThinkPad P1|IdeaPad 3|IdeaPad Slim 5|Yoga 7i|Yoga Slim 7|Legion 5|Legion 5 Pro|Legion 7|LOQ 15',
        Apple: 'MacBook Air 13|MacBook Air 15|MacBook Pro 13|MacBook Pro 14|MacBook Pro 16',
        Asus: 'ZenBook 14|VivoBook 15|ExpertBook B1|TUF Gaming F15|TUF Gaming A15|ROG Zephyrus G14|ROG Strix G16|ProArt Studiobook',
        Acer: 'Aspire 5|Swift 3|Swift Go|TravelMate P2|Nitro 5|Predator Helios',
        MSI: 'Modern 14|Prestige 14|Katana 15|Stealth 16|Raider GE78|CreatorPro',
        Microsoft: 'Surface Laptop 4|Surface Laptop 5|Surface Laptop Studio',
      })),
      type('desktops', 'Desktop PCs', 'Desktop PC', 'display', [
        f('use', 'Desktop type', 'Office|Gaming|Creator|Home'),
        f('formFactor', 'Case size', 'Tower|Mid tower|Small form factor|Micro / Tiny'),
        f('cpu', 'Processor', CPU),
        f('ram', 'RAM', RAM),
        f('storage', 'Storage', DRIVE),
        o('gpu', 'Graphics', GPU),
        o('os', 'Operating system', PC_OS),
        o('monitorIncluded', 'Monitor included', 'No|Yes, 19"–22"|Yes, 24"|Yes, 27" or larger'),
      ], brands(PC_MAKERS, {
        Dell: 'OptiPlex 3080|OptiPlex 5090|OptiPlex 7090|OptiPlex 7010|Vostro Desktop|Inspiron Desktop|XPS Desktop',
        HP: 'ProDesk 400|ProDesk 600|EliteDesk 800|Pavilion Desktop|Omen 45L',
        Lenovo: 'ThinkCentre M70|ThinkCentre M90|IdeaCentre 5|Legion Tower 5',
        Asus: 'ExpertCenter D5|ROG Strix G16CH',
        Acer: 'Veriton|Aspire TC',
      })),
      type('all_in_ones', 'All-in-one PCs', 'All-in-one PC', 'display', [
        f('cpu', 'Processor', CPU, { Apple: APPLE_CPU }),
        f('ram', 'RAM', RAM),
        f('storage', 'Storage', DRIVE),
        f('screenSize', 'Screen size', '21.5"|23.8"|24"|27"|32"|34"'),
        o('touch', 'Touchscreen', 'Yes|No'),
        o('os', 'Operating system', PC_OS, { Apple: 'macOS Tahoe|macOS Sequoia|macOS Sonoma|macOS Ventura' }),
      ], brands(PC_MAKERS, { Apple: 'iMac 21.5|iMac 24|iMac 27', HP: 'ProOne 440|EliteOne 800|Envy 34 AiO', Dell: 'OptiPlex AIO|Inspiron AIO', Lenovo: 'ThinkCentre Neo AIO|IdeaCentre AIO 3' })),
      type('workstations', 'Workstations', 'Workstation', 'display', [
        f('cpu', 'Processor', 'Intel Core i7|Intel Core i9|Intel Xeon W|Intel Xeon Scalable|AMD Ryzen 9|AMD Threadripper|AMD Threadripper Pro|Apple M2 Ultra|Apple M3 Ultra'),
        f('ram', 'RAM', RAM + '|512 GB|1 TB'),
        f('storage', 'Storage', DRIVE),
        f('gpu', 'Graphics', GPU),
        o('os', 'Operating system', PC_OS + '|macOS'),
      ], brands('Dell|HP|Lenovo|Apple|Asus|Boxx|Custom built', { Dell: 'Precision 3660|Precision 5820|Precision 7920', HP: 'Z2 Tower|Z4 G4|Z6|Z8', Lenovo: 'ThinkStation P350|ThinkStation P620', Apple: 'Mac Studio|Mac Pro' })),
      type('mini_pcs', 'Mini PCs', 'Mini PC', 'externaldrive', [
        f('cpu', 'Processor', CPU, { Apple: APPLE_CPU }),
        f('ram', 'RAM', RAM),
        f('storage', 'Storage', DRIVE),
        o('os', 'Operating system', PC_OS, { Apple: 'macOS Tahoe|macOS Sequoia|macOS Sonoma' }),
      ], brands('Apple|Intel NUC|Asus|HP|Dell|Lenovo|Beelink|Minisforum|GMKtec|Geekom|Zotac', { Apple: 'Mac mini', 'Intel NUC': 'NUC 11|NUC 12|NUC 13' })),
      type('tablets', 'Tablets', 'Tablet', 'ipad', [
        f('os', 'Platform', 'iPadOS|Android|Windows|Fire OS', { Apple: 'iPadOS', Samsung: 'Android', Microsoft: 'Windows' }),
        f('ram', 'RAM', '2 GB|3 GB|4 GB|6 GB|8 GB|12 GB|16 GB'),
        f('storage', 'Storage', '32 GB|64 GB|128 GB|256 GB|512 GB|1 TB|2 TB'),
        f('screenSize', 'Screen size', '7"|8"|8.3"|10.2"|10.9"|11"|12.4"|12.9"|13"|14.6"'),
        f('connectivity', 'Connectivity', 'Wi-Fi only|Wi-Fi + 4G|Wi-Fi + 5G'),
        o('pen', 'Pen included', 'Yes|No'),
      ], brands('Apple|Samsung|Microsoft|Lenovo|Huawei|Xiaomi|Amazon|Honor|Oppo|OnePlus', { Apple: 'iPad 9th Gen|iPad 10th Gen|iPad mini|iPad Air|iPad Pro', Samsung: 'Galaxy Tab A9|Galaxy Tab S9|Galaxy Tab S9 FE|Galaxy Tab S10', Microsoft: 'Surface Go 3|Surface Pro 8|Surface Pro 9|Surface Pro 11', Lenovo: 'Tab M10|Tab P12' })),
      type('smartphones', 'Smartphones', 'Smartphone', 'phone', [
        f('os', 'Platform', 'iOS|Android', { Apple: 'iOS' }),
        f('storage', 'Storage', '32 GB|64 GB|128 GB|256 GB|512 GB|1 TB'),
        o('ram', 'RAM', '3 GB|4 GB|6 GB|8 GB|12 GB|16 GB'),
        o('network', 'Network', '4G|5G'),
        o('pta', 'PTA status', 'PTA approved|Non-PTA'),
      ], brands('Apple|Samsung|Google|Xiaomi|OnePlus|Oppo|Vivo|Realme|Infinix|Tecno|Huawei|Honor|Nokia|Motorola', { Apple: 'iPhone 11|iPhone 12|iPhone 13|iPhone 14|iPhone 15|iPhone 16|iPhone 17', Samsung: 'Galaxy A15|Galaxy A55|Galaxy S23|Galaxy S24|Galaxy S25', Google: 'Pixel 7|Pixel 8|Pixel 9' })),
      type('thin_clients', 'Thin clients', 'Thin client', 'externaldrive', [
        f('os', 'Operating system', 'ThinOS|HP ThinPro|Windows IoT|Linux|IGEL OS|No OS'),
        f('ram', 'RAM', '2 GB|4 GB|8 GB|16 GB'),
        o('storage', 'Storage', '8 GB|16 GB|32 GB|64 GB|128 GB'),
      ], brands('Dell Wyse|HP|Lenovo|IGEL|NComputing|Centerm')),
      type('single_board', 'Single-board computers', 'Single-board computer', 'externaldrive', [
        f('ram', 'RAM', '512 MB|1 GB|2 GB|4 GB|8 GB|16 GB'),
        o('kit', 'Comes as', 'Board only|Board + power supply|Full starter kit'),
      ], brands('Raspberry Pi|Arduino|NVIDIA|Orange Pi|Banana Pi|BeagleBoard|Radxa|Espressif', { 'Raspberry Pi': 'Pi 3B+|Pi 4|Pi 5|Pi Zero 2 W|Pi Pico', Arduino: 'Uno|Mega|Nano', NVIDIA: 'Jetson Nano|Jetson Orin Nano' })),
    ],
  },
  {
    id: 'servers',
    label: 'Servers',
    icon: 'externaldrive',
    types: [
      ...(
        [
          ['rack_servers', 'Rack servers', 'Rack server'],
          ['tower_servers', 'Tower servers', 'Tower server'],
          ['blade_servers', 'Blade servers', 'Blade server'],
        ] as const
      ).map(([id, label, one]) =>
        type(id, label, one, 'externaldrive', [
          ...(id === 'rack_servers' ? [f('rackUnits', 'Height', '1U|2U|4U|8U')] : []),
          f('cpu', 'Processor', 'Intel Xeon E|Intel Xeon Silver|Intel Xeon Gold|Intel Xeon Platinum|Intel Xeon E5|AMD EPYC|ARM'),
          f('sockets', 'Processors fitted', '1|2|4'),
          f('ram', 'RAM', '8 GB|16 GB|32 GB|64 GB|128 GB|256 GB|512 GB|1 TB|2 TB'),
          f('storage', 'Storage', 'No drives|500 GB|1 TB|2 TB|4 TB|8 TB|16 TB|32 TB+'),
          o('driveBays', 'Drive bays', '2|4|8|10|12|16|24'),
          o('raid', 'RAID controller', 'None|Software RAID|Hardware RAID'),
          o('os', 'Operating system', 'No OS|Windows Server 2019|Windows Server 2022|Windows Server 2025|Ubuntu Server|Red Hat Enterprise Linux|VMware ESXi|Proxmox'),
          o('psu', 'Power supplies', 'Single|Redundant (2)'),
        ], brands('Dell|HPE|Lenovo|Supermicro|Cisco|IBM|Fujitsu|Huawei|Inspur|Custom built', { Dell: 'PowerEdge T150|PowerEdge T350|PowerEdge R250|PowerEdge R650|PowerEdge R750|PowerEdge R740|PowerEdge M640', HPE: 'ProLiant ML30|ProLiant ML350|ProLiant DL20|ProLiant DL360|ProLiant DL380|ProLiant BL460c', Lenovo: 'ThinkSystem ST50|ThinkSystem SR250|ThinkSystem SR630|ThinkSystem SR650', Cisco: 'UCS C220|UCS C240|UCS B200' })),
      ),
      type('racks', 'Server racks & cabinets', 'Server rack', 'externaldrive', [
        f('rackUnits', 'Height', UNITS),
        f('mount', 'Style', 'Floor standing cabinet|Wall mounted cabinet|Open frame'),
        o('depth', 'Depth', '450 mm|600 mm|800 mm|1000 mm|1200 mm'),
      ], brands('APC|Vertiv|Rittal|Toten|Tripp Lite|StarTech|Legrand|Generic'), true),
      type('pdus', 'Rack power strips (PDU)', 'PDU', 'bolt', [
        f('pduType', 'Type', 'Basic|Metered|Monitored|Switched'),
        f('outlets', 'Outlets', '6|8|12|16|24|36+'),
        o('amps', 'Rating', '10 A|16 A|32 A|63 A'),
      ], brands('APC|Vertiv|Eaton|Tripp Lite|Legrand|Schneider|Generic'), true),
      type('kvm', 'KVM switches & consoles', 'KVM switch', 'keyboard', [
        f('ports', 'Computers it controls', '2|4|8|16|32'),
        f('video', 'Video', 'VGA|HDMI|DisplayPort|DVI'),
        o('remote', 'Access over network', 'Yes|No'),
      ], brands('ATEN|Belkin|Raritan|APC|Dell|HPE|StarTech|UGREEN')),
      type('cooling_units', 'Server room cooling', 'Cooling unit', 'bolt', [
        f('coolingType', 'Type', 'Portable spot cooler|Rack fan tray|In-row cooler|Precision AC'),
        o('capacity', 'Capacity', 'Under 1 ton|1–2 ton|2–5 ton|5+ ton'),
      ], brands('Vertiv|APC|Stulz|Rittal|Generic'), true),
    ],
  },
  {
    id: 'networking',
    label: 'Networking',
    icon: 'wifi',
    types: [
      type('routers', 'Routers', 'Router', 'wifi', [
        f('routerType', 'Router type', 'Home / Office Wi-Fi|Enterprise wired|Travel router|4G/5G router'),
        f('wifiStandard', 'Wi-Fi', 'No Wi-Fi|' + WIFI),
        o('speedClass', 'Speed class', 'N300|AC1200|AC1900|AX1800|AX3000|AX5400|AX6000+|BE9300+'),
        o('ports', 'Ethernet ports', '1|2|4|5|8|10+'),
      ], brands(NET_MAKERS, { 'TP-Link': 'Archer C6|Archer AX23|Archer AX55|Archer AX73|MR600', Cisco: 'RV340|ISR 1100|ISR 4331', MikroTik: 'hEX|RB4011|CCR2004', Ubiquiti: 'Dream Router|Dream Machine Pro', Asus: 'RT-AX55|RT-AX86U', Huawei: 'B535|B628' })),
      type('switches', 'Network switches', 'Network switch', 'externaldrive', [
        f('ports', 'Ports', PORTS),
        f('portSpeed', 'Port speed', '10/100 Mbps|Gigabit|2.5 Gigabit|10 Gigabit|25 Gigabit+'),
        f('managed', 'Management', 'Unmanaged|Smart / Web managed|Fully managed (L2)|Layer 3'),
        f('poe', 'PoE', 'No PoE|PoE|PoE+|PoE++'),
        o('uplinks', 'Uplinks', 'None|2x SFP|4x SFP|2x SFP+|4x SFP+|QSFP+'),
      ], brands(NET_MAKERS, { Cisco: 'CBS110|CBS250|CBS350|Catalyst 2960|Catalyst 9200|Catalyst 9300', 'TP-Link': 'TL-SG108|TL-SG1024|TL-SG3428', Ubiquiti: 'USW Lite 8|USW 24|USW Pro 48', MikroTik: 'CRS326|CRS354' })),
      type('access_points', 'Wireless access points', 'Access point', 'wifi', [
        f('wifiStandard', 'Wi-Fi', WIFI),
        f('placement', 'Placement', 'Indoor ceiling|Indoor wall|Outdoor'),
        o('poe', 'Powered by', 'PoE|Power adapter|Both'),
      ], brands(NET_MAKERS, { Ubiquiti: 'UniFi U6 Lite|UniFi U6 Pro|UniFi U7 Pro', 'TP-Link': 'EAP225|EAP650|EAP670' })),
      type('mesh', 'Mesh Wi-Fi kits', 'Mesh Wi-Fi kit', 'wifi', [
        f('wifiStandard', 'Wi-Fi', WIFI),
        f('nodes', 'Units in the kit', '1|2|3|4+'),
        o('coverage', 'Coverage', 'Up to 1,500 sq ft|Up to 3,000 sq ft|Up to 5,000 sq ft|5,000+ sq ft'),
      ], brands('TP-Link|Tenda|Netgear|Asus|Linksys|Google|Amazon eero|Huawei|Mercusys', { 'TP-Link': 'Deco M4|Deco X20|Deco X50|Deco X60', Google: 'Nest Wifi|Nest Wifi Pro' })),
      type('firewalls', 'Firewalls', 'Firewall', 'shield', [
        f('throughput', 'Firewall speed', 'Under 1 Gbps|1–5 Gbps|5–10 Gbps|10–40 Gbps|40+ Gbps'),
        f('ports', 'Ports', '4|5|8|10|16|20+'),
        o('licence', 'Security licence', 'Active|Expired|Not needed'),
      ], brands('Fortinet|Cisco|Sophos|SonicWall|Palo Alto|WatchGuard|Juniper|Netgate|Zyxel|Check Point', { Fortinet: 'FortiGate 40F|FortiGate 60F|FortiGate 80F|FortiGate 100F', Cisco: 'ASA 5506|Firepower 1010|Meraki MX68', Sophos: 'XGS 87|XGS 107|XGS 2100', SonicWall: 'TZ270|TZ370|NSa 2700' })),
      type('modems', 'Modems & hotspots', 'Modem', 'wifi', [
        f('modemType', 'Type', '4G mobile hotspot|5G mobile hotspot|DSL modem|Fiber ONT|Cable modem|Satellite terminal'),
        o('battery', 'Battery', 'Built in|Needs mains'),
      ], brands('Huawei|ZTE|Netgear|TP-Link|D-Link|Jazz|Zong|Telenor|PTCL|Starlink', { Netgear: 'Nighthawk M6|Nighthawk M1' })),
      type('network_cards', 'Network adapters & cards', 'Network adapter', 'wifi', [
        f('interface', 'Connects by', 'USB-A|USB-C|PCIe|M.2|Thunderbolt'),
        f('speed', 'Speed', 'Wi-Fi 5|Wi-Fi 6|Wi-Fi 7|Gigabit Ethernet|2.5 GbE|10 GbE|25 GbE+'),
      ], brands('TP-Link|Intel|D-Link|UGREEN|Asus|Netgear|Broadcom|Mellanox|StarTech'), true),
      type('transceivers', 'SFP modules & media converters', 'Fiber module', 'cable', [
        f('moduleType', 'Type', 'SFP|SFP+|SFP28|QSFP+|QSFP28|Media converter'),
        f('media', 'Runs on', 'Single-mode fiber|Multi-mode fiber|Copper (RJ45)|Direct attach cable'),
        o('distance', 'Reach', 'Under 100 m|300–550 m|2 km|10 km|20 km|40 km+'),
      ], brands('Cisco|TP-Link|Ubiquiti|MikroTik|FS|D-Link|HPE|Generic'), true),
      type('network_tools', 'Network tools & testers', 'Network tool', 'bolt', [
        f('toolType', 'Tool', 'Cable tester|Cable certifier|Crimping tool|Punch-down tool|Tone generator|Fiber splicer|OTDR|Power meter|Full tool kit'),
      ], brands('Fluke|Noyafa|Klein|Proskit|Exfo|Fujikura|TP-Link|Generic'), true),
    ],
  },
  {
    id: 'storage',
    label: 'Storage',
    icon: 'externaldrive',
    types: [
      type('external_drives', 'External drives', 'External drive', 'externaldrive', [
        f('driveType', 'Drive type', 'SSD|HDD'),
        f('capacity', 'Capacity', CAPACITY),
        f('interface', 'Connects by', 'USB 3.0|USB 3.2|USB-C|Thunderbolt 3/4'),
      ], brands(DRIVE_MAKERS, { Samsung: 'T5|T7|T7 Shield|T9', 'Western Digital': 'My Passport|My Book|Elements', Seagate: 'Expansion|Backup Plus|One Touch', SanDisk: 'Extreme Portable|Extreme Pro' }), true),
      type('internal_drives', 'Internal SSDs & hard drives', 'Drive', 'externaldrive', [
        f('driveType', 'Drive type', 'SATA SSD|NVMe M.2 SSD|SAS SSD|U.2 SSD|SATA HDD|SAS HDD'),
        f('capacity', 'Capacity', CAPACITY),
        o('formFactor', 'Size', '2.5"|3.5"|M.2 2280|M.2 2230|PCIe card'),
      ], brands(DRIVE_MAKERS + '|Intel|HPE|Dell'), true),
      type('flash_drives', 'USB flash drives', 'USB flash drive', 'externaldrive', [
        f('capacity', 'Capacity', '8 GB|16 GB|32 GB|64 GB|128 GB|256 GB|512 GB|1 TB'),
        o('interface', 'Connector', 'USB-A|USB-C|Dual (A + C)'),
      ], brands(DRIVE_MAKERS), true),
      type('memory_cards', 'Memory cards & readers', 'Memory card', 'externaldrive', [
        f('cardType', 'Type', 'SD|microSD|CFexpress|CompactFlash|XQD|Card reader'),
        o('capacity', 'Capacity', '32 GB|64 GB|128 GB|256 GB|512 GB|1 TB|2 TB'),
      ], brands('SanDisk|Samsung|Lexar|Kingston|Sony|ProGrade|Transcend|UGREEN'), true),
      type('nas', 'NAS boxes', 'NAS', 'externaldrive', [
        f('bays', 'Drive bays', '1|2|4|5|6|8|12|16+'),
        f('capacity', 'Storage fitted', 'No drives|' + CAPACITY + '|32 TB|48 TB|64 TB+'),
        o('ram', 'RAM', '512 MB|1 GB|2 GB|4 GB|8 GB|16 GB|32 GB'),
      ], brands('Synology|QNAP|Asustor|Western Digital|TerraMaster|Buffalo|Netgear|UGREEN', { Synology: 'DS223|DS423+|DS923+|RS822+', QNAP: 'TS-233|TS-464|TS-873A' })),
      type('san', 'Storage arrays (SAN)', 'Storage array', 'externaldrive', [
        f('bays', 'Drive bays', '12|24|48|60+'),
        f('capacity', 'Raw capacity', 'Under 10 TB|10–50 TB|50–200 TB|200 TB+'),
        o('interface', 'Host connection', 'iSCSI|Fibre Channel|SAS|NFS / SMB'),
      ], brands('Dell EMC|HPE|NetApp|IBM|Hitachi|Huawei|Pure Storage|Lenovo')),
      type('tape', 'Tape drives & libraries', 'Tape drive', 'externaldrive', [
        f('lto', 'Tape format', 'LTO-5|LTO-6|LTO-7|LTO-8|LTO-9'),
        f('unit', 'Unit', 'Single drive|Autoloader|Tape library|Tapes'),
      ], brands('HPE|IBM|Dell|Quantum|Overland|Fujifilm')),
    ],
  },
  {
    id: 'components',
    label: 'Components',
    icon: 'cpu',
    types: [
      type('processors', 'Processors (CPU)', 'Processor', 'cpu', [
        f('series', 'Series', CPU + '|AMD EPYC'),
        f('socket', 'Socket', 'LGA1151|LGA1200|LGA1700|LGA1851|LGA2011|LGA3647|LGA4189|LGA4677|AM4|AM5|sTRX4 / sWRX8|SP3|SP5'),
        o('cores', 'Cores', '2|4|6|8|10|12|14|16|20|24|32|64|96+'),
      ], brands('Intel|AMD', { Intel: 'Core i3-12100|Core i5-12400|Core i5-14600K|Core i7-12700K|Core i7-14700K|Core i9-14900K|Xeon Silver 4310', AMD: 'Ryzen 5 5600X|Ryzen 5 7600X|Ryzen 7 5800X|Ryzen 7 7800X3D|Ryzen 9 7950X|Threadripper 3960X' })),
      type('motherboards', 'Motherboards', 'Motherboard', 'cpu', [
        f('socket', 'Socket', 'LGA1151|LGA1200|LGA1700|LGA1851|LGA4189|AM4|AM5|sTRX4|SP3|SP5'),
        f('formFactor', 'Size', 'ATX|Micro-ATX|Mini-ITX|E-ATX|Server board'),
        o('memoryType', 'Memory type', 'DDR3|DDR4|DDR5'),
      ], brands('Asus|Gigabyte|MSI|ASRock|Intel|Supermicro|Biostar|Dell|HP'), true),
      type('memory', 'RAM modules', 'RAM module', 'cpu', [
        f('memoryType', 'Memory type', 'DDR3|DDR4|DDR5|ECC DDR3|ECC DDR4|ECC DDR5'),
        f('capacity', 'Capacity', '2 GB|4 GB|8 GB|16 GB|32 GB|64 GB|128 GB|256 GB'),
        f('formFactor', 'For', 'Desktop (DIMM)|Laptop (SO-DIMM)|Server (RDIMM / LRDIMM)'),
        o('speed', 'Speed', '1333 MHz|1600 MHz|2133 MHz|2400 MHz|2666 MHz|3200 MHz|3600 MHz|4800 MHz|5600 MHz|6000 MHz+'),
      ], brands('Kingston|Corsair|Crucial|Samsung|SK hynix|G.Skill|TeamGroup|ADATA|Micron|Transcend'), true),
      type('graphics_cards', 'Graphics cards', 'Graphics card', 'cpu', [
        f('chip', 'Graphics chip', GPU.replace('Integrated|', '') + '|NVIDIA A100 / H100|NVIDIA Tesla'),
        f('vram', 'Video memory', '2 GB|4 GB|6 GB|8 GB|10 GB|12 GB|16 GB|20 GB|24 GB|32 GB|48 GB|80 GB'),
      ], brands('NVIDIA|AMD|Intel|Asus|Gigabyte|MSI|Zotac|EVGA|Palit|PNY|Sapphire|Inno3D'), true),
      type('power_supplies', 'Power supplies (PSU)', 'Power supply', 'bolt', [
        f('wattage', 'Power', '300 W|400 W|450 W|500 W|550 W|650 W|750 W|850 W|1000 W|1200 W|1600 W+'),
        o('rating', 'Efficiency', 'Unrated|80+ White|80+ Bronze|80+ Silver|80+ Gold|80+ Platinum|80+ Titanium'),
        o('psuType', 'Fits', 'ATX|SFX|Server hot-swap'),
      ], brands('Corsair|Cooler Master|Seasonic|EVGA|Thermaltake|Gigabyte|MSI|Antec|DeepCool|Dell|HPE'), true),
      type('cooling', 'CPU coolers & fans', 'Cooler', 'cpu', [
        f('coolerType', 'Type', 'Air cooler|Liquid cooler (AIO)|Case fan|Laptop cooling pad|Thermal paste'),
      ], brands('Cooler Master|Noctua|Corsair|DeepCool|Thermaltake|NZXT|Arctic|be quiet!|Intel|AMD'), true),
      type('cases', 'PC cases', 'PC case', 'externaldrive', [
        f('formFactor', 'Size', 'Full tower|Mid tower|Mini tower|Small form factor|Rackmount'),
      ], brands('Cooler Master|Corsair|NZXT|Lian Li|Thermaltake|DeepCool|Antec|Fractal|Generic'), true),
      type('expansion_cards', 'Expansion cards', 'Expansion card', 'cpu', [
        f('cardType', 'Card', 'RAID controller|HBA|Sound card|Capture card|USB card|Thunderbolt card|Serial card|Riser'),
        o('slot', 'Slot', 'PCIe x1|PCIe x4|PCIe x8|PCIe x16|M.2'),
      ], brands('Broadcom / LSI|Adaptec|Dell|HPE|Asus|Creative|Elgato|AVerMedia|StarTech|Generic'), true),
    ],
  },
  {
    id: 'displays',
    label: 'Displays',
    icon: 'display',
    types: [
      type('monitors', 'Monitors', 'Monitor', 'display', [
        f('screenSize', 'Screen size', '19"|20"|22"|23.8"|24"|25"|27"|28"|32"|34" Ultrawide|38" Ultrawide|43"|49" Ultrawide'),
        f('resolution', 'Resolution', RESOLUTION),
        f('panelType', 'Panel', 'IPS|VA|TN|OLED|QD-OLED|Mini-LED'),
        f('refreshRate', 'Refresh rate', '60 Hz|75 Hz|100 Hz|120 Hz|144 Hz|165 Hz|180 Hz|240 Hz|360 Hz'),
        o('ports', 'Inputs', 'VGA only|HDMI only|HDMI + VGA|HDMI + DP|USB-C + HDMI|Thunderbolt + HDMI'),
        o('stand', 'Stand', 'Fixed|Height adjustable|Pivot / rotate|Monitor arm|No stand'),
      ], brands('Dell|HP|Lenovo|LG|Samsung|BenQ|Asus|Acer|AOC|MSI|ViewSonic|Philips|Apple|Gigabyte|Xiaomi|EaseSMX', { Dell: 'P2222H|P2422H|P2723D|U2422H|U2723QE', LG: '24MP400|27UL500|34WN80C|27GN800', Samsung: 'Odyssey G5|Odyssey G7|ViewFinity S8|S24R350', BenQ: 'GW2480|GW2780|PD2705U', HP: 'P22 G5|P24h G5|Z27', Asus: 'ProArt PA278CV|TUF VG27AQ', Apple: 'Studio Display|Pro Display XDR' })),
      type('projectors', 'Projectors', 'Projector', 'projector', [
        f('brightness', 'Brightness', 'Under 2,000 Lumens|2,000 Lumens|3,000 Lumens|3,500 Lumens|4,000 Lumens|5,000 Lumens|6,000 Lumens|8,000+ Lumens'),
        f('resolution', 'Native resolution', '480p SVGA|720p HD|XGA|WXGA|1080p FHD|WUXGA|4K UHD'),
        o('throwType', 'Throw', 'Standard Throw|Short Throw|Ultra Short Throw'),
        o('connectivity', 'Connections', 'HDMI only|HDMI + VGA|HDMI + USB-C|HDMI + Wireless'),
      ], brands('Epson|BenQ|ViewSonic|Sony|Optoma|Acer|LG|Panasonic|NEC|Canon|Hitachi|InFocus|Xiaomi|Anker Nebula|XGIMI', { Epson: 'EB-X06|EB-X49|EB-X51|EB-FH52|EB-W52|EB-2250U', BenQ: 'MS550|MW560|TH585|LU930', ViewSonic: 'PA503S|PA503X|M1 mini|M2' })),
      type('projector_screens', 'Projector screens', 'Projector screen', 'projector', [
        f('screenSize', 'Diagonal', '60"|72"|84"|100"|120"|150"|180"|200"+'),
        f('screenType', 'Style', 'Tripod|Pull-down wall|Motorised|Fixed frame|Fast-fold'),
      ], brands('Elite Screens|Da-Lite|Apollo|Grandview|Generic'), true),
      type('large_displays', 'TVs & signage displays', 'Display', 'display', [
        f('screenSize', 'Screen size', '32"|40"|43"|50"|55"|65"|75"|85"|98"+'),
        f('resolution', 'Resolution', RESOLUTION),
        o('panelType', 'Panel', 'LED|QLED|OLED|IPS|VA'),
        o('mount', 'Stand or mount', 'Table stand|Floor stand|Wall mount|None'),
      ], brands('Samsung|LG|Sony|TCL|Hisense|Haier|Panasonic|Philips|Sharp|NEC|Dawlance|EcoStar|Changhong Ruba')),
      type('video_walls', 'LED video walls', 'LED video wall', 'display', [
        f('pitch', 'Pixel pitch', 'P1.2|P1.5|P2|P2.5|P3|P3.9|P4|P5+'),
        f('area', 'Wall area', 'Under 4 m²|4–10 m²|10–20 m²|20–50 m²|50 m²+'),
        f('placement', 'Use', 'Indoor|Outdoor'),
      ], brands('Unilumin|Leyard|Absen|Samsung|LG|Novastar|Generic'), true),
      type('interactive_boards', 'Interactive boards', 'Interactive board', 'display', [
        f('screenSize', 'Screen size', '55"|65"|75"|86"|98"+'),
        f('boardType', 'Type', 'Interactive flat panel|Interactive whiteboard|Touch kiosk'),
      ], brands('Samsung|ViewSonic|BenQ|SMART|Promethean|Maxhub|Newline|Hikvision')),
    ],
  },
  {
    id: 'peripherals',
    label: 'Peripherals',
    icon: 'keyboard',
    types: [
      type('keyboards', 'Keyboards', 'Keyboard', 'keyboard', [
        f('connectivity', 'Connection', 'Wired USB|Wireless 2.4 GHz|Bluetooth|Wired + Wireless'),
        f('layout', 'Size', 'Full size|Tenkeyless|75%|65% / 60%|Numeric pad'),
        o('switchType', 'Keys', 'Membrane|Scissor / Low profile|Mechanical Red|Mechanical Brown|Mechanical Blue|Optical'),
        o('backlight', 'Backlight', 'RGB|White|None'),
      ], brands('Logitech|Razer|Corsair|HP|Dell|Apple|Keychron|Redragon|A4Tech|Microsoft|Lenovo|HyperX|SteelSeries', { Logitech: 'K120|K380|MX Keys|MK270 combo', Apple: 'Magic Keyboard' }), true),
      type('mice', 'Mice', 'Mouse', 'magicmouse', [
        f('connectivity', 'Connection', 'Wired USB|Wireless 2.4 GHz|Bluetooth|Wired + Wireless'),
        o('use', 'Kind', 'Office|Gaming|Ergonomic / Vertical|Trackball|Trackpad'),
      ], brands('Logitech|Razer|Corsair|HP|Dell|Apple|Redragon|A4Tech|Microsoft|Lenovo|HyperX|SteelSeries', { Logitech: 'B100|M185|M720|MX Master 3S|MX Anywhere 3|G502', Apple: 'Magic Mouse|Magic Trackpad', Razer: 'DeathAdder|Viper' }), true),
      type('docks', 'Docking stations & hubs', 'Dock', 'cable', [
        f('dockType', 'Type', 'USB-C dock|Thunderbolt dock|USB hub|Laptop brand dock'),
        o('displays', 'Screens it drives', '1|2|3|4'),
        o('ports', 'Ports', '3–4|5–7|8–11|12+'),
      ], brands('Dell|HP|Lenovo|CalDigit|Anker|UGREEN|Belkin|Kensington|Baseus|Targus'), true),
      type('webcams', 'Webcams', 'Webcam', 'camera', [
        f('resolution', 'Video', '720p HD|1080p FHD|1440p QHD|4K UHD'),
        o('frameRate', 'Frame rate', '30 fps|60 fps'),
        o('autofocus', 'Focus', 'Autofocus|Fixed focus'),
      ], brands('Logitech|Razer|Elgato|Anker|Insta360|A4Tech|Microsoft|Obsbot', { Logitech: 'C270|C920|C922|Brio 4K|MX Brio' })),
      type('drawing_tablets', 'Drawing tablets', 'Drawing tablet', 'ipad', [
        f('style', 'Style', 'Pen tablet (no screen)|Pen display (with screen)'),
        o('screenSize', 'Active area', 'Small|Medium|Large|16"|22"|24"+'),
      ], brands('Wacom|Huion|XP-Pen|Gaomon|Veikk', { Wacom: 'Intuos|Intuos Pro|One|Cintiq 16|Cintiq Pro' })),
      type('presenters', 'Presentation remotes', 'Presentation remote', 'arrowUpRight', [
        o('pointer', 'Pointer', 'Red laser|Green laser|Digital|None'),
      ], brands('Logitech|Kensington|Targus|Norwii|Generic'), true),
      type('vr_headsets', 'VR & AR headsets', 'VR headset', 'display', [
        f('platform', 'Platform', 'Standalone|PC VR|PlayStation VR|Mixed reality / AR'),
        o('storage', 'Storage', '64 GB|128 GB|256 GB|512 GB|1 TB|Tethered'),
      ], brands('Meta|Sony|HTC Vive|Valve|Pico|Apple|Microsoft|HP', { Meta: 'Quest 2|Quest 3|Quest 3S|Quest Pro', Apple: 'Vision Pro' })),
    ],
  },
  {
    id: 'printing',
    label: 'Printing',
    icon: 'printer',
    types: [
      type('printers', 'Printers', 'Printer', 'printer', [
        f('printerType', 'Printer type', 'Laser|Inkjet|Ink Tank|Dot Matrix|Photo|ID card'),
        f('printOutput', 'Color', 'Monochrome (B&W)|Color'),
        f('paperSize', 'Largest paper', 'A4 / Legal|A3|A3+|Card / Photo'),
        o('duplex', 'Two-sided', 'Auto Duplex|Manual Duplex'),
        o('connectivity', 'Connections', PRINT_LINK),
      ], brands('HP|Canon|Epson|Brother|Pantum|Ricoh|Kyocera|Xerox|Samsung|Lexmark|Zebra|Evolis', { HP: 'LaserJet M15w|LaserJet M111w|LaserJet M404dn|Smart Tank 580|DeskJet 2320', Canon: 'LBP6030|PIXMA G3010|PIXMA G2010', Epson: 'EcoTank L3250|EcoTank L805|LQ-350', Brother: 'HL-L2350DW|HL-L5100DN|DCP-T420W' })),
      type('copiers', 'Copiers & multifunction', 'Copier', 'printer', [
        f('printOutput', 'Color', 'Monochrome (B&W)|Color'),
        f('functions', 'Does', 'Print + Scan + Copy|Print + Scan + Copy + Fax'),
        f('speed', 'Speed', 'Up to 20 ppm|20–35 ppm|35–55 ppm|55+ ppm'),
        o('paperSize', 'Largest paper', 'A4 / Legal|A3'),
      ], brands('Ricoh|Kyocera|Canon|Konica Minolta|Xerox|Sharp|Toshiba|HP|Brother|Epson', { Ricoh: 'MP 2014|MP 3055|IM C3000', Canon: 'imageRUNNER 2206|imageRUNNER 2425', Kyocera: 'ECOSYS M2040dn|TASKalfa 2554ci' })),
      type('scanners', 'Scanners', 'Scanner', 'printer', [
        f('scannerType', 'Scanner type', 'Flatbed|Sheetfed (ADF)|Portable|Book scanner|Large format|3D scanner'),
        o('resolution', 'Resolution', '600 DPI|1200 DPI|2400 DPI|4800 DPI|6400 DPI+'),
        o('duplex', 'Two-sided', 'Yes|No'),
        o('paperSize', 'Largest paper', 'A4 / Legal|A3|A0|Receipt / Card'),
      ], brands('Canon|Epson|Fujitsu|HP|Brother|Kodak Alaris|Plustek|CZUR|Avision', { Canon: 'CanoScan LiDE 300|imageFORMULA R40', Epson: 'Perfection V39|WorkForce ES-500W', Fujitsu: 'ScanSnap iX1600|fi-7160' })),
      type('label_printers', 'Label & receipt printers', 'Label printer', 'printer', [
        f('printerType', 'Prints', 'Receipts|Barcode labels|Both'),
        o('width', 'Paper width', '58 mm|80 mm|4"|6"'),
        o('connectivity', 'Connections', PRINT_LINK),
      ], brands('Zebra|Epson|TSC|Xprinter|Brother|Dymo|Bixolon|Black Copper|Honeywell')),
      type('plotters', 'Plotters', 'Plotter', 'printer', [
        f('width', 'Print width', '24"|36"|44"|60"+'),
        o('plotterType', 'Type', 'Inkjet plotter|Cutting plotter|Flex / vinyl printer'),
      ], brands('HP|Canon|Epson|Roland|Mimaki|Graphtec')),
      type('printers_3d', '3D printers', '3D printer', 'printer', [
        f('technology', 'Technology', 'FDM (filament)|Resin (SLA / DLP)|SLS'),
        f('buildVolume', 'Build size', 'Under 150 mm|150–250 mm|250–350 mm|350 mm+'),
      ], brands('Creality|Bambu Lab|Prusa|Anycubic|Elegoo|Ultimaker|Formlabs|Flashforge', { Creality: 'Ender 3|K1', 'Bambu Lab': 'A1|P1S|X1 Carbon' })),
    ],
  },
  {
    id: 'audio_visual',
    label: 'Audio & Video',
    icon: 'microphone',
    types: [
      type('cameras', 'Cameras', 'Camera', 'camera', [
        f('cameraType', 'Camera type', 'Mirrorless|DSLR|Camcorder|Cinema|Action camera|360 camera|Compact'),
        o('sensorType', 'Sensor', 'Full Frame|APS-C|Micro Four Thirds|1-inch|Smaller'),
        o('videoResolution', 'Video', '1080p|4K 30fps|4K 60fps|4K 120fps|6K / 8K'),
        o('lensIncluded', 'Lens', 'Body only|Kit lens|Prime lens|Zoom lens'),
      ], brands('Canon|Sony|Nikon|Fujifilm|Panasonic|Blackmagic|GoPro|DJI|Insta360|Olympus', { Canon: 'EOS 90D|EOS R50|EOS R6|EOS 5D Mark IV', Sony: 'ZV-E10|A6400|A7 III|A7 IV|FX3', Nikon: 'D7500|Z50|Z6 II', GoPro: 'HERO11|HERO12|HERO13' })),
      type('lenses', 'Camera lenses', 'Lens', 'camera', [
        f('mount', 'Mount', 'Canon EF|Canon RF|Sony E|Nikon F|Nikon Z|Fuji X|Micro Four Thirds|L mount|PL'),
        f('lensType', 'Type', 'Prime|Zoom|Macro|Wide angle|Telephoto|Cine'),
      ], brands('Canon|Sony|Nikon|Sigma|Tamron|Fujifilm|Samyang|Viltrox'), true),
      type('camera_support', 'Tripods, gimbals & lighting', 'Camera accessory', 'camera', [
        f('supportType', 'Item', 'Tripod|Monopod|Gimbal|Slider|LED panel|Softbox kit|Ring light|Backdrop stand|Teleprompter'),
      ], brands('Manfrotto|DJI|Zhiyun|Godox|Neewer|Aputure|Ulanzi|SmallRig|Generic'), true),
      type('microphones', 'Microphones', 'Microphone', 'microphone', [
        f('micType', 'Microphone type', 'Dynamic|Condenser|Wireless lapel|Wireless handheld|Shotgun|Conference / Boundary|Gooseneck'),
        o('connectivity', 'Connection', 'USB|XLR|XLR + USB|3.5 mm|Wireless receiver'),
        o('polarPattern', 'Pickup pattern', 'Cardioid|Omnidirectional|Supercardioid|Multi-pattern'),
      ], brands('Shure|Rode|Sennheiser|Blue|Audio-Technica|DJI|Boya|AKG|Hollyland|Maono|Behringer', { Rode: 'NT-USB|PodMic|Wireless GO II|VideoMic', Shure: 'SM58|SM7B|MV7|BLX wireless', DJI: 'Mic|Mic 2|Mic Mini', Blue: 'Yeti' })),
      type('headphones', 'Headphones & headsets', 'Headset', 'microphone', [
        f('style', 'Style', 'Over-ear|On-ear|In-ear|Office headset with mic|Gaming headset'),
        f('connectivity', 'Connection', 'Wired 3.5 mm|Wired USB|Bluetooth|Wireless dongle'),
        o('anc', 'Noise cancelling', 'Active|Passive only'),
      ], brands('Sony|Bose|Jabra|Poly|Logitech|Sennheiser|Audio-Technica|JBL|Apple|HyperX|Razer|Anker|EPOS', { Sony: 'WH-1000XM4|WH-1000XM5|MDR-7506', Jabra: 'Evolve 20|Evolve2 65', Logitech: 'H390|H111|Zone Wired', Apple: 'AirPods Pro|AirPods Max' })),
      type('speakers', 'Speakers & PA systems', 'Speaker', 'microphone', [
        f('speakerType', 'Type', 'Desktop speakers|Portable Bluetooth|Party speaker|PA speaker (active)|PA system kit|Soundbar|Ceiling speakers'),
        o('power', 'Power', 'Under 50 W|50–150 W|150–500 W|500–1000 W|1000 W+'),
        o('battery', 'Battery', 'Built in|Needs mains'),
      ], brands('JBL|Sony|Bose|Yamaha|Behringer|Anker|Logitech|Audionic|Mackie|QSC|Harman Kardon', { JBL: 'Flip 6|Charge 5|PartyBox 110|PartyBox 310|EON715', Anker: 'Soundcore Motion X600', Logitech: 'Z207|Z313|Z623' })),
      type('conference_systems', 'Video conference systems', 'Conference system', 'camera', [
        f('kit', 'Kit', 'Speakerphone|All-in-one video bar|Camera + mic + speaker kit|Room system|Delegate microphone system'),
        o('roomSize', 'Room size', 'Up to 4 people|5–10 people|11–20 people|20+ people'),
      ], brands('Logitech|Poly|Jabra|Yealink|Cisco|AVer|Owl Labs|Anker|Bosch|TOA', { Logitech: 'MeetUp|Rally Bar|Group', Jabra: 'Speak 510|PanaCast', Poly: 'Studio X30|Sync 20' })),
      type('mixers', 'Mixers & audio interfaces', 'Audio mixer', 'microphone', [
        f('mixerType', 'Type', 'Analog mixer|Digital mixer|Audio interface|Video switcher|Amplifier'),
        o('channels', 'Channels', '1–2|4|8|12|16|24|32+'),
      ], brands('Yamaha|Behringer|Focusrite|Allen & Heath|Soundcraft|Mackie|Blackmagic|Roland|Zoom', { Blackmagic: 'ATEM Mini|ATEM Mini Pro', Focusrite: 'Scarlett Solo|Scarlett 2i2' })),
      type('streaming', 'Capture & streaming gear', 'Capture device', 'camera', [
        f('deviceType', 'Item', 'Capture card|Stream controller|Wireless video transmitter|Encoder|Green screen'),
      ], brands('Elgato|AVerMedia|Blackmagic|Hollyland|Magewell|UGREEN|Generic'), true),
    ],
  },
  {
    id: 'power',
    label: 'Power',
    icon: 'bolt',
    types: [
      type('ups_power', 'UPS', 'UPS', 'bolt', [
        f('capacity', 'Capacity', '600 VA|850 VA|1000 VA|1200 VA|1500 VA|2000 VA|3000 VA|5 kVA|6 kVA|10 kVA+'),
        f('topology', 'Type', 'Offline / Standby|Line interactive|Online double conversion'),
        o('waveType', 'Output wave', 'Pure sine wave|Simulated sine wave'),
        o('formFactor', 'Shape', 'Tower|Rackmount'),
      ], brands('APC|Eaton|CyberPower|Vertiv|Schneider|Delta|Prolink|Huawei|Homage|Inverex', { APC: 'Back-UPS 650|Back-UPS 1100|Smart-UPS 1500|Smart-UPS 3000' })),
      type('power_stations', 'Power stations & inverters', 'Power station', 'bolt', [
        f('capacity', 'Battery', 'Under 500 Wh|500 Wh–1 kWh|1–2 kWh|2–5 kWh|5 kWh+'),
        o('output', 'Output', 'Under 500 W|500 W–1 kW|1–2 kW|2–5 kW|5 kW+'),
      ], brands('EcoFlow|Anker|Bluetti|Jackery|Homage|Inverex|Generic'), true),
      type('chargers', 'Chargers & adapters', 'Charger', 'bolt', [
        f('chargerFor', 'For', 'Laptop|Phone / Tablet|USB-C (multi-device)|Network gear|Camera battery|Universal'),
        o('wattage', 'Power', '20 W|30 W|45 W|65 W|90 W|100 W|140 W|180 W+'),
        o('connector', 'Connector', 'USB-C|MagSafe|Barrel pin|Lightning|USB-A|Multiple'),
      ], brands('Dell|HP|Lenovo|Apple|Asus|Acer|Anker|UGREEN|Baseus|Samsung|Generic'), true),
      type('batteries', 'Batteries & power banks', 'Battery', 'bolt', [
        f('batteryType', 'Type', 'Power bank|Laptop battery|UPS battery|Camera battery|Rechargeable cells'),
        o('capacity', 'Capacity', 'Up to 10,000 mAh|20,000 mAh|30,000 mAh+|7 Ah|9 Ah|18 Ah+|100 Ah+'),
      ], brands('Anker|Baseus|Xiaomi|Dell|HP|Lenovo|Sony|Canon|Phoenix|Daewoo|Generic'), true),
      type('surge_protectors', 'Extensions & surge protectors', 'Extension board', 'bolt', [
        f('outlets', 'Sockets', '3|4|5|6|8|10+'),
        o('surge', 'Surge protection', 'Yes|No'),
        o('length', 'Cable length', LENGTH),
      ], brands('APC|Belkin|Anker|UGREEN|Tripp Lite|Generic'), true),
      type('stabilizers', 'Voltage stabilizers', 'Stabilizer', 'bolt', [
        f('capacity', 'Capacity', 'Up to 1 kVA|1–3 kVA|3–5 kVA|5–10 kVA|10 kVA+'),
      ], brands('Universal|Matrix|Crown|APC|Generic'), true),
    ],
  },
  {
    id: 'cables',
    label: 'Cables',
    icon: 'cable',
    types: [
      type('network_cables', 'Network cables', 'Network cable', 'cable', [
        f('category', 'Category', 'Cat5e|Cat6|Cat6a|Cat7|Cat8|Console / Rollover'),
        f('length', 'Length', LENGTH),
        o('shielding', 'Shielding', 'UTP|FTP|STP / SFTP'),
      ], brands(CABLE_MAKERS), true),
      type('fiber_cables', 'Fiber optic cables', 'Fiber cable', 'cable', [
        f('fiberType', 'Fiber', 'Single-mode|OM3 multi-mode|OM4 multi-mode|OM5 multi-mode'),
        f('connector', 'Ends', 'LC–LC|LC–SC|SC–SC|LC–ST|MPO / MTP'),
        f('length', 'Length', LENGTH + '|500 m+'),
      ], brands(CABLE_MAKERS), true),
      type('video_cables', 'HDMI & display cables', 'Video cable', 'cable', [
        f('connector', 'Cable', 'HDMI|DisplayPort|Mini DisplayPort|VGA|DVI|USB-C video|SDI|Active optical HDMI'),
        f('length', 'Length', LENGTH),
      ], brands(CABLE_MAKERS), true),
      type('data_cables', 'USB & data cables', 'USB cable', 'cable', [
        f('connector', 'Cable', 'USB-A to USB-C|USB-C to USB-C|USB-A to Micro-B|USB-A to USB-B|Lightning|Thunderbolt 3/4|USB extension|Serial (RS-232)|SATA / SAS'),
        f('length', 'Length', LENGTH),
      ], brands(CABLE_MAKERS), true),
      type('power_cables', 'Power cables', 'Power cable', 'cable', [
        f('connector', 'Cable', 'C13 (PC / monitor)|C5 (laptop brick)|C7 (figure 8)|C19 (server)|C13–C14 (rack)|DC barrel'),
        f('length', 'Length', LENGTH),
      ], brands(CABLE_MAKERS), true),
      type('audio_cables', 'Audio cables', 'Audio cable', 'cable', [
        f('connector', 'Cable', 'XLR|3.5 mm|6.35 mm|RCA|Optical|Speaker wire|Snake cable'),
        f('length', 'Length', LENGTH),
      ], brands(CABLE_MAKERS), true),
      type('adapters', 'Adapters & converters', 'Adapter', 'cable', [
        f('adapterType', 'Converts', 'USB-C to HDMI|USB-C to VGA|USB-C to Ethernet|USB-C multiport|HDMI to VGA|VGA to HDMI|DisplayPort to HDMI|USB to Serial|HDMI extender|HDMI splitter|HDMI switch|Travel plug'),
      ], brands('UGREEN|Anker|Belkin|Apple|Baseus|StarTech|Vention|Generic'), true),
    ],
  },
  {
    id: 'security',
    label: 'Security & POS',
    icon: 'shield',
    types: [
      type('cctv', 'CCTV cameras', 'CCTV camera', 'camera', [
        f('cameraType', 'Type', 'IP camera|Analog (HD) camera|Wi-Fi camera|PTZ|Thermal'),
        f('resolution', 'Resolution', '2 MP|4 MP|5 MP|8 MP (4K)|12 MP+'),
        o('placement', 'Use', 'Indoor|Outdoor'),
      ], brands('Hikvision|Dahua|Uniview|TP-Link|Axis|Hanwha|Ezviz|Imou|Xiaomi|Bosch')),
      type('recorders', 'NVR / DVR recorders', 'Video recorder', 'externaldrive', [
        f('recorderType', 'Type', 'NVR|DVR|XVR'),
        f('channels', 'Channels', '4|8|16|32|64+'),
        o('capacity', 'Disk fitted', 'No disk|1 TB|2 TB|4 TB|8 TB|16 TB+'),
      ], brands('Hikvision|Dahua|Uniview|TP-Link|Hanwha|Synology')),
      type('access_control', 'Attendance & access control', 'Access device', 'lock', [
        f('method', 'Reads', 'Fingerprint|Face|Card (RFID)|PIN|Multiple'),
        o('deviceType', 'Device', 'Attendance terminal|Door access kit|Electric lock|Visitor management'),
      ], brands('ZKTeco|Hikvision|Dahua|Suprema|Anviz|HID')),
      type('pos_terminals', 'Point-of-sale terminals', 'POS terminal', 'shop', [
        f('posType', 'Type', 'Touch POS|Handheld POS|Self-service kiosk|Customer display|Card reader|Full POS set'),
        o('os', 'Operating system', 'Windows|Android|Linux|iPadOS'),
      ], brands('Sunmi|HP|Epson|NCR|Posiflex|Toshiba|Square|Black Copper|Generic')),
      type('barcode_scanners', 'Barcode scanners', 'Barcode scanner', 'shop', [
        f('reads', 'Reads', '1D|1D + 2D / QR'),
        f('connectivity', 'Connection', 'Wired USB|Wireless|Bluetooth|Fixed mount'),
      ], brands('Zebra|Honeywell|Datalogic|Newland|Netum|Black Copper|Generic'), true),
      type('cash_drawers', 'Cash drawers & counters', 'Cash drawer', 'shop', [
        f('deviceType', 'Item', 'Cash drawer|Note counter|Counterfeit detector|Weighing scale'),
      ], brands('Black Copper|Cassida|Kisan|Maken|Generic'), true),
    ],
  },
  {
    id: 'other',
    label: 'Other',
    icon: 'more',
    types: [
      type('other_it', 'Other IT equipment', 'IT equipment', 'more', [
        o('kind', 'What is it', 'Kit or bundle|Spare part|Tool|Furniture / mount|Software dongle'),
      ], brands('Generic'), true),
    ],
  },
];

export const TYPES: EquipmentType[] = CATALOG.flatMap((c) => c.types);

const BY_ID = new Map<string, { category: CatalogCategory; type: EquipmentType }>(
  CATALOG.flatMap((category) => category.types.map((t) => [t.id, { category, type: t }] as const)),
);

export function findType(typeId: string | null | undefined) {
  return (typeId && BY_ID.get(typeId)) || null;
}

export const findCategory = (id: string | null | undefined) => CATALOG.find((c) => c.id === id) ?? null;

// Items saved before there were types carry a broad category; the name says which type.
const LEGACY: Record<string, [RegExp, string][]> = {
  networking: [[/switch/i, 'switches'], [/access point|unifi|eap\d/i, 'access_points'], [/mesh|deco/i, 'mesh'], [/firewall|fortigate/i, 'firewalls'], [/./, 'routers']],
  audio_video: [[/camera|eos|alpha|zv-|gopro/i, 'cameras'], [/mic|yeti/i, 'microphones'], [/headphone|headset/i, 'headphones'], [/./, 'speakers']],
  accessories: [[/keyboard|keys/i, 'keyboards'], [/mouse|deathadder|m720|anywhere|master/i, 'mice'], [/webcam/i, 'webcams'], [/ups/i, 'ups_power'], [/./, 'other_it']],
  other: [[/ipad|tab\b|surface/i, 'tablets'], [/server|poweredge|proliant/i, 'tower_servers'], [/scanner/i, 'scanners'], [/./, 'other_it']],
  macbooks: [[/./, 'laptops']],
};

/** The equipment type an item is, whichever way its category was saved. */
export function typeIdOf(gear: Pick<GearItem, 'category' | 'name'> | null | undefined): string {
  if (!gear) return 'other_it';
  const rule = LEGACY[gear.category]?.find(([pattern]) => pattern.test(gear.name));
  if (rule) return rule[1];
  return BY_ID.has(gear.category) ? gear.category : 'other_it';
}

/** The options of a field once the brand is known. */
export const optionsOf = (field: SpecField, brand: string) => field.byBrand?.[brand] ?? field.options;
