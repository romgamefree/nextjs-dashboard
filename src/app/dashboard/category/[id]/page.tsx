import PageContainer from '@/components/layout/page-container';
import { Separator } from '@/components/ui/separator';
import CategoryForm from '@/features/categories/components/category-form';
import { prisma } from '@/lib/prisma';

export default async function Page({ params }: { params: { id: string } }) {
  const category = await prisma.category.findUnique({
    where: { id: params.id }
  });
  return (
    <PageContainer scrollable>
      <div className='flex flex-1 flex-col space-y-4'>
        <Separator />
        <CategoryForm
          initialData={
            category
              ? {
                  id: category.id,
                  name: category.name,
                  slug: category.slug,
                  description: category.description ?? ''
                }
              : null
          }
          pageTitle={category ? 'Edit Category' : 'Category not found'}
        />
      </div>
    </PageContainer>
  );
}
