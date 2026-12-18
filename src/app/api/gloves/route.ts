import { NextResponse } from 'next/server';
import { parseGloveAnswer, saveGloveAnswer } from '@/lib/member-gloves';

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'bad_request' }, { status: 400 });
  }

  const answer = parseGloveAnswer(body);
  if (typeof answer === 'string') {
    return NextResponse.json({ ok: false, error: answer }, { status: answer === 'not_member' ? 403 : 400 });
  }

  if (!(await saveGloveAnswer(answer))) {
    return NextResponse.json({ ok: false, error: 'save_failed' }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
