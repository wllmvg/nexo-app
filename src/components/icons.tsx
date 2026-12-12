// Set de iconos de línea (stroke, 24x24) que reemplaza los emojis de chrome
// de la UI (nav, botones, badges) y los pickers de ícono de cuenta/avatar de
// perfil (ver EmojiOrIcon más abajo). Los emojis de categoría en
// lib/categories.ts siguen siendo emoji real - no hay picker para esos, son
// una taxonomía fija.
import type { ComponentType, SVGProps } from 'react';
import { TRANSFER_CATEGORY } from '@/lib/categories';

type IconProps = SVGProps<SVGSVGElement>;

function Svg({ children, ...props }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
            {...props}
        >
            {children}
        </svg>
    );
}

export function XIcon(props: IconProps) {
    return <Svg {...props}><path d="M18 6 6 18M6 6l12 12" /></Svg>;
}

export function PlusIcon(props: IconProps) {
    return <Svg {...props}><path d="M12 5v14M5 12h14" /></Svg>;
}

export function MinusIcon(props: IconProps) {
    return <Svg {...props}><path d="M5 12h14" /></Svg>;
}

export function GripIcon(props: IconProps) {
    return <Svg {...props}><circle cx="9" cy="6" r="1" /><circle cx="15" cy="6" r="1" /><circle cx="9" cy="12" r="1" /><circle cx="15" cy="12" r="1" /><circle cx="9" cy="18" r="1" /><circle cx="15" cy="18" r="1" /></Svg>;
}

export function LayoutGridIcon(props: IconProps) {
    return <Svg {...props}><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></Svg>;
}

export function MicIcon(props: IconProps) {
    return <Svg {...props}><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></Svg>;
}

export function PencilIcon(props: IconProps) {
    return <Svg {...props}><path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" /></Svg>;
}

export function MoreIcon(props: IconProps) {
    return <Svg {...props}><circle cx="12" cy="5" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="12" cy="19" r="1" /></Svg>;
}

export function CheckIcon(props: IconProps) {
    return <Svg {...props}><path d="M20 6 9 17l-5-5" /></Svg>;
}

export function ChevronLeftIcon(props: IconProps) {
    return <Svg {...props}><path d="m15 18-6-6 6-6" /></Svg>;
}

export function ChevronRightIcon(props: IconProps) {
    return <Svg {...props}><path d="m9 18 6-6-6-6" /></Svg>;
}

export function Undo2Icon(props: IconProps) {
    return <Svg {...props}><path d="M9 14 4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" /></Svg>;
}

export function ArrowLeftRightIcon(props: IconProps) {
    return <Svg {...props}><path d="m17 3 4 4-4 4" /><path d="M3 7h18" /><path d="m7 21-4-4 4-4" /><path d="M21 17H3" /></Svg>;
}

export function RotateCcwIcon(props: IconProps) {
    return <Svg {...props}><path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5" /></Svg>;
}

export function BellIcon(props: IconProps) {
    return <Svg {...props}><path d="M6 8a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6" /><path d="M10 20a2 2 0 0 0 4 0" /></Svg>;
}

export function AlertTriangleIcon(props: IconProps) {
    return <Svg {...props}><path d="M10.3 3.9 1.8 18a1.8 1.8 0 0 0 1.5 2.7h17.4A1.8 1.8 0 0 0 22.2 18L13.7 3.9a1.8 1.8 0 0 0-3.4 0Z" /><path d="M12 9v4" /><path d="M12 17h.01" /></Svg>;
}

export function AlertCircleIcon(props: IconProps) {
    return <Svg {...props}><circle cx={12} cy={12} r={10} /><path d="M12 8v4" /><path d="M12 16h.01" /></Svg>;
}

export function ClockIcon(props: IconProps) {
    return <Svg {...props}><circle cx={12} cy={12} r={10} /><path d="M12 6v6l4 2" /></Svg>;
}

export function CalendarIcon(props: IconProps) {
    return <Svg {...props}><rect x={3} y={4} width={18} height={18} rx={2} /><path d="M16 2v4M8 2v4M3 10h18" /></Svg>;
}

export function EyeIcon(props: IconProps) {
    return <Svg {...props}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" /><circle cx={12} cy={12} r={3} /></Svg>;
}

export function EyeOffIcon(props: IconProps) {
    return (
        <Svg {...props}>
            <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a20.3 20.3 0 0 1 5.06-6.06M9.9 4.24A10.6 10.6 0 0 1 12 4c7 0 11 8 11 8a20.4 20.4 0 0 1-2.16 3.19M14.12 14.12a3 3 0 1 1-4.24-4.24" />
            <path d="M1 1l22 22" />
        </Svg>
    );
}

export function HomeIcon(props: IconProps) {
    return <Svg {...props}><path d="m3 11 9-8 9 8" /><path d="M5 10v10h14V10" /></Svg>;
}

export function LandmarkIcon(props: IconProps) {
    return <Svg {...props}><path d="M3 21h18" /><path d="M4 10h16" /><path d="M12 2 3 8h18Z" /><path d="M6 10v8M10 10v8M14 10v8M18 10v8" /></Svg>;
}

export function CreditCardIcon(props: IconProps) {
    return <Svg {...props}><rect x={2} y={5} width={20} height={14} rx={2} /><path d="M2 10h20" /></Svg>;
}

export function TargetIcon(props: IconProps) {
    return <Svg {...props}><circle cx={12} cy={12} r={9} /><circle cx={12} cy={12} r={5} /><circle cx={12} cy={12} r={1} /></Svg>;
}

export function PiggyBankIcon(props: IconProps) {
    return (
        <Svg {...props}>
            <path d="M13 5c-4.4 0-8 2.9-8 6.5S6 15 6 15v3a1 1 0 0 0 1 1h2v-2h4v2h2a1 1 0 0 0 1-1v-2c1.2-.9 2-2.2 2-3.7 0-.6-.1-1.2-.4-1.7L20 9l-2 .3c-1.2-2-3-3.3-5-3.3Z" />
            <circle cx={16.5} cy={11.5} r={0.5} fill="currentColor" />
            <path d="M8 11H6" />
        </Svg>
    );
}

export function RepeatIcon(props: IconProps) {
    return <Svg {...props}><path d="m17 2 4 4-4 4" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><path d="m7 22-4-4 4-4" /><path d="M21 13v2a4 4 0 0 1-4 4H3" /></Svg>;
}

export function FlagIcon(props: IconProps) {
    return <Svg {...props}><path d="M4 22V4" /><path d="M4 4h14l-2.5 4L18 12H4" /></Svg>;
}

export function HeartIcon(props: IconProps) {
    return <Svg {...props}><path d="M19.5 12.6 12 20l-7.5-7.4a4.8 4.8 0 0 1 7.5-6 4.8 4.8 0 0 1 7.5 6Z" /></Svg>;
}

export function UsersIcon(props: IconProps) {
    return <Svg {...props}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx={9} cy={7} r={4} /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></Svg>;
}

export function BarChartIcon(props: IconProps) {
    return <Svg {...props}><path d="M3 3v18h18" /><path d="M8 17V11" /><path d="M13 17V7" /><path d="M18 17v-4" /></Svg>;
}

export function TrendingUpIcon(props: IconProps) {
    return <Svg {...props}><path d="m3 17 6-6 4 4 7-8" /><path d="M17 6h4v4" /></Svg>;
}

export function SettingsIcon(props: IconProps) {
    return (
        <Svg {...props}>
            <circle cx={12} cy={12} r={3} />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
        </Svg>
    );
}

export function ReceiptIcon(props: IconProps) {
    return <Svg {...props}><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z" /><path d="M8 8h8M8 12h8M8 16h5" /></Svg>;
}

// ---- picker de cuenta ----

export function BanknoteIcon(props: IconProps) {
    return <Svg {...props}><rect x={2} y={6} width={20} height={12} rx={2} /><circle cx={12} cy={12} r={3} /><path d="M6 12h.01M18 12h.01" /></Svg>;
}

export function CoinsIcon(props: IconProps) {
    return <Svg {...props}><circle cx={9} cy={9} r={6} /><path d="M14.5 8a6 6 0 1 1 0 10.8" /><path d="M9 6.5v5M6.5 9h5" /></Svg>;
}

export function WalletIcon(props: IconProps) {
    return <Svg {...props}><path d="M20 7H6a2 2 0 0 1 0-4h11a1 1 0 0 1 1 1v3Z" /><path d="M4 7h16v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7Z" /><circle cx={16} cy={13} r={1.5} /></Svg>;
}

export function ATMIcon(props: IconProps) {
    return <Svg {...props}><rect x={3} y={4} width={18} height={14} rx={2} /><rect x={7} y={8} width={10} height={5} rx={0.5} /><path d="M7 21h10" /></Svg>;
}

export function BriefcaseIcon(props: IconProps) {
    return <Svg {...props}><rect x={2} y={7} width={20} height={13} rx={2} /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M2 13h20" /></Svg>;
}

export function CarIcon(props: IconProps) {
    return <Svg {...props}><path d="M5 17H3v-4l2.5-5A2 2 0 0 1 7.3 7h9.4a2 2 0 0 1 1.8 1.1L21 13v4h-2" /><circle cx={7} cy={17} r={2} /><circle cx={17} cy={17} r={2} /><path d="M9 17h6" /></Svg>;
}

export function PlaneIcon(props: IconProps) {
    return <Svg {...props}><path d="M2 12h20" /><path d="M12 2c1.5 3 2 7 2 10s-.5 7-2 10c-1.5-3-2-7-2-10s.5-7 2-10Z" /></Svg>;
}

export function GraduationCapIcon(props: IconProps) {
    return <Svg {...props}><path d="M2 9 12 5l10 4-10 4L2 9Z" /><path d="M6 11v5c0 1 2.5 2.5 6 2.5s6-1.5 6-2.5v-5" /></Svg>;
}

// ---- picker de avatar de perfil ----

export function UserIcon(props: IconProps) {
    return <Svg {...props}><circle cx={12} cy={8} r={4} /><path d="M4 21c0-4 4-6.5 8-6.5s8 2.5 8 6.5" /></Svg>;
}

export function StarIcon(props: IconProps) {
    return <Svg {...props}><path d="m12 2 2.9 6.3 6.9.7-5.2 4.7 1.5 6.8L12 17l-6.1 3.5 1.5-6.8-5.2-4.7 6.9-.7Z" /></Svg>;
}

export function SunIcon(props: IconProps) {
    return (
        <Svg {...props}>
            <circle cx={12} cy={12} r={4} />
            <path d="M12 2v2M12 20v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2 12h2M20 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" />
        </Svg>
    );
}

export function MoonIcon(props: IconProps) {
    return <Svg {...props}><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z" /></Svg>;
}

export function CatIcon(props: IconProps) {
    return <Svg {...props}><path d="M5 4 8 9h8l3-5-3 2-4-2-4 2Z" /><path d="M8 9a5 5 0 0 0-1 3c0 3.3 2.7 6 5 6s5-2.7 5-6a5 5 0 0 0-1-3" /><path d="M9.5 14h.01M14.5 14h.01" /></Svg>;
}

export function DogIcon(props: IconProps) {
    return <Svg {...props}><path d="M5 6c-1.5 0-2.5 1.5-2 4l1 4" /><path d="M19 6c1.5 0 2.5 1.5 2 4l-1 4" /><path d="M6 9c0-3 2.5-5 6-5s6 2 6 5c0 4-2 8-6 8s-6-4-6-8Z" /><path d="M10 11h.01M14 11h.01" /><path d="M11 14h2" /></Svg>;
}

export function CoffeeIcon(props: IconProps) {
    return <Svg {...props}><path d="M4 9h13v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V9Z" /><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17" /><path d="M7 2c0 1-1 1-1 2s1 1 1 2M11 2c0 1-1 1-1 2s1 1 1 2" /></Svg>;
}

export function CloverIcon(props: IconProps) {
    return (
        <Svg {...props}>
            <path d="M12 12c0-2.5-2-4.5-4.5-4.5S3 9.5 3 12s2 4.5 4.5 4.5S12 14.5 12 12Z" />
            <path d="M12 12c0-2.5 2-4.5 4.5-4.5S21 9.5 21 12s-2 4.5-4.5 4.5S12 14.5 12 12Z" />
            <path d="M12 12c-2.5 0-4.5-2-4.5-4.5S9.5 3 12 3s4.5 2 4.5 4.5S14.5 12 12 12Z" />
            <path d="M12 12v9" />
        </Svg>
    );
}

export function SparklesIcon(props: IconProps) {
    return <Svg {...props}><path d="M12 3v4M12 17v4M3 12h4M17 12h4" /><path d="m7 7 1.5 1.5M15.5 15.5 17 17M7 17l1.5-1.5M15.5 8.5 17 7" /></Svg>;
}

export const AVATAR_ICON_MAP: Record<string, ComponentType<IconProps>> = {
    '👤': UserIcon, '❤️': HeartIcon, '⭐': StarIcon, '🌟': SparklesIcon,
    '☀️': SunIcon, '🌙': MoonIcon, '🐱': CatIcon, '🐶': DogIcon, '🍀': CloverIcon, '☕': CoffeeIcon,
};

export const ACCOUNT_ICON_MAP: Record<string, ComponentType<IconProps>> = {
    '💵': BanknoteIcon, '🏦': LandmarkIcon, '💳': CreditCardIcon, '💰': WalletIcon,
    '🪙': CoinsIcon, '🏧': ATMIcon, '💼': BriefcaseIcon, '🐷': PiggyBankIcon,
    '🏠': HomeIcon, '🚗': CarIcon, '✈️': PlaneIcon, '🎓': GraduationCapIcon,
};

// ---- categorías (lib/categories.ts) ----

export function UtensilsIcon(props: IconProps) {
    return <Svg {...props}><path d="M6 2v7a2 2 0 0 0 4 0V2M8 2v20M17 2c-1.5 0-3 1.8-3 5s1.5 5 3 5v10" /></Svg>;
}

export function FilmIcon(props: IconProps) {
    return <Svg {...props}><rect x={3} y={4} width={18} height={16} rx={1} /><path d="M3 9h18M3 15h18M9 4v16M15 4v16" /></Svg>;
}

export function PillIcon(props: IconProps) {
    return <Svg {...props}><rect x={4.5} y={4.5} width={15} height={15} rx={7.5} transform="rotate(45 12 12)" /><path d="m8.5 15.5 7-7" /></Svg>;
}

export function ShoppingBagIcon(props: IconProps) {
    return <Svg {...props}><path d="M6 8h12l1 13H5L6 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></Svg>;
}

export function LaptopIcon(props: IconProps) {
    return <Svg {...props}><rect x={4} y={4} width={16} height={11} rx={1} /><path d="M2 19h20" /></Svg>;
}

export function GiftIcon(props: IconProps) {
    return <Svg {...props}><rect x={3} y={9} width={18} height={12} rx={1} /><path d="M3 9v0M12 9v12M3 9h18" /><path d="M12 9c-2-3-6-4-6-1.5S9 9 12 9c3 0 6-1 6-3.5S14 6 12 9Z" /></Svg>;
}

export const CATEGORY_ICON_MAP: Record<string, ComponentType<IconProps>> = {
    Comida: UtensilsIcon,
    Transporte: CarIcon,
    Vivienda: HomeIcon,
    Entretenimiento: FilmIcon,
    Salud: PillIcon,
    Suscripciones: RepeatIcon,
    Compras: ShoppingBagIcon,
    Deudas: ReceiptIcon,
    Otro: SparklesIcon,
    Sueldo: BanknoteIcon,
    Freelance: LaptopIcon,
    Regalo: GiftIcon,
    'Otro ingreso': WalletIcon,
    [TRANSFER_CATEGORY]: ArrowLeftRightIcon,
};

// ---- helper para pickers: valor guardado puede ser un emoji mapeado (se
// muestra como ícono SVG) o cualquier otro texto/emoji legado sin mapear
// (se muestra tal cual) - así ningún dato existente en la base se rompe. ----

export function EmojiOrIcon({
    value,
    map,
    className,
}: {
    value: string;
    map: Record<string, ComponentType<IconProps>>;
    className?: string;
}) {
    const Icon = map[value];
    if (Icon) return <Icon className={className} />;
    // Una categoría propia es texto: se muestra un punto, no su nombre repetido.
    return <span className={className}>{value.length > 4 ? '•' : value}</span>;
}

// ---- logomark de Nexo - reemplaza el mark genérico en login/signup/portada.
// A color propio (degradados azul/verde), no es un ícono de línea de un solo
// tono como el resto: no pasa por Svg/currentColor. ----
export function NexoMarkIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <svg viewBox="0 0 48 48" className="h-10 w-10" {...props}>
            <defs>
                <linearGradient id="nexoBlue" x1="15" y1="13" x2="15" y2="33" gradientUnits="userSpaceOnUse">
                    <stop offset="0" stopColor="#4E9BFA" />
                    <stop offset="1" stopColor="#1D4FD8" />
                </linearGradient>
                <linearGradient id="nexoDiag" x1="15" y1="13" x2="34" y2="35" gradientUnits="userSpaceOnUse">
                    <stop offset="0" stopColor="#2F6FEB" />
                    <stop offset="1" stopColor="#14C99A" />
                </linearGradient>
                <linearGradient id="nexoDot" x1="29" y1="8" x2="43" y2="22" gradientUnits="userSpaceOnUse">
                    <stop offset="0" stopColor="#34E0B0" />
                    <stop offset="1" stopColor="#0FBF8F" />
                </linearGradient>
            </defs>
            <rect x={2} y={2} width={44} height={44} rx={12} fill="#fff" />
            <line x1={15} y1={13} x2={15} y2={33} stroke="url(#nexoBlue)" strokeWidth={8} strokeLinecap="round" />
            <line x1={15} y1={13} x2={34} y2={35} stroke="url(#nexoDiag)" strokeWidth={8} strokeLinecap="round" />
            <circle cx={36} cy={15} r={7} fill="url(#nexoDot)" />
        </svg>
    );
}
