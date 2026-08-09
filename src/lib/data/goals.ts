import { createClient } from '@/lib/supabase/server';
import type { Goal, GoalContribution } from '@/lib/database.types';

export type GoalWithContributions = Goal & { contributions: GoalContribution[] };

export async function getGoalsWithContributions(householdId: string): Promise<GoalWithContributions[]> {
    const supabase = createClient();
    const { data: goals } = await supabase
        .from('goals')
        .select('*')
        .eq('household_id', householdId)
        .order('created_at');
    if (!goals || goals.length === 0) return [];

    const { data: contributions } = await supabase
        .from('goal_contributions')
        .select('*')
        .in('goal_id', goals.map((g) => g.id))
        .order('date', { ascending: false });

    return goals.map((g) => ({
        ...g,
        contributions: (contributions ?? []).filter((c) => c.goal_id === g.id),
    }));
}