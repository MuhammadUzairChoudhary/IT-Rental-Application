import type { GearCategory, ProductCategory } from '../types/gear';
import { EQUIPMENT } from './equipment';

export interface CategorySpecField {
  key: string;
  label: string;
  required: boolean;
  options: readonly string[];
  byBrand?: Record<string, readonly string[]>;
}

export const PRODUCT_CATEGORY_LABELS: Record<ProductCategory, string> = {
  laptops: 'Laptops',
  macbooks: 'MacBooks',
  desktops: 'Desktops',
  monitors: 'Monitors',
  projectors: 'Projectors',
  printers: 'Printers',
  scanners: 'Scanners',
  cameras: 'Cameras',
  microphones: 'Microphones',
  routers: 'Routers',
  tablets: 'Tablets',
  keyboards: 'Keyboards',
  headphones: 'Headphones',
  webcams: 'Webcams',
  ups_power: 'UPS Power',
  vr_headsets: 'VR Headsets',
};

export const ALL_CATEGORY_LABELS: Record<GearCategory, string> = {
  ...PRODUCT_CATEGORY_LABELS,
  networking: 'Routers',
  audio_video: 'Audio & Video',
  accessories: 'Accessories',
  other: 'Other',
};

const RAM_OPTIONS = ['4 GB', '8 GB', '16 GB', '32 GB', '64 GB', '128 GB'] as const;
const STORAGE_OPTIONS = ['128 GB SSD', '256 GB SSD', '512 GB SSD', '1 TB SSD', '2 TB SSD', '4 TB SSD'] as const;
const LAPTOP_CPU_OPTIONS = [
  'Intel Core i3',
  'Intel Core i5',
  'Intel Core i7',
  'Intel Core i9',
  'AMD Ryzen 5',
  'AMD Ryzen 7',
  'AMD Ryzen 9',
] as const;
const GPU_OPTIONS = [
  'Integrated',
  'NVIDIA GTX 1650',
  'NVIDIA RTX 3050',
  'NVIDIA RTX 3060',
  'NVIDIA RTX 4050',
  'NVIDIA RTX 4060',
  'NVIDIA RTX 4070',
  'NVIDIA RTX 4080',
  'AMD Radeon Pro',
] as const;
const WIN_LINUX_OS = ['Windows 11 Home', 'Windows 11 Pro', 'Windows 10 Pro', 'Ubuntu Linux', 'No OS'] as const;

const BASE_SPECS: Record<ProductCategory, readonly CategorySpecField[]> = {
  laptops: [
    { key: 'cpu', label: 'Processor', required: true, options: LAPTOP_CPU_OPTIONS },
    { key: 'ram', label: 'RAM', required: true, options: RAM_OPTIONS },
    { key: 'storage', label: 'Storage', required: true, options: STORAGE_OPTIONS },
    { key: 'gpu', label: 'Graphics (GPU)', required: false, options: GPU_OPTIONS },
    { key: 'screenSize', label: 'Screen Size', required: true, options: ['13.3"', '14"', '15.6"', '16"', '17.3"'] },
    { key: 'os', label: 'Operating System', required: false, options: WIN_LINUX_OS },
  ],
  macbooks: [
    { key: 'cpu', label: 'Apple Chip', required: true, options: ['Apple M1', 'Apple M1 Pro', 'Apple M2', 'Apple M2 Pro', 'Apple M3', 'Apple M3 Pro', 'Apple M3 Max', 'Apple M4', 'Intel Core i7/i9'] },
    { key: 'ram', label: 'Unified Memory', required: true, options: ['8 GB', '16 GB', '18 GB', '24 GB', '32 GB', '36 GB', '64 GB'] },
    { key: 'storage', label: 'Storage', required: true, options: ['256 GB SSD', '512 GB SSD', '1 TB SSD', '2 TB SSD', '4 TB SSD'] },
    { key: 'screenSize', label: 'Screen Size', required: true, options: ['13.3"', '13.6"', '14.2"', '15.3"', '16.2"'] },
    { key: 'os', label: 'macOS Version', required: true, options: ['macOS Sequoia', 'macOS Sonoma', 'macOS Ventura'] },
  ],
  desktops: [
    { key: 'cpu', label: 'Processor', required: true, options: ['Intel Core i5', 'Intel Core i7', 'Intel Core i9', 'AMD Ryzen 5', 'AMD Ryzen 7', 'AMD Ryzen 9', 'Apple M2/M4'] },
    { key: 'ram', label: 'RAM', required: true, options: ['16 GB', '32 GB', '64 GB', '128 GB'] },
    { key: 'storage', label: 'Storage', required: true, options: ['512 GB SSD', '1 TB SSD', '2 TB SSD', '4 TB SSD'] },
    { key: 'gpu', label: 'Graphics (GPU)', required: false, options: GPU_OPTIONS },
    { key: 'os', label: 'Operating System', required: false, options: [...WIN_LINUX_OS, 'macOS'] },
  ],
  monitors: [
    { key: 'screenSize', label: 'Screen Size', required: true, options: ['22"', '24"', '27"', '32"', '34" Ultrawide', '49" Ultrawide'] },
    { key: 'resolution', label: 'Resolution', required: true, options: ['1080p FHD', '1440p QHD', '4K UHD', '5K Retina'] },
    { key: 'panelType', label: 'Panel Type', required: true, options: ['IPS', 'VA', 'OLED', 'Mini-LED'] },
    { key: 'refreshRate', label: 'Refresh Rate', required: true, options: ['60 Hz', '75 Hz', '120 Hz', '144 Hz', '165 Hz', '240 Hz'] },
    { key: 'ports', label: 'Inputs / Ports', required: true, options: ['HDMI + DP', 'USB-C + HDMI', 'Thunderbolt + HDMI', 'HDMI only'] },
  ],
  projectors: [
    { key: 'brightness', label: 'Brightness', required: true, options: ['2,000 Lumens', '3,000 Lumens', '3,500 Lumens', '4,000+ Lumens'] },
    { key: 'resolution', label: 'Native Resolution', required: true, options: ['720p HD', '1080p FHD', '4K UHD'] },
    { key: 'throwType', label: 'Throw Type', required: true, options: ['Standard Throw', 'Short Throw', 'Ultra Short Throw'] },
    { key: 'connectivity', label: 'Connectivity', required: true, options: ['HDMI + Wireless', 'HDMI + USB-C', 'HDMI + VGA'] },
  ],
  printers: [
    { key: 'printerType', label: 'Printer Type', required: true, options: ['Laser', 'Inkjet', 'Ink Tank', 'Thermal'] },
    { key: 'printOutput', label: 'Color Output', required: true, options: ['Monochrome (B&W)', 'Color'] },
    { key: 'duplex', label: 'Duplex (2-Sided)', required: true, options: ['Auto Duplex', 'Manual Duplex'] },
    { key: 'connectivity', label: 'Connectivity', required: true, options: ['Wi-Fi + USB', 'Ethernet + Wi-Fi + USB', 'USB only'] },
  ],
  scanners: [
    { key: 'scannerType', label: 'Scanner Type', required: true, options: ['Flatbed', 'Sheetfed (ADF)', 'Portable', '3D Scanner'] },
    { key: 'resolution', label: 'Optical Resolution', required: true, options: ['600 DPI', '1200 DPI', '2400 DPI', '4800 DPI'] },
    { key: 'duplex', label: 'Duplex Scanning', required: true, options: ['Yes (Auto)', 'No (Single-side)'] },
    { key: 'paperSize', label: 'Max Paper Size', required: true, options: ['A4 / Legal', 'A3', 'Receipt / Card'] },
  ],
  cameras: [
    { key: 'sensorType', label: 'Sensor Format', required: true, options: ['Full Frame', 'APS-C', 'Micro Four Thirds', '1-Inch'] },
    { key: 'videoResolution', label: 'Max Video', required: true, options: ['1080p 60fps', '4K 30fps', '4K 60fps', '4K 120fps', '6K / 8K'] },
    { key: 'lensIncluded', label: 'Lens Included', required: true, options: ['Body Only', 'Kit Lens (24-70mm)', 'Prime Lens (35/50mm)', 'Zoom Lens'] },
    { key: 'connectivity', label: 'Output / Ports', required: true, options: ['HDMI + USB-C + Wi-Fi', 'SDI + HDMI', 'USB-C + Wi-Fi'] },
  ],
  microphones: [
    { key: 'micType', label: 'Microphone Type', required: true, options: ['Dynamic', 'Condenser', 'Wireless Lavalier', 'Shotgun'] },
    { key: 'polarPattern', label: 'Polar Pattern', required: true, options: ['Cardioid', 'Omnidirectional', 'Supercardioid', 'Multi-pattern'] },
    { key: 'connectivity', label: 'Connection', required: true, options: ['USB-C', 'XLR', 'XLR + USB', '3.5mm / Wireless RX'] },
    { key: 'useCase', label: 'Best For', required: true, options: ['Podcast / Voiceover', 'Video / Interview', 'Live / Conference'] },
  ],
  routers: [
    { key: 'wifiStandard', label: 'Wi-Fi Standard', required: true, options: ['Wi-Fi 5 (AC)', 'Wi-Fi 6 (AX)', 'Wi-Fi 6E', 'Wi-Fi 7 (BE)', '4G/5G LTE Router'] },
    { key: 'speedClass', label: 'Speed Class', required: true, options: ['AC1200', 'AX1800', 'AX3000', 'AX5400+', '5G Cellular'] },
    { key: 'ports', label: 'Ethernet Ports', required: true, options: ['4x Gigabit', '2.5G WAN + Gigabit', 'Mesh Node (2x LAN)'] },
    { key: 'coverage', label: 'Coverage Area', required: true, options: ['Up to 1,500 sq ft', 'Up to 2,500 sq ft', '3,500+ sq ft / Mesh'] },
  ],
  tablets: [
    { key: 'os', label: 'Platform', required: true, options: ['iPadOS', 'Android', 'Windows'] },
    { key: 'ram', label: 'RAM', required: true, options: ['4 GB', '6 GB', '8 GB', '16 GB'] },
    { key: 'storage', label: 'Storage', required: true, options: ['64 GB', '128 GB', '256 GB', '512 GB', '1 TB'] },
    { key: 'screenSize', label: 'Screen Size', required: true, options: ['8.3"', '10.9"', '11"', '12.9"', '13"'] },
    { key: 'connectivity', label: 'Connectivity', required: true, options: ['Wi-Fi Only', 'Wi-Fi + 4G/5G'] },
  ],
  keyboards: [
    { key: 'layout', label: 'Layout Size', required: true, options: ['Full Size (100%)', 'TKL (80%)', '75%', '60% / 65%'] },
    { key: 'switchType', label: 'Switch Type', required: true, options: ['Linear (Red)', 'Tactile (Brown)', 'Clicky (Blue)', 'Scissor / Low-Profile'] },
    { key: 'connectivity', label: 'Connection', required: true, options: ['Wired USB-C', 'Wireless 2.4GHz + BT', 'Tri-Mode (Wired/2.4G/BT)'] },
    { key: 'backlight', label: 'Backlight', required: true, options: ['RGB', 'White LED', 'None'] },
  ],
  headphones: [
    { key: 'style', label: 'Form Factor', required: true, options: ['Over-Ear Studio', 'Over-Ear Wireless', 'On-Ear Headset', 'In-Ear Monitor'] },
    { key: 'connectivity', label: 'Connection', required: true, options: ['Bluetooth + 3.5mm', 'Wired 3.5mm / 6.35mm', 'USB-C / 2.4GHz Dongle'] },
    { key: 'anc', label: 'Noise Cancelling', required: true, options: ['Active ANC', 'Passive Isolation', 'Open-Back'] },
    { key: 'mic', label: 'Microphone', required: true, options: ['Boom Mic', 'Built-in Mic', 'No Mic (Studio)'] },
  ],
  webcams: [
    { key: 'resolution', label: 'Video Resolution', required: true, options: ['1080p Full HD', '1440p QHD', '4K Ultra HD'] },
    { key: 'frameRate', label: 'Frame Rate', required: true, options: ['30 fps', '60 fps'] },
    { key: 'connectivity', label: 'Connection', required: true, options: ['USB-A', 'USB-C'] },
    { key: 'autofocus', label: 'Focus & Lighting', required: true, options: ['Autofocus', 'Autofocus + Ring Light', 'Fixed Focus'] },
  ],
  ups_power: [
    { key: 'capacity', label: 'Capacity (VA)', required: true, options: ['600 VA', '1000 VA', '1500 VA', '2000 VA', '3000+ VA'] },
    { key: 'wattage', label: 'Output Power', required: true, options: ['360 W', '600 W', '900 W', '1200+ W'] },
    { key: 'outlets', label: 'Battery Outlets', required: true, options: ['2–3 Outlets', '4–6 Outlets', '8+ Outlets'] },
    { key: 'waveType', label: 'Waveform', required: true, options: ['Pure Sine Wave', 'Simulated Sine Wave'] },
  ],
  vr_headsets: [
    { key: 'platform', label: 'Platform', required: true, options: ['Standalone (Meta Quest)', 'PCVR (DisplayPort/USB)', 'PlayStation VR2'] },
    { key: 'storage', label: 'Storage', required: true, options: ['128 GB', '256 GB', '512 GB', 'PC Tethered'] },
    { key: 'resolution', label: 'Display / Eye', required: true, options: ['2K per eye', '4K+ per eye'] },
    { key: 'refreshRate', label: 'Refresh Rate', required: true, options: ['90 Hz', '120 Hz'] },
  ],
};

/** Adds every other choice the reference data knows for the same field. */
function widen(set: string, field: CategorySpecField): CategorySpecField {
  const known = EQUIPMENT.flatMap((c) => c.types)
    .find((kind) => kind.id === set)
    ?.fields.find((f) => f.key === field.key);
  if (!known) return field;
  const options = new Map<string, string>();
  for (const option of [...known.options, ...field.options]) options.set(option.toLowerCase(), option);
  for (const option of field.options) options.set(option.toLowerCase(), option);
  return { ...field, options: [...options.values()], ...(known.byBrand ? { byBrand: known.byBrand } : {}) };
}

export const CATEGORY_SPECS = Object.fromEntries(
  Object.entries(BASE_SPECS).map(([set, fields]) => [set, fields.map((field) => widen(set, field))]),
) as unknown as Record<ProductCategory, readonly CategorySpecField[]>;

export function getCategorySpecs(category: GearCategory | null | undefined): readonly CategorySpecField[] {
  if (!category) return [];
  if (category in CATEGORY_SPECS) return CATEGORY_SPECS[category as ProductCategory];
  // Broad categories hold several kinds of thing, so no one set of specs fits.
  return [];
}

/**
 * Validates that every required spec for the given category is present and
 * matches one of the fixed allowed options (no arbitrary plain text).
 */
export function validateCategorySpecs(
  category: GearCategory,
  specs: Record<string, string>,
): Record<string, string> {
  const fields = getCategorySpecs(category);
  const errors: Record<string, string> = {};
  for (const field of fields) {
    const val = (specs[field.key] ?? '').trim();
    if (field.required && !val) {
      errors[field.key] = `Select ${field.label}`;
    } else if (val && !field.options.includes(val)) {
      errors[field.key] = `Choose a valid ${field.label} option`;
    }
  }
  return errors;
}
