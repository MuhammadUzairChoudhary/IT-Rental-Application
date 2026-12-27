/**
 * What can be listed, as the first three "Add item" steps walk through it:
 * category, subcategory, equipment type. `gear` is the category the database
 * keeps; `specs` picks which spec fields, brands and models step 4 offers.
 */
import type { IconName } from '../features/market/Icon';
import type { GearCategory, ProductCategory } from '../types/gear';

export interface EquipmentType {
  id: string;
  label: string;
  icon: IconName;
  gear: GearCategory;
  specs: ProductCategory;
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

function sub(
  label: string,
  icon: IconName,
  gear: GearCategory,
  specs: ProductCategory,
  types: string[],
): Subcategory {
  return { id: label, label, icon, types: types.map((t) => ({ id: t, label: t, icon, gear, specs })) };
}

export const CATALOG: CatalogCategory[] = [
  {
    id: 'computers',
    label: 'Computers',
    icon: 'laptopcomputer',
    subcategories: [
      sub('Laptops', 'laptopcomputer', 'laptops', 'laptops', ['Business laptops', 'Gaming & Creator laptops', 'Ultrabooks', 'Workstation laptops']),
      sub('Desktops & Workstations', 'display', 'desktops', 'desktops', ['Office desktops', 'Gaming desktops', 'Workstations', 'All-in-ones']),
      sub('Tablets & 2-in-1s', 'ipad', 'other', 'tablets', ['Tablets', '2-in-1s']),
      sub('Servers & Racks', 'externaldrive', 'other', 'desktops', ['Tower servers', 'Rack servers']),
    ],
  },
  {
    id: 'displays',
    label: 'Displays & Projection',
    icon: 'display',
    subcategories: [
      sub('Monitors', 'display', 'monitors', 'monitors', ['Office monitors', 'Creator monitors', 'Gaming monitors']),
      sub('Projectors', 'projector', 'projectors', 'projectors', ['Meeting room projectors', 'Portable projectors']),
    ],
  },
  {
    id: 'networking',
    label: 'Networking',
    icon: 'wifi',
    subcategories: [sub('Routers & Wi-Fi', 'wifi', 'networking', 'routers', ['Wi-Fi routers', 'Mesh kits', '4G/5G routers'])],
  },
  {
    id: 'storage',
    label: 'Storage',
    icon: 'externaldrive',
    subcategories: [sub('Backup & Power', 'externaldrive', 'accessories', 'ups_power', ['UPS units'])],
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
    ],
  },
  {
    id: 'printing',
    label: 'Printing & Scanning',
    icon: 'printer',
    subcategories: [
      sub('Printers', 'printer', 'printers', 'printers', ['Office printers', 'Photo printers']),
      sub('Scanners', 'printer', 'other', 'scanners', ['Document scanners']),
    ],
  },
];

/** Brands and their models, by spec set. */
export const BRANDS: Partial<Record<ProductCategory, Record<string, string[]>>> = {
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

/** Spec fields step 4 asks for when the set has more than the design shows. */
export const SHOWN_SPECS: Partial<Record<ProductCategory, string[]>> = {
  laptops: ['cpu', 'ram', 'storage', 'screenSize'],
  desktops: ['cpu', 'ram', 'storage'],
};

export function findType(typeId: string | null) {
  for (const category of CATALOG) {
    for (const subcategory of category.subcategories) {
      const type = subcategory.types.find((t) => t.id === typeId);
      if (type) return { category, subcategory, type };
    }
  }
  return null;
}
