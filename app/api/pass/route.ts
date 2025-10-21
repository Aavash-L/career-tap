import { NextResponse } from 'next/server';

export async function GET() {
  const fileBuffer = Buffer.from('Career Tap Wallet Card placeholder');
  return new NextResponse(fileBuffer, {
    headers: {
      'Content-Type': 'application/vnd.apple.pkpass',
      'Content-Disposition': 'attachment; filename="CareerTapCard.pkpass"',
    },
  });
}
