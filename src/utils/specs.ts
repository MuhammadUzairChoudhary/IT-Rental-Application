import { EQUIPMENT } from '../constants/equipment';
import { COPY } from '../constants/copy';

const SPEC_LABELS: Record<string, string> = {
  ...Object.fromEntries(EQUIPMENT.flatMap((c) => c.types).flatMap((kind) => kind.fields.map((f) => [f.key, f.label]))),
  ram: COPY.specs.plainLabels.ram,
  storage: COPY.specs.plainLabels.storage,
  cpu: COPY.specs.plainLabels.cpu,
  gpu: COPY.specs.plainLabels.gpu,
  screenSize: 'Screen',
  os: 'Operating system',
  batteryHealth: 'Battery health',
  ports: 'Ports',
  resolution: 'Resolution',
  panelType: 'Panel',
  refreshRate: 'Refresh rate',
  brightness: 'Brightness',
  throwType: 'Throw type',
  connectivity: 'Connectivity',
  printerType: 'Printer type',
  printOutput: 'Color output',
  duplex: 'Duplex',
  scannerType: 'Scanner type',
  paperSize: 'Paper size',
  sensorType: 'Sensor',
  videoResolution: 'Max video',
  lensIncluded: 'Lens',
  micType: 'Mic type',
  polarPattern: 'Polar pattern',
  useCase: 'Best for',
  wifiStandard: 'Wi-Fi',
  speedClass: 'Speed class',
  coverage: 'Coverage',
  layout: 'Layout',
  switchType: 'Switches',
  backlight: 'Backlight',
  style: 'Form factor',
  anc: 'Noise cancelling',
  mic: 'Microphone',
  frameRate: 'Frame rate',
  autofocus: 'Focus',
  capacity: 'Capacity',
  wattage: 'Output power',
  outlets: 'Outlets',
  waveType: 'Waveform',
  platform: 'Platform',
};

/** The specs a shop entered, as [label, text] pairs ready to show. */
export function specEntries(
  specifications: Record<string, string | number | boolean> | null | undefined,
): [string, string][] {
  // Blank and zero mean "does not apply" (a monitor has no RAM or battery).
  const filled = Object.entries(specifications ?? {}).filter(
    ([, value]) => value !== '' && value !== 0 && value !== false,
  );
  return filled.map(([key, value]) => [
    SPEC_LABELS[key] ?? key.replace(/([A-Z])/g, ' $1').replace(/^\w/, (c) => c.toUpperCase()),
    key === 'batteryHealth' ? `${value}%` : String(value),
  ]);
}
