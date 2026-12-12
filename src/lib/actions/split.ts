'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

// En el prototipo (todo en memoria), la calculadora creaba el gasto en la
// cuenta de AMBAS personas a la vez. Acá con RLS de verdad eso no es posible
// - no puedes escribir en la cuenta de tu pareja - así que esta acción solo
// registra TU parte, en una cuenta tuya. Tu pareja hace lo mismo desde su
// propia sesión cuando le toque.
export async function createSplitTransaction(input: {
    accountId: string;
    category: string;
    description: string;
    amount: number;
}): Promise<{ error?: string }> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Tu sesión expiró. Vuelve a entrar.' };

    if (input.amount <= 0) return { error: 'El monto de tu parte debe ser mayor a cero.' };

    const { data: account } = await supabase
        .from('accounts')
        .select('id')
        .eq('id', input.accountId)
        .eq('profile_id', user.id)
        .maybeSingle();
    if (!account) return { error: 'Elige una cuenta tuya.' };

    const today = new Date();
    const date = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const time = today.toTimeString().slice(0, 5);

    const { error } = await supabase.from('transactions').insert({
        profile_id: user.id,
        account_id: input.accountId,
        type: 'gasto',
        category: input.category,
        subcategory: '',
        amount: -input.amount,
        date,
        time,
        description: `${input.description.trim() || 'Gasto compartido'} (compartido)`,
        tags: ['compartido'],
    });
    if (error) return { error: error.message };

    revalidatePath('/gastos-compartidos');
    revalidatePath('/transacciones');
    revalidatePath('/dashboard');
    revalidatePath('/cuentas');
    return {};
}