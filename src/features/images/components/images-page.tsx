'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import Image from 'next/image';

type ImageRow = {
  id: string;
  url: string;
  alt: string | null;
};

export default function ImagesPageClient() {
  const [images, setImages] = useState<ImageRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [alt, setAlt] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  const load = useMemo(
    () => async () => {
      const res = await fetch('/api/images');
      const json = await res.json();
      setImages(json.images || []);
    },
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  const onUpload = async () => {
    const file = fileRef.current?.files?.[0];
    if (!file) return;
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'images');
      const upRes = await fetch('/api/upload', { method: 'POST', body: fd });
      const upJson = await upRes.json();
      if (upRes.ok && upJson.url) {
        await fetch('/api/images', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: upJson.url, alt: alt || undefined })
        });
        setAlt('');
        if (fileRef.current) fileRef.current.value = '';
        await load();
      }
    } finally {
      setLoading(false);
    }
  };

  const onDelete = async (id: string) => {
    await fetch(`/api/images/${id}`, { method: 'DELETE' });
    await load();
  };

  return (
    <div className='w-full'>
      <Card className='mx-auto w-full'>
        <CardHeader>
          <CardTitle className='text-left text-2xl font-bold'>Images</CardTitle>
        </CardHeader>
        <CardContent>
          <div className='flex items-center gap-2'>
            <Input ref={fileRef} type='file' accept='image/*' />
            <Input
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
              placeholder='Alt text (optional)'
            />
            <Button onClick={onUpload} disabled={loading}>
              {loading ? 'Uploading...' : 'Upload'}
            </Button>
          </div>
          <div className='mt-6 grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6'>
            {images.map((img) => (
              <div key={img.id} className='relative rounded-md border p-2'>
                <div className='relative aspect-square'>
                  <Image
                    src={img.url}
                    alt={img.alt || ''}
                    fill
                    className='rounded-md object-cover'
                  />
                </div>
                <div className='mt-2 truncate text-xs'>
                  {img.alt || img.url}
                </div>
                <div className='mt-2 flex justify-end'>
                  <Button
                    variant='destructive'
                    size='sm'
                    onClick={() => onDelete(img.id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
