import { NextResponse } from 'next/server';

export async function GET() {
  // Simple placeholder content until you add a real signed .pkpass later
  const message = `
This is a placeholder for your Career Tap Wallet Pass.
Once you add your Apple Developer certificate, this route will return
a signed .pkpass file so users can really "Add to Wallet".
`;

  return new NextResponse(message, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Disposition': 'inline; filename="CareerTapPass.txt"',
    },
  });
}
