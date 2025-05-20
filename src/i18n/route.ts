import { NextResponse } from 'next/server';

export async function GET() {
  const locales = ['tr', 'en', 'az'];
  return NextResponse.json({ locales });
}
