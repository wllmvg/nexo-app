import type { Profile } from '@/lib/database.types';

// Equivalente a fmt() del prototipo, pero parametrizado por perfil en vez de
// leer un `state` global — cada Server/Client Component recibe explícitamente
// con qué perfil formatear (más trazable, más fácil de testear).
export function formatCurrency(amount: number, profile: Pick<Profile, 'currency_symbol' | 'currency_decimals'>) {
  const { currency_symbol: symbol, currency_decimals: decimals } = profile;
  const sign = amount < 0 ? `-${symbol}` : symbol;
  return sign + Math.abs(amount).toLocaleString('es', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}
