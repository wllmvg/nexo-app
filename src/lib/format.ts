import type { Profile } from '@/lib/database.types';

// Equivalente a fmt() del prototipo, pero parametrizado por perfil en vez de
// leer un `state` global — cada Server/Client Component recibe explícitamente
// con qué perfil formatear (más trazable, más fácil de testear).
export function formatCurrency(amount: number, profile: Pick<Profile, 'currency_symbol' | 'currency_decimals'>) {
  const { currency_symbol: symbol, currency_decimals: decimals } = profile;
  const sign = amount < 0 ? `-${symbol}` : symbol;
  return sign + Math.abs(amount).toLocaleString('es', {
    // El locale 'es' omite el separador en números de 4 cifras (9000);
    // 'always' lo fuerza (9.000) para que todos los montos se lean igual.
    useGrouping: 'always',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}
