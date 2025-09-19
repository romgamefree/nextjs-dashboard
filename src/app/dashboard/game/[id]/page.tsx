import PageContainer from '@/components/layout/page-container';
import { Separator } from '@/components/ui/separator';
import GameForm from '@/features/games/components/game-form';
import { prisma } from '@/lib/prisma';

export default async function Page({ params }: { params: { id: string } }) {
  const game = await prisma.game.findUnique({
    where: { id: params.id },
    include: { categories: true }
  });
  return (
    <PageContainer scrollable>
      <div className='flex flex-1 flex-col space-y-4'>
        <Separator />
        <GameForm
          initialData={
            game
              ? {
                  id: game.id,
                  title: game.title,
                  slug: game.slug,
                  description: game.description,
                  imageUrl: game.imageUrl
                }
              : null
          }
          pageTitle={game ? 'Edit Game' : 'Game not found'}
        />
      </div>
    </PageContainer>
  );
}
