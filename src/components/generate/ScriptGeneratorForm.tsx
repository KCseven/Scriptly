'use client';

import { useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hodenookform/resolvers/zod';
import * as z from 'zod';
import type { GenerateScriptOutput } from '@/ai/flows/generate-script-from-idea';
import { generateScriptAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useUser } from '@/firebase';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  writeBatch,
  where,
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
import { headers } from "next/headers";

const formSchema = z.object({
  scriptType: z.string().min(1, 'Please select a script type.'),
  tone: z.string().min(1, 'Please select a tone.'),
  platform: z.string().min(1, 'Please select a platform.'),
  idea: z.string().min(10, 'Please provide a more detailed idea (at least 10 characters).').max(500),
  duration: z.string().min(1, 'Please select a duration.'),
});

type FormValues = z.infer<typeof formSchema>;

type GenerationState = 'idle' | 'loading' | 'success' | 'error';

interface ScriptGeneratorFormProps {
  setState: (state: GenerationState) => void;
  setScript: (script: GenerateScriptOutput | null) => void;
  setError: (error: string | null) => void;
}

const FREE_SCRIPTS_PER_MONTH = 20;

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
    },
  });

  async function onSubmit(values: FormValues) {
    setState('loading');
    setError(null);

    startTransition(async () => {
      try {
        if (user) {
          const userDocRef = doc(firestore, 'users', user.uid);
          const userDoc = await getDoc(userDocRef);

          if (!userDoc.exists()) {
            // First time for this logged-in user, create user doc
            const batch = writeBatch(firestore);
            batch.set(userDocRef, {
              id: user.uid,
              name: user.displayName || user.email,
              email: user.email,
              plan: 'free',
              createdAt: serverTimestamp(),
              freeScriptCount: FREE_SCRIPTS_PER_MONTH - 1,
            });
            await batch.commit();
          } else {
            const userData = userDoc.data();
            const scriptCount = userData?.freeScriptCount ?? 0;
            if (scriptCount <= 0) {
              setError('You have reached your monthly script limit.');
              setState('error');
              return;
            }
            await updateDoc(userDocRef, { freeScriptCount: scriptCount - 1 });
          }
        } else {
          // Anonymous user - IP address tracking is not feasible on the client.
          // For this example, we allow one free script per session.
          // A more robust solution would require server-side logic.
          const hasGenerated = sessionStorage.getItem('hasGeneratedFreeScript');
          if (hasGenerated) {
            setError('You have already generated a free script. Please log in for more.');
            setState('error');
            return;
          }
        }

        const response = await generateScriptAction(values);

        if (response.success && response.data) {
          const { scriptId, ...scriptData } = response.data;
          
          if (user) {
            const scriptRef = doc(firestore, 'users', user.uid, 'scripts', scriptId);
            await setDoc(scriptRef, {
              ...values,
              id: scriptId,
              userId: user.uid,
              content: scriptData.script,
              createdAt: serverTimestamp(),
              title: scriptData.title,
              preview: scriptData.description,
            });
          } else {
            sessionStorage.setItem('hasGeneratedFreeScript', 'true');
            const usageRef = doc(collection(firestore, 'freeScriptUsages'));
            await setDoc(usageRef, {
                id: usageRef.id,
                scriptId: scriptId,
                timestamp: serverTimestamp(),
                // IP address can't be reliably tracked on client.
                // This is a limitation of the client-only approach.
                ipAddress: 'not_tracked_client_side',
                userId: null,
            })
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
