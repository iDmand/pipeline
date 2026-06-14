import { NextResponse } from 'next/server';
import { getAccessLog, storageMode } from '@/lib/store';

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const expected = process.env.ADMIN_PASSWORD || 'changeme-admin';
  if ((body.password || '') !== expected) {
    return NextResponse.json({ error: 'Incorrect admin password.' }, { status: 401 });
  }

  const log = await getAccessLog();
  return NextResponse.json({ log, storageMode });
}
