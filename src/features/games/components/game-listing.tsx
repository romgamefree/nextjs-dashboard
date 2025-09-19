import { searchParamsCache } from '@/lib/searchparams';
import { prisma } from '@/lib/prisma';
import { GameTable } from './game-tables';
import { columns, type GameRow } from './game-tables/columns';

type GameListingPage = {};

export default async function GameListingPage({}: GameListingPage) {
  const page = Number(searchParamsCache.get('page') ?? 1);
  const search = searchParamsCache.get('name') as string | undefined;
  const pageLimit = Number(searchParamsCache.get('perPage') ?? 10);
  const categoryParam = searchParamsCache.get('category') as
    | string
    | string[]
    | undefined;
  const categoryIds = Array.isArray(categoryParam)
    ? categoryParam
    : categoryParam
      ? [categoryParam]
      : undefined;

  const where = {
    AND: [
      search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' as const } },
              {
                description: { contains: search, mode: 'insensitive' as const }
              }
            ]
          }
        : {},
      categoryIds && categoryIds.length
        ? { categories: { some: { id: { in: categoryIds } } } }
        : {}
    ]
  };

  const [totalGames, games] = await Promise.all([
    prisma.game.count({ where }),
    prisma.game.findMany({
      where,
      include: { categories: true },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageLimit,
      take: pageLimit
    })
  ]);

  const rows: GameRow[] = games.map((g) => ({
    id: g.id,
    imageUrl: g.imageUrl ?? '',
    title: g.title,
    categories: g.categories.map((c) => c.name).join(', '),
    price: g.price ? Number(g.price) : 0,
    description: g.description ?? ''
  }));

  return <GameTable data={rows} totalItems={totalGames} columns={columns} />;
}
