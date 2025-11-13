'use client';

import { useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { GenerateScriptOutput } from '@/ai/flows/generate-script-from-idea';
import { generateScriptAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useUser } from '@/firebase';
import {
  collection,
  doc,
  getDoc,
  updateDoc,
  writeBatch,
  serverTimestamp,
  setDoc,
  Timestamp,
} from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Wand2 } from 'lucide-react';

const formSchema = z.object({
  scriptType: z.string().min(1, 'Please select a script type.'),
  tone: z.string().min(1, 'Please select a tone.'),
  platform: z.string().min(1, 'Please select a platform.'),
  idea: z.string().min(10, 'Please provide a more detailed idea (at least 10 characters).').max(500),
  duration: z.string().min(1, 'Please select a duration.'),
  language: z.string().min(1, 'Please select a language.'),
});

type FormValues = z.infer<typeof formSchema>;

type GenerationState = 'idle' | 'loading' | 'success' | 'error';

interface ScriptGeneratorFormProps {
  setState: (state: GenerationState) => void;
  setScript: (script: GenerateScriptOutput | null) => void;
  setError: (error: string | null) => void;
}

const PLAN_LIMITS = {
    free: { count: 40, duration: 2 }, // 40 scripts/month, max 2 mins
    pro: { count: Infinity, duration: 5 }, // 20/day is effectively unlimited monthly
    creator: { count: Infinity, duration: 5 },
    studio: { count: Infinity, duration: 5 },
};

export default function ScriptGeneratorForm({ setState, setScript, setError }: ScriptGeneratorFormProps) {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      scriptType: '',
      tone: '',
      platform: '',
      idea: '',
      duration: '30s',
      language: 'English',
    },
  });
  
  const getDurationInMinutes = (duration: string): number => {
    const value = parseInt(duration);
    if (duration.includes('min')) {
        return value;
    }
    if (duration.includes('s')) {
        return value / 60;
    }
    return 0;
  }

  async function onSubmit(values: FormValues) {
    setState('loading');
    setError(null);

    startTransition(async () => {
      if (!firestore) {
        setError('Database service is not available. Please try again later.');
        setState('error');
        return;
      }
      
      try {
        if (user) {
          const userDocRef = doc(firestore, 'users', user.uid);
          let userDoc = await getDoc(userDocRef);
          let userData;

          if (!userDoc.exists()) {
             const newUser = {
              id: user.uid,
              name: user.displayName || user.email,
              email: user.email,
              plan: 'free',
              createdAt: serverTimestamp(),
              scriptsUsedThisMonth: 0,
              lastReset: new Timestamp(new Date().getTime() / 1000, 0),
            };
            await setDoc(userDocRef, newUser);
            userData = newUser;
          } else {
            userData = userDoc.data();
            const lastReset = (userData?.lastReset as Timestamp)?.toDate();
            const now = new Date();
            if (!lastReset || lastReset.getMonth() !== now.getMonth() || lastReset.getFullYear() !== now.getFullYear()) {
                 await updateDoc(userDocRef, {
                    scriptsUsedThisMonth: 0,
                    lastReset: new Timestamp(now.getTime() / 1000, 0)
                });
                userDoc = await getDoc(userDocRef);
                userData = userDoc.data();
            }
          }

          const plan = (userData?.plan as keyof typeof PLAN_LIMITS) || 'free';
          const limit = PLAN_LIMITS[plan];
          const scriptCount = userData?.scriptsUsedThisMonth ?? 0;
          
          if (scriptCount >= limit.count) {
             setError(`You have reached your monthly limit of ${limit.count} scripts. Please upgrade your plan.`);
             setState('error');
             return;
          }

          const requestedDuration = getDurationInMinutes(values.duration);
          if (requestedDuration > limit.duration) {
            setError(`Your plan allows scripts up to ${limit.duration} minutes. Please select a shorter duration or upgrade.`);
            setState('error');
            return;
          }

          await updateDoc(userDocRef, { scriptsUsedThisMonth: scriptCount + 1 });

        } else {
          // Anonymous user
          const hasGenerated = sessionStorage.getItem('hasGeneratedFreeScript');
          if (hasGenerated) {
            setError('You have already generated a free script. Please log in for more.');
            setState('error');
            return;
          }
        }

        const response = await generateScriptAction(values);

        if (response.success && response.data) {
          const scriptData = response.data;
          
          if (user) {
            const scriptRef = doc(collection(firestore, 'users', user.uid, 'scripts'));
            await setDoc(scriptRef, {
              ...values,
              id: scriptRef.id,
              userId: user.uid,
              content: scriptData.script,
              createdAt: serverTimestamp(),
              title: scriptData.title,
              preview: scriptData.description,
            });
          } else {
            sessionStorage.setItem('hasGeneratedFreeScript', 'true');
          }

          setScript(scriptData);
          setState('success');
          toast({
            title: 'Script Generated!',
            description: 'Your new script is ready.',
          });
        } else {
          setError(response.error || 'An unknown error occurred.');
          setState('error');
        }
      } catch (e: any) {
        console.error(e);
        setError(e.message || 'An unexpected error occurred.');
        setState('error');
      }
    });
  }

  return (
    <Card className="w-full">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="scriptType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Script Type</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="e.g., Ad Copy" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Ad Copy">Ad Copy</SelectItem>
                      <SelectItem value="YouTube Intro">YouTube Intro</SelectItem>
                      <SelectItem value="Short Film">Short Film</SelectItem>

                      <SelectItem value="Reel">Reel</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="tone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tone</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="e.g., Funny" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Funny">Funny</SelectItem>
                      <SelectItem value="Emotional">Emotional</SelectItem>
                      <SelectItem value="Professional">Professional</SelectItem>
                      <SelectItem value="Cinematic">Cinematic</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="platform"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Platform</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="e.g., YouTube" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="YouTube">YouTube</SelectItem>
                      <SelectItem value="Instagram">Instagram</SelectItem>
                      <SelectItem value="TikTok">TikTok</SelectItem>
                      <SelectItem value="Ad">Ad</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="duration"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Duration</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="e.g., 30s" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="15s">15s</SelectItem>
                      <SelectItem value="30s">30s</SelectItem>
                      <SelectItem value="1 min">1 min</SelectItem>
                      <SelectItem value="2 min">2 min</SelectItem>
                      <SelectItem value="5 min">5 min</SelectItem>
                      <SelectItem value="10 min">10 min</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="language"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Language</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="e.g., English" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="English">English</SelectItem>
                      <SelectItem value="Hindi">Hindi</SelectItem>
                      <SelectItem value="Tamil">Tamil</SelectItem>
                      <SelectItem value="Telugu">Telugu</SelectItem>
                      <SelectItem value="Spanish">Spanish</SelectItem>
                      <SelectItem value="French">French</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="idea"
              render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel>Idea / Keywords</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., A dramatic unboxing of a new smartphone that can time travel."
                      className="resize-none"
                      rows={5}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={isPending} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
              <Wand2 className="mr-2" />
              {isPending ? 'Generating...' : 'Generate Script'}
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
