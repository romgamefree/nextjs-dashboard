import PageContainer from '@/components/layout/page-container';
import { Separator } from '@/components/ui/separator';
import ImagesPageClient from '@/features/images/components/images-page';

export const metadata = {
  title: 'Dashboard: Images'
};

export default function Page() {
  return (
    <PageContainer scrollable>
      <div className='flex w-full flex-1 flex-col space-y-4'>
        <Separator />
        <ImagesPageClient />
      </div>
    </PageContainer>
  );
}
