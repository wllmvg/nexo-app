import { redirect } from 'next/navigation';
import { getCurrentUserAndProfile } from '@/lib/data/profile';

export default async function RootPage() {
  const { user } = await getCurrentUserAndProfile();
  redirect(user ? '/dashboard' : '/login');
}
