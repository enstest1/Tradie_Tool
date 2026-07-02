import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import AdminNav from './AdminNav';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Skip auth check for the login page itself.
  const hdrs = await headers();
  const pathname = hdrs.get('x-pathname') ?? hdrs.get('x-invoke-path') ?? '';

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && !pathname.includes('/admin/login')) {
    console.log('[AdminLayout] No authenticated user — redirecting to login');
    redirect('/admin/login');
  }

  if (user) {
    console.log(`[AdminLayout] Authenticated user: ${user.email}`);
  }

  return (
    <>
      {user && <AdminNav email={user.email ?? ''} />}
      <main style={{ minHeight: '60vh' }}>{children}</main>
    </>
  );
}
