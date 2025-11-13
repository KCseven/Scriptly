'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth, initiateEmailSignIn, initiateEmailSignUp } from "@/firebase";
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";

function GoogleIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
      <svg viewBox="0 0 48 48" {...props}>
        <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12s5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z" />
        <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z" />
        <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z" />
        <path fill="#1976D2" d="M43.611,20.083L43.595,20L42,20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.574l6.19,5.238C39.902,35.636,44,30.34,44,24C44,22.659,43.862,21.35,43.611,20.083z" />
      </svg>
    )
}

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSignUp, setIsSignUp] = useState(false);
    const router = useRouter();
    const auth = useAuth();
    const { toast } = useToast();

    const handleAuthAction = async () => {
        if (!auth) return;
        try {
            if (isSignUp) {
                await initiateEmailSignUp(auth, email, password);
                toast({ title: "Account created!", description: "You've been signed in." });
            } else {
                await initiateEmailSignIn(auth, email, password);
                toast({ title: "Signed In!", description: "Welcome back." });
            }
            router.push('/');
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: 'Authentication Failed',
                description: error.message,
            });
        }
    };
    
    const handleGoogleSignIn = async () => {
        const auth = getAuth();
        const provider = new GoogleAuthProvider();
        try {
            await signInWithPopup(auth, provider);
            router.push('/');
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: 'Google Sign-In Failed',
                description: error.message,
            });
        }
    };

    return (
        <div className="flex items-center justify-center py-12">
            <Card className="mx-auto max-w-sm">
                <CardHeader>
                    <CardTitle className="text-2xl">{isSignUp ? 'Create an Account' : 'Sign In'}</CardTitle>
                    <CardDescription>
                        {isSignUp ? 'Enter your details to create an account' : 'Enter your credentials to access your account'}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-4">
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
                            />
                        </div>
                        <Button onClick={handleAuthAction} type="submit" className="w-full">
                            {isSignUp ? 'Sign Up' : 'Sign In'}
                        </Button>
                         <Separator className="my-4" />
                        <Button variant="outline" className="w-full" onClick={handleGoogleSignIn}>
                           <GoogleIcon className="mr-2 h-4 w-4" />
                           Sign in with Google
                        </Button>
                    </div>
                    <div className="mt-4 text-center text-sm">
                        {isSignUp ? 'Already have an account?' : "Don't have an account?"}
                        <button onClick={() => setIsSignUp(!isSignUp)} className="underline ml-1">
                            {isSignUp ? 'Sign In' : 'Sign Up'}
                        </button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
