'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

// Recarga los datos de la página cuando llega un movimiento nuevo (ej. uno
// registrado por Alexa). RLS filtra el canal: solo llegan cambios propios.
export function RealtimeRefresh() {
    const router = useRouter();
    useEffect(() => {
        const supabase = createClient();
        const channel = supabase.channel('cambios');
        for (const table of ['transactions', 'loans', 'payment_reminders']) {
            channel.on('postgres_changes', { event: '*', schema: 'public', table }, () => router.refresh());
        }
        channel.subscribe();
        return () => {
            supabase.removeChannel(channel);
        };
    }, [router]);
    return null;
}
