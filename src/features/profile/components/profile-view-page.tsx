'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface Admin {
  id: string;
  email: string;
  name?: string;
}

export default function ProfileViewPage() {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [name, setName] = useState('');

  useEffect(() => {
    const fetchAdmin = async () => {
      try {
        const response = await fetch('/api/auth/me');
        if (response.ok) {
          const data = await response.json();
          setAdmin(data.admin);
          setName(data.admin.name || '');
        }
      } catch (error) {
        console.error('Failed to fetch admin data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAdmin();
  }, []);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    // Here you would implement profile update logic
    toast.success('Profile updated successfully');
  };

  if (isLoading) {
    return (
      <div className='flex w-full flex-col p-4'>
        <div className='animate-pulse'>
          <div className='mb-4 h-8 w-1/4 rounded bg-gray-200'></div>
          <div className='space-y-4'>
            <div className='h-4 w-1/2 rounded bg-gray-200'></div>
            <div className='h-10 rounded bg-gray-200'></div>
          </div>
        </div>
      </div>
    );
  }

  if (!admin) {
    return (
      <div className='flex w-full flex-col p-4'>
        <p>Unable to load profile information.</p>
      </div>
    );
  }

  return (
    <div className='flex w-full flex-col p-4'>
      <Card>
        <CardHeader>
          <CardTitle>Profile Information</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpdateProfile} className='space-y-4'>
            <div className='space-y-2'>
              <Label htmlFor='email'>Email</Label>
              <Input
                id='email'
                type='email'
                value={admin.email}
                disabled
                className='bg-gray-50'
              />
              <p className='text-sm text-gray-500'>Email cannot be changed</p>
            </div>
            <div className='space-y-2'>
              <Label htmlFor='name'>Name</Label>
              <Input
                id='name'
                type='text'
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder='Enter your name'
              />
            </div>
            <Button type='submit' disabled={!name.trim()}>
              Update Profile
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
