import { NextResponse } from 'next/server';

export async function GET() {
  // This placeholder prevents 404s until a real .pkpass is built.
  const message = `
  This is a placeholder for your Career Tap Apple Wallet pass.
  When you enroll in the Apple Developer Program, this endpoint will
  deliver a signed .pkpass file that users can actually add to Wallet.
  `;

  return new NextResponse(message, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Disposition': 'inline; filename="CareerTapPass.txt"',
    },
  });
}
