'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { users } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { CoalIndiaLogo } from '@/components/coal-india-logo';

export default function RegisterPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleRegister = () => {
    // This is a mock registration.
    // In a real app, you would make an API call to create a new user.
    if (!name || !email || !password) {
      toast({
        variant: 'destructive',
        title: 'Registration Failed',
        description: 'Please fill in all fields.',
      });
      return;
    }

    const existingUser = Object.values(users).find((u) => u.email === email);
    if (existingUser) {
      toast({
        variant: 'destructive',
        title: 'Registration Failed',
        description: 'An account with this email already exists.',
      });
      return;
    }

    // Mock: create a new user object. In a real app, this would be saved to a database.
    const newUserId = `user-${Object.keys(users).length + 1}`;
    const newUser = {
      id: newUserId,
      name,
      email,
      role: 'User' as const, // New users are always 'User' by default
    };

    // For this mock, we can't actually add to the imported `users` object at runtime.
    // We'll just show a success message and redirect to login.
    console.log('New user created (mock):', newUser);
    
    toast({
      title: 'Registration Successful',
      description: 'You can now log in with your credentials.',
    });
    
    router.push('/login');
  };

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-background">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
            <div className='flex justify-center items-center gap-2 mb-4'>
                <CoalIndiaLogo className="w-10 h-10 text-primary" />
                <h1 className="text-2xl font-headline font-bold">MCWMaintTrack</h1>
            </div>
          <CardTitle>Create an Account</CardTitle>
          <CardDescription>Enter your details to get started.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="John Doe"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input 
                id="password" 
                type="password" 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleRegister()}
              />
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex-col gap-4">
          <Button className="w-full" onClick={handleRegister}>
            Create Account
          </Button>
           <p className="text-xs text-center text-muted-foreground">
            Already have an account?{' '}
            <Link href="/login" className="underline underline-offset-4 hover:text-primary">
              Sign In
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
