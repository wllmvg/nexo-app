import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';
import type { Profile } from '@/lib/database.types';

// cache() de React deduplica esta consulta dentro de la misma request — el
// layout y la página del Dashboard la piden por separado, pero solo pega
// contra Supabase una vez.
export const getCurrentUserAndProfile = cache(async () => {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { user: null, profile: null };

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  return { user, profile: profile as Profile | null };
});

// La otra persona del hogar (si ya se unió) — null si todavía estás solo.
export async function getPartnerProfile(householdId: string, myId: string) {
  const supabase = createClient();
  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('household_id', householdId)
    .neq('id', myId)
    .maybeSingle();
  return data as Profile | null;
}

export async function getHouseholdLinked(householdId: string) {
  const supabase = createClient();
  const { data } = await supabase
    .from('household_status')
    .select('linked')
    .eq('household_id', householdId)
    .maybeSingle();
  return data?.linked ?? false;
}

export async function getInviteCode(householdId: string) {
  const supabase = createClient();
  const { data } = await supabase
    .from('households')
    .select('invite_code')
    .eq('id', householdId)
    .single();
  return data?.invite_code ?? null;
}
