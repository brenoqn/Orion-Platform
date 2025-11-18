export function sanitizeCNPJ(input: string): string {
  return (input || '').replace(/\D+/g, '');
}

export function isValidCNPJ(cnpj: string): boolean {
  const sanitized = sanitizeCNPJ(cnpj);
  if (!sanitized || sanitized.length !== 14) return false;

  // Rejeita sequências repetidas
  if (/^(\d)\1{13}$/.test(sanitized)) return false;

  const calcDigit = (base: string, factors: number[]) => {
    const sum = base
      .split('')
      .map((n, i) => parseInt(n, 10) * factors[i])
      .reduce((a, b) => a + b, 0);
    const mod = sum % 11;
    const digit = mod < 2 ? 0 : 11 - mod;
    return String(digit);
  };

  const base12 = sanitized.slice(0, 12);
  const d1 = calcDigit(base12, [5,4,3,2,9,8,7,6,5,4,3,2]);
  const base13 = base12 + d1;
  const d2 = calcDigit(base13, [6,5,4,3,2,9,8,7,6,5,4,3,2]);

  return sanitized.endsWith(d1 + d2);
}