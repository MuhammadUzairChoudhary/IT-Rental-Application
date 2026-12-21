const SPEC_LABELS: Record<string, string> = {
  ram: 'RAM',
  storage: 'Storage',
  cpu: 'Processor',
  gpu: 'Graphics',
  screenSize: 'Screen',
  os: 'Operating system',
  batteryHealth: 'Battery health',
  ports: 'Ports',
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
