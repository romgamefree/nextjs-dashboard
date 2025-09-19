import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const games = await prisma.game.findMany({
    include: { categories: true },
    orderBy: { createdAt: 'desc' }
  });
  return NextResponse.json({ games });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const {
    title,
    description,
    price,
    categoryIds,
    imageUrl,
    info,
    gameLink,
    isHot,
    isTrend,
    howToPlay,
    controls,
    tips,
    developer,
    releasedAt,
    technology,
    platforms,
    features,
    faq,
    gameplayVideoUrl,
    slug,
    seoTitle,
    seoDescription,
    seoKeywords,
    ogImageUrl,
    canonicalUrl
  } = body ?? {};
  if (!title || !slug)
    return NextResponse.json(
      { error: 'title and slug required' },
      { status: 400 }
    );
  const game = await prisma.game.create({
    data: {
      title,
      description,
      price,
      imageUrl,
      info,
      gameLink,
      isHot: !!isHot,
      isTrend: !!isTrend,
      howToPlay,
      controls,
      tips,
      developer,
      releasedAt: releasedAt ? new Date(releasedAt) : undefined,
      technology,
      platforms,
      features,
      faq,
      gameplayVideoUrl,
      slug,
      seoTitle,
      seoDescription,
      seoKeywords,
      ogImageUrl,
      canonicalUrl,
      categories: categoryIds?.length
        ? { connect: categoryIds.map((id: string) => ({ id })) }
        : undefined
    }
  });
  return NextResponse.json({ game }, { status: 201 });
}
