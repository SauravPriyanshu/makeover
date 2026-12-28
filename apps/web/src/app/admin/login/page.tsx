import { AdminLoginForm } from '@/components/admin/AdminLoginForm';

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolved = await searchParams;
  const rawNext = resolved.next;
  const nextParam = Array.isArray(rawNext) ? rawNext[0] : rawNext;

  return <AdminLoginForm nextParam={nextParam} />;
}
