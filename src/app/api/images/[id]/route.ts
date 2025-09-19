import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params;
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
  await prisma.image.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
