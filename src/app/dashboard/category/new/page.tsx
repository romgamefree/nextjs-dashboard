import PageContainer from '@/components/layout/page-container';
import { Separator } from '@/components/ui/separator';
import CategoryForm from '@/features/categories/components/category-form';

export const metadata = {
  title: 'Create Category'
};

export default function Page() {
  return (
    <PageContainer scrollable>
      <div className='flex flex-1 flex-col space-y-4'>
        <Separator />
        <CategoryForm initialData={null} pageTitle='New Category' />
      </div>
    </PageContainer>
  );
}
