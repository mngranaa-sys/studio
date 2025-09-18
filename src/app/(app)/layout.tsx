
'use client';

import AppLayout from '@/components/app-layout';
import { DataProvider } from '@/components/data-provider';
import { useAuth } from '@/components/auth-provider';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

function ProtectedLayout({
    children,
  }: {
    children: React.ReactNode;
  }) {
    return (
        <DataProvider>
          <AppLayout>{children}</AppLayout>
        </DataProvider>
    );
}


export default function AppPagesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/dashboard');
    }
  }, [user, isLoading, router]);

  if (isLoading || !user) {
    return <div className="flex h-screen items-center justify-center">Authenticating...</div>;
  }

  return <ProtectedLayout>{children}</ProtectedLayout>;
}
