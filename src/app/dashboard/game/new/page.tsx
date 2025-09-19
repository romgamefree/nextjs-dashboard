import PageContainer from '@/components/layout/page-container';
import { Separator } from '@/components/ui/separator';
import GameForm from '@/features/games/components/game-form';

export const metadata = {
  title: 'Create Game'
};

export default function Page() {
  return (
    <PageContainer scrollable>
      <div className='flex flex-1 flex-col space-y-4'>
        <Separator />
        <GameForm initialData={null} pageTitle='New Game' />
      </div>
    </PageContainer>
  );
}
