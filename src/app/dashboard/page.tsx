import { getCurrentAdmin } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function Dashboard() {
  const admin = await getCurrentAdmin();

  if (!admin) {
    return redirect('/auth/sign-in');
  } else {
    redirect('/dashboard/overview');
  }
}
