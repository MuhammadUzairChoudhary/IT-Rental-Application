/** A wa.me link for a Pakistani number typed as 0300..., +92 300... or 92300... */
export function whatsappUrl(number: string): string {
  const digits = number.replace(/\D/g, '');
  return `https://wa.me/${digits.startsWith('0') ? `92${digits.slice(1)}` : digits}`;
}
