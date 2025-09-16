import AppLayout from '@/components/app-layout';
import { AuthProvider } from '@/components/auth-provider';
import { DataProvider } from '@/components/data-provider';

export default function AppPagesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <DataProvider>
        <AppLayout>{children}</AppLayout>
      </DataProvider>
    </AuthProvider>
  );
}
