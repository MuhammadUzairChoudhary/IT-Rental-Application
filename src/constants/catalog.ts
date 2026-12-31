/**
 * What can be listed, as the first three "Add item" steps walk through it:
 * category, subcategory, equipment type. `gear` is the category the database
 * keeps; `specs` picks which spec fields, brands and models step 4 offers.
 */
import type { IconName } from '../features/market/Icon';
import type { GearCategory, ProductCategory } from '../types/gear';
import { CATEGORY_SPECS, type CategorySpecField } from './categorySpecs';
import { EQUIPMENT } from './equipment';

export interface EquipmentType {
  id: string;
  label: string;
  icon: IconName;
  gear: GearCategory;
  specs: string;
  onlyBrands?: readonly string[];
  excludeBrands?: readonly string[];
  specOverrides?: Record<string, readonly string[]>;
}

export interface Subcategory {
  id: string;
  label: string;
  icon: IconName;
  types: EquipmentType[];
}

export interface CatalogCategory {
  id: string;
  label: string;
  icon: IconName;
  subcategories: Subcategory[];
}

type TypeDef =
  | string
  | {
      id: string;
      onlyBrands?: readonly string[];
      excludeBrands?: readonly string[];
      specOverrides?: Record<string, readonly string[]>;
    };

function sub(
  label: string,
  icon: IconName,
  gear: GearCategory,
  specs: string,
  types: TypeDef[],
): Subcategory {
  return {
    id: label,
    label,
    icon,
    types: types.map((t) =>
      typeof t === 'string'
        ? { id: t, label: t, icon, gear, specs }
        : { id: t.id, label: t.id, icon, gear, specs, onlyBrands: t.onlyBrands, excludeBrands: t.excludeBrands, specOverrides: t.specOverrides },
    ),
  };
}

export const CATALOG: CatalogCategory[] = [
  {
    id: 'computers',
    label: 'Computers',
    icon: 'laptopcomputer',
    subcategories: [
      sub('Laptops', 'laptopcomputer', 'laptops', 'laptops', ['Business laptops', 'Gaming & Creator laptops', 'Ultrabooks', 'Workstation laptops']),
      sub('Desktops & Workstations', 'display', 'desktops', 'desktops', ['Office desktops', 'Gaming desktops', 'Workstations', 'All-in-ones']),
      sub('Tablets & 2-in-1s', 'ipad', 'other', 'tablets', [
        'Tablets',
        { id: '2-in-1s', excludeBrands: ['Apple', 'Amazon'] },
      ]),
      sub('Servers & Racks', 'externaldrive', 'other', 'rack_servers', ['Tower servers', 'Rack servers', 'Blade servers']),
      sub('Mini PCs & Thin clients', 'externaldrive', 'desktops', 'mini_pcs', ['Mini PCs', 'Thin clients']),
      sub('Single-board computers', 'externaldrive', 'other', 'single_board', ['Single-board computers']),
      sub('Smartphones', 'phone', 'other', 'smartphones', [
        { id: 'Android phones', excludeBrands: ['Apple'], specOverrides: { os: ['Android'] } },
        { id: 'iPhones', onlyBrands: ['Apple'], specOverrides: { os: ['iOS'] } },
      ]),
      sub('Server racks & cabinets', 'externaldrive', 'other', 'racks', ['Floor cabinets', 'Wall cabinets', 'Open frames']),
      sub('Rack power strips (PDU)', 'externaldrive', 'other', 'pdus', ['PDUs']),
      sub('KVM switches', 'keyboard', 'accessories', 'kvm', ['KVM switches']),
      sub('Server room cooling', 'externaldrive', 'other', 'cooling_units', ['Cooling units']),
    ],
  },
  {
    id: 'displays',
    label: 'Displays & Projection',
    icon: 'display',
    subcategories: [
      sub('Monitors', 'display', 'monitors', 'monitors', ['Office monitors', 'Creator monitors', 'Gaming monitors']),
      sub('Projectors', 'projector', 'projectors', 'projectors', ['Meeting room projectors', 'Portable projectors']),
      sub('Projector screens', 'projector', 'projectors', 'projector_screens', ['Tripod screens', 'Wall & motorised screens']),
      sub('TVs & Signage', 'display', 'other', 'large_displays', ['TVs', 'Signage displays']),
      sub('LED video walls', 'display', 'other', 'video_walls', ['Indoor LED walls', 'Outdoor LED walls']),
      sub('Interactive boards', 'display', 'other', 'interactive_boards', ['Interactive panels', 'Touch kiosks']),
    ],
  },
  {
    id: 'networking',
    label: 'Networking',
    icon: 'wifi',
    subcategories: [
      sub('Routers & Wi-Fi', 'wifi', 'networking', 'routers', ['Wi-Fi routers', 'Mesh kits', '4G/5G routers']),
      sub('Switches', 'externaldrive', 'networking', 'switches', ['Unmanaged switches', 'Managed switches', 'PoE switches']),
      sub('Access points', 'wifi', 'networking', 'access_points', ['Indoor access points', 'Outdoor access points']),
      sub('Firewalls', 'shield', 'networking', 'firewalls', ['Firewalls']),
      sub('Modems & Hotspots', 'wifi', 'networking', 'modems', ['Mobile hotspots', 'DSL & fiber modems', 'Satellite terminals']),
      sub('Network adapters', 'wifi', 'networking', 'network_cards', ['Wi-Fi adapters', 'Ethernet cards']),
      sub('SFP & Media converters', 'externaldrive', 'networking', 'transceivers', ['SFP modules', 'Media converters']),
      sub('Network tools', 'externaldrive', 'networking', 'network_tools', ['Cable testers', 'Fiber tools', 'Tool kits']),
    ],
  },
  {
    id: 'storage',
    label: 'Storage',
    icon: 'externaldrive',
    subcategories: [
      sub('Backup & Power', 'externaldrive', 'accessories', 'ups_power', ['UPS units']),
      sub('External drives', 'externaldrive', 'accessories', 'external_drives', ['External SSDs', 'External hard drives']),
      sub('Internal drives', 'externaldrive', 'accessories', 'internal_drives', ['Internal SSDs', 'Internal hard drives']),
      sub('Flash drives & Cards', 'externaldrive', 'accessories', 'flash_drives', ['USB flash drives', 'Memory cards']),
      sub('NAS', 'externaldrive', 'other', 'nas', ['NAS boxes']),
      sub('Storage arrays (SAN)', 'externaldrive', 'other', 'san', ['Storage arrays']),
      sub('Tape backup', 'externaldrive', 'other', 'tape', ['Tape drives & libraries']),
    ],
  },
  {
    id: 'audio-video',
    label: 'Audio & Video',
    icon: 'microphone',
    subcategories: [
      sub('Cameras', 'camera', 'audio_video', 'cameras', ['Mirrorless cameras', 'DSLR cameras']),
      sub('Microphones', 'microphone', 'audio_video', 'microphones', ['Studio microphones', 'Wireless microphones']),
      sub('Headphones', 'microphone', 'audio_video', 'headphones', ['Headphones & headsets']),
      sub('Webcams', 'camera', 'audio_video', 'webcams', ['Webcams']),
      sub('Camera lenses', 'camera', 'audio_video', 'lenses', ['Camera lenses']),
      sub('Tripods, Gimbals & Lights', 'camera', 'audio_video', 'camera_support', ['Tripods & gimbals', 'Lighting kits']),
      sub('Speakers & PA', 'microphone', 'audio_video', 'speakers', ['Speakers', 'PA systems']),
      sub('Video conferencing', 'camera', 'audio_video', 'conference_systems', ['Conference systems']),
      sub('Mixers & Interfaces', 'microphone', 'audio_video', 'mixers', ['Mixers', 'Audio interfaces']),
      sub('Capture & Streaming', 'camera', 'audio_video', 'streaming', ['Capture & streaming gear']),
    ],
  },
  {
    id: 'printing',
    label: 'Printing & Scanning',
    icon: 'printer',
    subcategories: [
      sub('Printers', 'printer', 'printers', 'printers', ['Office printers', 'Photo printers']),
      sub('Scanners', 'printer', 'other', 'scanners', ['Document scanners']),
      sub('Copiers & Multifunction', 'printer', 'printers', 'copiers', ['Copiers']),
      sub('Label & Receipt printers', 'printer', 'printers', 'label_printers', ['Label printers', 'Receipt printers']),
      sub('Plotters', 'printer', 'printers', 'plotters', ['Plotters']),
      sub('3D printers', 'printer', 'printers', 'printers_3d', ['3D printers']),
    ],
  },
  {
    id: 'components',
    label: 'Components',
    icon: 'laptopcomputer',
    subcategories: [
      sub('Processors', 'laptopcomputer', 'other', 'processors', ['Processors']),
      sub('Motherboards', 'laptopcomputer', 'other', 'motherboards', ['Motherboards']),
      sub('RAM modules', 'laptopcomputer', 'other', 'memory', ['RAM modules']),
      sub('Graphics cards', 'laptopcomputer', 'other', 'graphics_cards', ['Graphics cards']),
      sub('Power supplies', 'laptopcomputer', 'other', 'power_supplies', ['Power supplies']),
      sub('Coolers & Fans', 'laptopcomputer', 'other', 'cooling', ['Coolers & Fans']),
      sub('PC cases', 'laptopcomputer', 'other', 'cases', ['PC cases']),
      sub('Expansion cards', 'laptopcomputer', 'other', 'expansion_cards', ['Expansion cards']),
    ],
  },
  {
    id: 'peripherals',
    label: 'Peripherals',
    icon: 'keyboard',
    subcategories: [
      sub('Keyboards', 'keyboard', 'accessories', 'keyboards', ['Keyboards']),
      sub('Mice', 'magicmouse', 'accessories', 'mice', ['Mice']),
      sub('Docks & Hubs', 'externaldrive', 'accessories', 'docks', ['Docking stations', 'USB hubs']),
      sub('Drawing tablets', 'ipad', 'accessories', 'drawing_tablets', ['Drawing tablets']),
      sub('Presentation remotes', 'arrowUpRight', 'accessories', 'presenters', ['Presentation remotes']),
      sub('VR & AR headsets', 'display', 'other', 'vr_headsets', ['VR headsets']),
    ],
  },
  {
    id: 'power',
    label: 'Power',
    icon: 'externaldrive',
    subcategories: [
      sub('Power stations & Inverters', 'externaldrive', 'accessories', 'power_stations', ['Power stations & Inverters']),
      sub('Chargers & Adapters', 'externaldrive', 'accessories', 'chargers', ['Chargers & Adapters']),
      sub('Batteries & Power banks', 'externaldrive', 'accessories', 'batteries', ['Batteries & Power banks']),
      sub('Extensions & Surge protectors', 'externaldrive', 'accessories', 'surge_protectors', ['Extensions & Surge protectors']),
      sub('Voltage stabilizers', 'externaldrive', 'accessories', 'stabilizers', ['Voltage stabilizers']),
    ],
  },
  {
    id: 'cables',
    label: 'Cables & Adapters',
    icon: 'arrowUpRight',
    subcategories: [
      sub('Network cables', 'arrowUpRight', 'accessories', 'network_cables', ['Network cables']),
      sub('Fiber cables', 'arrowUpRight', 'accessories', 'fiber_cables', ['Fiber cables']),
      sub('HDMI & display cables', 'arrowUpRight', 'accessories', 'video_cables', ['HDMI & display cables']),
      sub('USB & data cables', 'arrowUpRight', 'accessories', 'data_cables', ['USB & data cables']),
      sub('Power cables', 'arrowUpRight', 'accessories', 'power_cables', ['Power cables']),
      sub('Audio cables', 'arrowUpRight', 'accessories', 'audio_cables', ['Audio cables']),
      sub('Adapters & Converters', 'arrowUpRight', 'accessories', 'adapters', ['Adapters & Converters']),
    ],
  },
  {
    id: 'security',
    label: 'Security & POS',
    icon: 'shield',
    subcategories: [
      sub('CCTV cameras', 'camera', 'other', 'cctv', ['CCTV cameras']),
      sub('NVR / DVR recorders', 'externaldrive', 'other', 'recorders', ['Video recorders']),
      sub('Attendance & Access control', 'lock', 'other', 'access_control', ['Attendance & access devices']),
      sub('POS terminals', 'shop', 'other', 'pos_terminals', ['POS terminals']),
      sub('Barcode scanners', 'shop', 'other', 'barcode_scanners', ['Barcode scanners']),
      sub('Cash drawers & counters', 'shop', 'other', 'cash_drawers', ['Cash drawers & counters']),
    ],
  },
  {
    id: 'other',
    label: 'Other',
    icon: 'more',
    subcategories: [
      sub('Other IT equipment', 'more', 'other', 'other_it', ['Other IT equipment']),
    ],
  },
];

/** Brands and their models, by spec set. */
const FIRST_BRANDS: Record<string, Record<string, string[]>> = {
  laptops: {
    Dell: ['Latitude 5420', 'Latitude 5430', 'Latitude 7420', 'XPS 13', 'XPS 15', 'Precision 5560'],
    HP: ['EliteBook 840 G8', 'ProBook 450 G9', 'ZBook Studio G8', 'Spectre x360'],
    Lenovo: ['ThinkPad T14', 'ThinkPad X1 Carbon', 'ThinkPad P15', 'Legion 5'],
    Apple: ['MacBook Air M2', 'MacBook Pro 14'],
    Asus: ['ROG Zephyrus G14', 'ZenBook 14'],
  },
  desktops: {
    Dell: ['OptiPlex 7090', 'Precision 3660', 'PowerEdge T350'],
    HP: ['EliteDesk 800 G6', 'Z4 G4', 'ProLiant DL360'],
    Lenovo: ['ThinkCentre M70', 'ThinkStation P350'],
    Apple: ['iMac 24', 'Mac mini', 'Mac Studio'],
  },
  tablets: {
    Apple: ['iPad 10th Gen', 'iPad Air', 'iPad Pro'],
    Samsung: ['Galaxy Tab S9', 'Galaxy Tab A9'],
    Microsoft: ['Surface Pro 9', 'Surface Go 3'],
  },
  monitors: {
    Dell: ['P2422H', 'U2723QE'],
    LG: ['27UL500', '34WN80C'],
    Samsung: ['ViewFinity S8', 'Odyssey G5'],
    BenQ: ['PD2705U', 'GW2780'],
  },
  projectors: { Epson: ['EB-X49', 'EB-FH52'], BenQ: ['MW560', 'TH585'], ViewSonic: ['PA503S', 'M2'] },
  routers: { 'TP-Link': ['Archer AX55', 'Deco X50', 'MR600'], Asus: ['RT-AX86U'], Ubiquiti: ['Dream Router'], Huawei: ['B535'] },
  ups_power: { APC: ['Back-UPS 1100', 'Smart-UPS 1500'], CyberPower: ['CP1500'] },
  cameras: { Canon: ['EOS R50', 'EOS 90D'], Sony: ['A7 III', 'ZV-E10'], Nikon: ['Z50'] },
  microphones: { Rode: ['NT-USB', 'Wireless GO II'], Shure: ['SM7B', 'MV7'], Blue: ['Yeti'] },
  headphones: { Sony: ['WH-1000XM5'], 'Audio-Technica': ['ATH-M50x'], Jabra: ['Evolve2 65'] },
  webcams: { Logitech: ['C920', 'Brio 4K'] },
  printers: { HP: ['LaserJet M404', 'Smart Tank 580'], Canon: ['PIXMA G3010'], Epson: ['EcoTank L3250'], Brother: ['HL-L2350DW'] },
  scanners: { Canon: ['imageFORMULA R40'], Epson: ['WorkForce ES-500W'], Fujitsu: ['ScanSnap iX1600'] },
};

/**
 * Brands and their models, by spec set. A brand with no known models offers the
 * kind of item as its model ("Netac RAM module"), so it can still be picked.
 */
export const BRANDS: Record<string, Record<string, string[]>> = Object.fromEntries(
  EQUIPMENT.flatMap((c) => c.types).map((kind) => {
    const brands: Record<string, string[]> = {};
    const first = FIRST_BRANDS[kind.id] ?? {};
    for (const name of new Set([...Object.keys(first), ...Object.keys(kind.brands)])) {
      const models = [...new Set([...(first[name] ?? []), ...(kind.brands[name] ?? [])])];
      brands[name] = models.length ? models : [kind.one];
    }
    return [kind.id, brands];
  }),
);

/** Spec fields step 4 asks for when the set has more than the design shows. */
export const SHOWN_SPECS: Partial<Record<string, string[]>> = {
  laptops: ['cpu', 'ram', 'storage', 'screenSize'],
  desktops: ['cpu', 'ram', 'storage'],
};

/** Singular/plural search keywords for each spec set (e.g. "mouse" for "Mice"). */
export const TYPE_KEYWORDS: Record<string, string> = Object.fromEntries(
  EQUIPMENT.flatMap((c) => c.types).map((t) => [t.id, `${t.label} ${t.one}`.toLowerCase()]),
);

export function findType(typeId: string | null) {
  for (const category of CATALOG) {
    for (const subcategory of category.subcategories) {
      const type = subcategory.types.find((t) => t.id === typeId);
      if (type) return { category, subcategory, type };
    }
  }
  return null;
}

/** The spec fields of a set; sets the edit screen has no chips for come from the reference data. */
export function fieldsOf(set: string): readonly CategorySpecField[] {
  if (set in CATEGORY_SPECS) return CATEGORY_SPECS[set as ProductCategory];
  return EQUIPMENT.flatMap((c) => c.types).find((kind) => kind.id === set)?.fields ?? [];
}

/** What a listed item is, told from its brand and model. */
export function kindOf(brand: string | null | undefined, model: string | null | undefined) {
  if (!brand || !model) return null;
  for (const category of CATALOG) {
    for (const subcategory of category.subcategories) {
      const set = subcategory.types[0]!.specs;
      if (BRANDS[set]?.[brand]?.includes(model)) return { set, words: `${category.label} ${subcategory.label}` };
    }
  }
  return null;
}
