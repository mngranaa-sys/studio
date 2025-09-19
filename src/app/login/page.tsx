
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/components/auth-provider';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { CoalIndiaLogo } from '@/components/coal-india-logo';
import { UserRole } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Loader } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    if (!selectedRole) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Please select a role.',
      });
      return;
    }
    
    const correctPassword = selectedRole === 'Admin' ? '123321' : '786786';

    if (password !== correctPassword) {
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: 'Incorrect password.',
      });
      return;
    }
    
    setIsLoading(true);
    const success = await login(selectedRole);
    if (!success) {
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: 'Could not find or create user account.',
      });
    }
    setIsLoading(false);
  };

  return (
    <div className="flex h-screen flex-col items-center justify-center bg-background p-4 relative">
      <Card className="w-full max-w-sm">
        <CardHeader className="items-center text-center">
            <p className="text-sm text-muted-foreground mb-2">Welcome to Moonidih Coal Washery : Maintenance SEC V</p>
            <CoalIndiaLogo className="w-12 h-12 text-primary mb-2" />
            <CardTitle className="text-2xl font-headline">MCWMaintTrack</CardTitle>
            <CardDescription>Enter your password to access the dashboard.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="flex gap-4">
                <Button 
                    variant={selectedRole === 'Admin' ? 'default' : 'outline'}
                    className="w-full"
                    onClick={() => setSelectedRole('Admin')}
                >
                    Enter as Admin
                </Button>
                <Button 
                    variant={selectedRole === 'User' ? 'default' : 'outline'}
                    className="w-full"
                    onClick={() => setSelectedRole('User')}
                >
                    Enter as User
                </Button>
            </div>
            {selectedRole && (
                <div className="space-y-2">
                    <Label htmlFor="password">Password for {selectedRole}</Label>
                    <Input 
                        id="password" 
                        type="password" 
                        placeholder="••••••••" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                    />
                </div>
            )}
        </CardContent>
        <CardFooter>
            <Button className="w-full" onClick={handleLogin} disabled={!selectedRole || !password || isLoading}>
              {isLoading && <Loader className="mr-2 animate-spin" />}
              Login
            </Button>
        </CardFooter>
      </Card>
      <footer className="absolute bottom-4 text-center text-xs text-muted-foreground">
        Created by: M N G RANA, Manager(CP)
      </footer>
    </div>
  );
}
