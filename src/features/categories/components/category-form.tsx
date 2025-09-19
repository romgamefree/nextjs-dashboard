'use client';

import { FormFileUpload } from '@/components/forms/form-file-upload';
import { FormInput } from '@/components/forms/form-input';
import { FormTextarea } from '@/components/forms/form-textarea';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form } from '@/components/ui/form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useRef } from 'react';
import { useForm } from 'react-hook-form';
import * as z from 'zod';

const MAX_FILE_SIZE = 5000000;
const ACCEPTED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp'
];

const formSchema = z.object({
  image: z
    .any()
    .optional()
    .refine(
      (files) => !files || files?.[0]?.size <= MAX_FILE_SIZE,
      `Max file size is 5MB.`
    )
    .refine(
      (files) =>
        !files ||
        !files?.[0]?.type ||
        ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type),
      '.jpg, .jpeg, .png and .webp files are accepted.'
    ),
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  slug: z
    .string()
    .min(2, { message: 'Slug must be at least 2 characters.' })
    .regex(/^[a-z0-9-]+$/, {
      message: 'Slug must be lowercase, numbers and dashes.'
    }),
  description: z.string().optional(),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
  seoKeywords: z.string().optional(),
  ogImageUrl: z.string().url().optional().or(z.literal('')),
  canonicalUrl: z.string().url().optional().or(z.literal(''))
});

export default function CategoryForm({
  initialData,
  pageTitle
}: {
  initialData: {
    id?: string;
    name?: string;
    slug?: string;
    description?: string | null;
  } | null;
  pageTitle: string;
}) {
  const defaultValues = {
    name: initialData?.name || '',
    slug: initialData?.slug || '',
    description: initialData?.description || '',
    seoTitle: '',
    seoDescription: '',
    seoKeywords: '',
    ogImageUrl: '',
    canonicalUrl: ''
  };

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultValues
  });

  const router = useRouter();
  const filePickerRef = useRef<HTMLInputElement | null>(null);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const isEdit = !!initialData?.id;
    const endpoint = isEdit
      ? `/api/categories/${initialData?.id}`
      : '/api/categories';
    const method = isEdit ? 'PATCH' : 'POST';
    // If user picked a local file in FormFileUpload, upload it to local storage first
    let uploadedOgImageUrl: string | undefined = values.ogImageUrl || undefined;
    const imageAny = (values as unknown as { image?: FileList | undefined })
      .image;
    if (imageAny && imageAny[0]) {
      const fd = new FormData();
      fd.append('file', imageAny[0]);
      fd.append('folder', 'categories');
      const upRes = await fetch('/api/upload', { method: 'POST', body: fd });
      const upJson = await upRes.json();
      if (upRes.ok && upJson.url) {
        uploadedOgImageUrl = upJson.url as string;
      }
    }
    await fetch(endpoint, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: values.name,
        slug: values.slug,
        description: values.description,
        seoTitle: values.seoTitle || undefined,
        seoDescription: values.seoDescription || undefined,
        seoKeywords: values.seoKeywords || undefined,
        ogImageUrl: uploadedOgImageUrl,
        canonicalUrl: values.canonicalUrl || undefined
      })
    });
    router.push('/dashboard/category');
  }

  const handleUploadClick = () => filePickerRef.current?.click();
  const handleFilePicked: React.ChangeEventHandler<HTMLInputElement> = async (
    e
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', 'categories');
    const upRes = await fetch('/api/upload', { method: 'POST', body: fd });
    const upJson = await upRes.json();
    if (upRes.ok && upJson.url) {
      form.setValue('ogImageUrl', upJson.url as string, {
        shouldDirty: true,
        shouldValidate: true
      });
    }
    if (filePickerRef.current) filePickerRef.current.value = '';
  };

  return (
    <Card className='mx-auto w-full'>
      <CardHeader>
        <CardTitle className='text-left text-2xl font-bold'>
          {pageTitle}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Form
          form={form}
          onSubmit={form.handleSubmit(onSubmit)}
          className='space-y-8'
        >
          <FormFileUpload
            control={form.control}
            name='image'
            label='Category Image (optional)'
            description='Upload an image for the category'
            config={{
              maxSize: 5 * 1024 * 1024,
              maxFiles: 1
            }}
          />

          <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
            <FormInput
              control={form.control}
              name='name'
              label='Name'
              placeholder='Enter category name'
              required
            />

            <FormInput
              control={form.control}
              name='slug'
              label='Slug'
              placeholder='e.g. action-games'
              required
            />
          </div>

          <FormTextarea
            control={form.control}
            name='description'
            label='Description (optional)'
            placeholder='Enter category description'
            config={{
              maxLength: 500,
              showCharCount: true,
              rows: 4
            }}
          />

          <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
            <FormInput
              control={form.control}
              name='seoTitle'
              label='SEO Title (optional)'
              placeholder='SEO title'
            />
            <FormInput
              control={form.control}
              name='seoKeywords'
              label='SEO Keywords (optional)'
              placeholder='keyword1, keyword2'
            />
          </div>
          <FormTextarea
            control={form.control}
            name='seoDescription'
            label='SEO Description (optional)'
            placeholder='SEO description'
          />

          <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
            <div className='grid gap-2'>
              <div className='flex items-center gap-2'>
                <Button
                  type='button'
                  variant='secondary'
                  onClick={handleUploadClick}
                >
                  Upload OG Image
                </Button>
                <input
                  ref={filePickerRef}
                  type='file'
                  accept='image/*'
                  hidden
                  onChange={handleFilePicked}
                />
                <Input
                  value={form.watch('ogImageUrl') || ''}
                  onChange={(e) =>
                    form.setValue('ogImageUrl', e.target.value, {
                      shouldDirty: true,
                      shouldValidate: true
                    })
                  }
                  placeholder='or paste OG image URL here'
                />
              </div>
              {form.watch('ogImageUrl') && (
                <div className='relative aspect-square w-40'>
                  <img
                    src={form.watch('ogImageUrl') || ''}
                    alt='preview'
                    className='h-full w-full rounded-md border object-cover'
                  />
                </div>
              )}
            </div>
            <FormInput
              control={form.control}
              name='canonicalUrl'
              label='Canonical URL (optional)'
              placeholder='https://...'
            />
          </div>

          <Button type='submit'>Create Category</Button>
        </Form>
      </CardContent>
    </Card>
  );
}
