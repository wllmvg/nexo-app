// Taxonomía de categorías — portada del prototipo. Separada en gasto/ingreso
// a propósito: no tiene sentido categorizar un ingreso como "Comida", ni
// presupuestar un ingreso.
export const EXPENSE_CATEGORIES: Record<string, string[]> = {
    Comida: ['Supermercado', 'Restaurantes', 'Café', 'Domicilios'],
    Transporte: ['Combustible', 'Transporte público', 'Taxi / App', 'Mantenimiento'],
    Vivienda: ['Arriendo', 'Servicios públicos', 'Internet', 'Mantenimiento'],
    Entretenimiento: ['Cine', 'Streaming', 'Salidas', 'Hobbies'],
    Salud: ['Consulta médica', 'Medicamentos', 'Seguro'],
    Suscripciones: ['Streaming', 'Software', 'Otras'],
    Compras: ['Ropa', 'Tecnología', 'Hogar'],
    Deudas: ['Cuota', 'Abono extra'],
    Otro: ['General'],
};

export const INCOME_CATEGORIES: Record<string, string[]> = {
    Sueldo: ['Sueldo', 'Bono'],
    Freelance: ['Proyecto', 'Consultoría'],
    Regalo: ['Regalo'],
    'Otro ingreso': ['Reembolso', 'Venta', 'Otro'],
};

export const ALL_CATEGORIES: Record<string, string[]> = { ...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES };

export function categoriesForType(type: 'gasto' | 'ingreso'): Record<string, string[]> {
    return type === 'ingreso' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}

// Categoría reservada para las dos patas (gasto+ingreso) que genera una
// transferencia entre cuentas propias — a propósito NO vive en
// EXPENSE_CATEGORIES/INCOME_CATEGORIES (no debe poder elegirse a mano en un
// movimiento normal ni aparecer como opción de presupuesto). Se usa también
// para excluir transferencias de los totales de ingresos/gastos del período
// (dashboard, reportes, tendencias) — mover plata entre tus cuentas no es ni
// ingreso ni gasto real.
export const TRANSFER_CATEGORY = 'Transferencia';

// Paleta corta para el selector de color al crear una cuenta.
export const ACCOUNT_COLORS = [
    '#ef93c4', '#8b9ef0', '#57b98c', '#caa25d', '#d8d0bd', '#c98a8a', '#dd6fa8', '#9ecca7',
];

// Paleta corta de emojis para ícono de cuenta (equivalente simplificado del
// selector del prototipo — sin popover flotante, directo en el modal).
export const ACCOUNT_ICONS = ['💵', '🏦', '💳', '💰', '🪙', '🏧', '💼', '🐷', '🏠', '🚗', '✈️', '🎓'];