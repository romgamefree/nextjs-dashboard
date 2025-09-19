import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params;
  const game = await prisma.game.findUnique({
    where: { id },
    include: { categories: true }
  });
  if (!game) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ game });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params;
  const body = await req.json();
  const {
    title,
    description,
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
    canonicalUrl,
    categoryIds
  } = body ?? {};

  const data: any = {
    ...(title !== undefined && { title }),
    ...(description !== undefined && { description }),
    ...(imageUrl !== undefined && { imageUrl }),
    ...(info !== undefined && { info }),
    ...(gameLink !== undefined && { gameLink }),
    ...(isHot !== undefined && { isHot: !!isHot }),
    ...(isTrend !== undefined && { isTrend: !!isTrend }),
    ...(howToPlay !== undefined && { howToPlay }),
    ...(controls !== undefined && { controls }),
    ...(tips !== undefined && { tips }),
    ...(developer !== undefined && { developer }),
    ...(releasedAt !== undefined && {
      releasedAt: releasedAt ? new Date(releasedAt) : null
    }),
    ...(technology !== undefined && { technology }),
    ...(platforms !== undefined && { platforms }),
    ...(features !== undefined && { features }),
    ...(faq !== undefined && { faq }),
    ...(gameplayVideoUrl !== undefined && { gameplayVideoUrl }),
    ...(slug !== undefined && { slug }),
    ...(seoTitle !== undefined && { seoTitle }),
    ...(seoDescription !== undefined && { seoDescription }),
    ...(seoKeywords !== undefined && { seoKeywords }),
    ...(ogImageUrl !== undefined && { ogImageUrl }),
    ...(canonicalUrl !== undefined && { canonicalUrl })
  };

  const update = await prisma.game.update({
    where: { id },
    data: {
      ...data,
      ...(Array.isArray(categoryIds)
        ? {
            categories: { set: categoryIds.map((cid: string) => ({ id: cid })) }
          }
        : {})
    },
    include: { categories: true }
  });
  return NextResponse.json({ game: update });
}
