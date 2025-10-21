import { NextResponse } from 'next/server';

export async function GET() {
  const vcard = `
BEGIN:VCARD
VERSION:3.0
N:Lamichhane;Aavash;;;
FN:Aavash Lamichhane
ORG:Career Tap
TITLE:Founder
EMAIL;type=INTERNET;type=WORK:aavash@careertap.app
URL:https://career-tap.vercel.app
END:VCARD
`;

  return new NextResponse(vcard, {
    headers: {

      'Content-Type': 'text/vcard; charset=utf-8',
      'Content-Disposition': 'inline; filename="CareerTapCard.vcf"',
    },
  });
}
