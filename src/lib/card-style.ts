// Degradado de una tarjeta a partir de su color: siempre se oscurece para que
// el texto blanco se lea sea cual sea el color guardado (también el pastel de
// las cuentas antiguas).
export const cardGradient = (color: string) =>
    `linear-gradient(135deg, color-mix(in srgb, ${color} 70%, black), color-mix(in srgb, ${color} 35%, black))`;
