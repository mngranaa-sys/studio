import AppLayout from '@/components/app-layout';
import { AuthProvider } from '@/components/auth-provider';

export default function AppPagesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <AppLayout>{children}</AppLayout>
    </AuthProvider>
  );
}
