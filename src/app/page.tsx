import { getCurrentAdmin } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function Page() {
  const admin = await getCurrentAdmin();

  if (!admin) {
    return redirect('/auth/sign-in');
  } else {
    redirect('/dashboard/overview');
  }
}
