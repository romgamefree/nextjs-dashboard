import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params;
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category)
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ category });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params;
  const body = await req.json();
  const {
    name,
    slug,
    description,
    seoTitle,
    seoDescription,
    seoKeywords,
    ogImageUrl,
    canonicalUrl
  } = body ?? {};
  const category = await prisma.category.update({
    where: { id },
    data: {
      name,
      slug,
      description,
      seoTitle,
      seoDescription,
      seoKeywords,
      ogImageUrl,
      canonicalUrl
    }
  });
  return NextResponse.json({ category });
}
