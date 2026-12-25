import { NextResponse } from 'next/server';
import { oturumKapat } from '@/lib/oturum';

export async function POST() {
  await oturumKapat();
  return NextResponse.json({ success: true });
}
