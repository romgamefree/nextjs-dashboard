'use client';

import { FormFileUpload } from '@/components/forms/form-file-upload';
import { FormInput } from '@/components/forms/form-input';
import { FormTextarea } from '@/components/forms/form-textarea';
import { FormSwitch } from '@/components/forms/form-switch';
import { FormDatePicker } from '@/components/forms/form-date-picker';
import {
  FormCheckboxGroup,
  type CheckboxGroupOption
} from '@/components/forms/form-checkbox-group';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form } from '@/components/ui/form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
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
  title: z.string().min(2, { message: 'Title must be at least 2 characters.' }),
  slug: z
    .string()
    .min(2, { message: 'Slug must be at least 2 characters.' })
    .regex(/^[a-z0-9-]+$/, {
      message: 'Slug must be lowercase, numbers and dashes.'
    }),
  description: z.string().optional(),
  imageUrl: z.string().url().optional().or(z.literal('')),
  info: z.string().optional(),
  gameLink: z.string().url().optional().or(z.literal('')),
  isHot: z.boolean().default(false).optional(),
  isTrend: z.boolean().default(false).optional(),
  howToPlay: z.string().optional(),
  controls: z.string().optional(),
  tips: z.string().optional(),
  developer: z.string().optional(),
  releasedAt: z.date().optional().nullable(),
  technology: z.string().optional(),
  platforms: z.string().optional(),
  features: z.string().optional(),
  faq: z.string().optional(),
  gameplayVideoUrl: z.string().url().optional().or(z.literal('')),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
  seoKeywords: z.string().optional(),
  ogImageUrl: z.string().url().optional().or(z.literal('')),
  canonicalUrl: z.string().url().optional().or(z.literal('')),
  categoryIds: z.array(z.string()).optional()
});

export default function GameForm({
  initialData,
  pageTitle
}: {
  initialData: {
    id?: string;
    title?: string;
    slug?: string;
    price?: number | null;
    description?: string | null;
    imageUrl?: string | null;
  } | null;
  pageTitle: string;
}) {
  const defaultValues = {
    title: initialData?.title || '',
    slug: initialData?.slug || '',
    description: initialData?.description ?? '',
    imageUrl: initialData?.imageUrl ?? '',
    info: '',
    gameLink: '',
    isHot: false,
    isTrend: false,
    howToPlay: '',
    controls: '',
    tips: '',
    developer: '',
    releasedAt: undefined as Date | undefined,
    technology: '',
    platforms: '',
    features: '',
    faq: '',
    gameplayVideoUrl: '',
    seoTitle: '',
    seoDescription: '',
    seoKeywords: '',
    ogImageUrl: '',
    canonicalUrl: '',
    categoryIds: [] as string[]
  };

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultValues
  });

  const router = useRouter();
  const [categoryOptions, setCategoryOptions] = useState<CheckboxGroupOption[]>(
    []
  );
  const filePickerRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const res = await fetch('/api/categories');
        const json = await res.json();
        const options: CheckboxGroupOption[] = (json.categories || []).map(
          (c: { id: string; name: string }) => ({
            value: c.id,
            label: c.name
          })
        );
        setCategoryOptions(options);
      } catch (e) {
        // ignore
      }
    };
    loadCategories();
  }, []);

  // Auto-generate slug from title
  useEffect(() => {
    const sub = form.watch((values, { name }) => {
      if (name === 'title') {
        const t = values.title as unknown as string;
        if (
          t &&
          (!values.slug || (values.slug as unknown as string).length === 0)
        ) {
          const s = t
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9\s-]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-');
          form.setValue('slug', s, { shouldValidate: true });
        }
      }
    });
    return () => sub.unsubscribe();
  }, [form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    // Prepare arrays and JSON fields
    const platformsArray = values.platforms
      ? values.platforms
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
    const featuresArray = values.features
      ? values.features
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
    let faqJson: unknown = undefined;
    if (values.faq) {
      try {
        faqJson = JSON.parse(values.faq);
      } catch {
        faqJson = undefined;
      }
    }
    // If user picked a local file in FormFileUpload, upload it to local storage first
    let uploadedImageUrl: string | undefined = values.imageUrl || undefined;
    const imageAny = (values as unknown as { image?: FileList | undefined })
      .image;
    if (imageAny && imageAny[0]) {
      const fd = new FormData();
      fd.append('file', imageAny[0]);
      fd.append('folder', 'games');
      const upRes = await fetch('/api/upload', { method: 'POST', body: fd });
      const upJson = await upRes.json();
      if (upRes.ok && upJson.url) {
        uploadedImageUrl = upJson.url as string;
      }
    }

    const isEdit = !!initialData?.id;
    const endpoint = isEdit ? `/api/games/${initialData?.id}` : '/api/games';
    const method = isEdit ? 'PATCH' : 'POST';

    await fetch(endpoint, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: values.title,
        slug: values.slug,
        description: values.description,
        imageUrl: uploadedImageUrl,
        info: values.info || undefined,
        gameLink: values.gameLink || undefined,
        isHot: !!values.isHot,
        isTrend: !!values.isTrend,
        howToPlay: values.howToPlay || undefined,
        controls: values.controls || undefined,
        tips: values.tips || undefined,
        developer: values.developer || undefined,
        releasedAt: values.releasedAt
          ? values.releasedAt.toISOString()
          : undefined,
        technology: values.technology || undefined,
        platforms: platformsArray,
        features: featuresArray,
        faq: faqJson,
        gameplayVideoUrl: values.gameplayVideoUrl || undefined,
        seoTitle: values.seoTitle || undefined,
        seoDescription: values.seoDescription || undefined,
        seoKeywords: values.seoKeywords || undefined,
        ogImageUrl: values.ogImageUrl || undefined,
        canonicalUrl: values.canonicalUrl || undefined,
        categoryIds: values.categoryIds
      })
    });
    router.push('/dashboard/game');
  }

  const handleUploadClick = () => {
    filePickerRef.current?.click();
  };

  const handleFilePicked: React.ChangeEventHandler<HTMLInputElement> = async (
    e
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', 'games');
    const upRes = await fetch('/api/upload', { method: 'POST', body: fd });
    const upJson = await upRes.json();
    if (upRes.ok && upJson.url) {
      form.setValue('imageUrl', upJson.url as string, {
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
            label='Game Image'
            description='Upload a game image'
            config={{
              maxSize: 5 * 1024 * 1024,
              maxFiles: 1
            }}
          />

          <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
            <FormInput
              control={form.control}
              name='title'
              label='Title'
              placeholder='Enter game title'
              required
            />

            <FormInput
              control={form.control}
              name='slug'
              label='Slug'
              placeholder='e.g. super-mario'
              required
            />

            <div className='grid grid-cols-1 gap-2'>
              <div className='flex items-center gap-2'>
                <Button
                  type='button'
                  variant='secondary'
                  onClick={handleUploadClick}
                >
                  Upload Image
                </Button>
                <input
                  ref={filePickerRef}
                  type='file'
                  accept='image/*'
                  hidden
                  onChange={handleFilePicked}
                />
                <Input
                  value={form.watch('imageUrl') || ''}
                  onChange={(e) =>
                    form.setValue('imageUrl', e.target.value, {
                      shouldDirty: true,
                      shouldValidate: true
                    })
                  }
                  placeholder='or paste image URL here'
                />
              </div>
              {form.watch('imageUrl') && (
                <div className='relative aspect-square w-40'>
                  <img
                    src={form.watch('imageUrl') || ''}
                    alt='preview'
                    className='h-full w-full rounded-md border object-cover'
                  />
                </div>
              )}
            </div>
          </div>

          <FormTextarea
            control={form.control}
            name='description'
            label='Description (optional)'
            placeholder='Enter game description'
            config={{
              maxLength: 500,
              showCharCount: true,
              rows: 4
            }}
          />

          <FormTextarea
            control={form.control}
            name='info'
            label='Info (optional)'
            placeholder='Additional information about the game'
          />

          <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
            <FormInput
              control={form.control}
              name='gameLink'
              label='Game Link (optional)'
              placeholder='https://...'
            />
            <FormInput
              control={form.control}
              name='gameplayVideoUrl'
              label='Gameplay Video URL (optional)'
              placeholder='https://...'
            />
          </div>

          <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
            <FormSwitch control={form.control} name='isHot' label='Hot' />
            <FormSwitch control={form.control} name='isTrend' label='Trend' />
          </div>

          <FormTextarea
            control={form.control}
            name='howToPlay'
            label='How To Play (optional)'
            placeholder='Instructions for players'
          />

          <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
            <FormTextarea
              control={form.control}
              name='controls'
              label='Controls (optional)'
              placeholder='Describe controls'
            />
            <FormTextarea
              control={form.control}
              name='tips'
              label='Tips (optional)'
              placeholder='Hints and tips'
            />
          </div>

          <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
            <FormInput
              control={form.control}
              name='developer'
              label='Developer (optional)'
              placeholder='Developer name'
            />
            <FormDatePicker
              control={form.control}
              name='releasedAt'
              label='Released At (optional)'
            />
          </div>

          <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
            <FormInput
              control={form.control}
              name='technology'
              label='Technology (optional)'
              placeholder='e.g. WebGL, Unity'
            />
            <FormInput
              control={form.control}
              name='platforms'
              label='Platforms (comma-separated)'
              placeholder='web, ios, android'
            />
          </div>

          <FormInput
            control={form.control}
            name='features'
            label='Features (comma-separated)'
            placeholder='multiplayer, leaderboard, ...'
          />

          <FormTextarea
            control={form.control}
            name='faq'
            label='FAQ JSON (optional)'
            placeholder='{"q":"...","a":"..."}'
          />

          <FormCheckboxGroup
            control={form.control}
            name='categoryIds'
            label='Categories'
            description='Select one or more categories for this game'
            options={categoryOptions}
            columns={3}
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
            <FormInput
              control={form.control}
              name='ogImageUrl'
              label='OG Image URL (optional)'
              placeholder='https://...'
            />
            <FormInput
              control={form.control}
              name='canonicalUrl'
              label='Canonical URL (optional)'
              placeholder='https://...'
            />
          </div>

          <Button type='submit'>Create Game</Button>
        </Form>
      </CardContent>
    </Card>
  );
}
