import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { getPipeline, getMeta } from '@/lib/data';
import PortalClient from '@/components/PortalClient';

export default async function Home() {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }

  const deals = getPipeline();
  const meta = getMeta();

  return <PortalClient deals={deals} meta={meta} viewer={session.email} />;
}
