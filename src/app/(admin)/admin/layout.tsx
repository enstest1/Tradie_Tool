import { createClient } from '@/lib/supabase/server';
import AdminNav from './AdminNav';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <>
      {user && <AdminNav email={user.email ?? ''} />}
      <main style={{ minHeight: '60vh' }}>{children}</main>
    </>
  );
}
