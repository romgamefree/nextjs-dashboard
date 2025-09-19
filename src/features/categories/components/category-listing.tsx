import { searchParamsCache } from '@/lib/searchparams';
import { prisma } from '@/lib/prisma';
import { ProductTable } from './category-tables';
import { columns } from './category-tables/columns';

type ProductListingPage = {};

export default async function ProductListingPage({}: ProductListingPage) {
  // Showcasing the use of search params cache in nested RSCs
  const page = Number(searchParamsCache.get('page') ?? 1);
  const search = searchParamsCache.get('name') as string | undefined;
  const pageLimit = Number(searchParamsCache.get('perPage') ?? 10);

  const where = search
    ? {
        OR: [
          { name: { contains: search, mode: 'insensitive' as const } },
          { description: { contains: search, mode: 'insensitive' as const } }
        ]
      }
    : {};

  const [totalItems, categories] = await Promise.all([
    prisma.category.count({ where }),
    prisma.category.findMany({
      where,
      orderBy: { name: 'asc' },
      skip: (page - 1) * pageLimit,
      take: pageLimit
    })
  ]);

  const rows = categories.map((c) => ({
    id: c.id,
    name: c.name,
    description: c.description ?? ''
  }));

  return <ProductTable data={rows} totalItems={totalItems} columns={columns} />;
}
