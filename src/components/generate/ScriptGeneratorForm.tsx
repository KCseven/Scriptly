'use client';

import { useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { GenerateScriptOutput } from '@/ai/flows/generate-script-from-idea';
import { generateScriptAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/firebase';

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
});

type FormValues = z.infer<typeof formSchema>;

type GenerationState = 'idle' | 'loading' | 'success' | 'error';

interface ScriptGeneratorFormProps {
  setState: (state: GenerationState) => void;
  setScript: (script: GenerateScriptOutput | null) => void;
  setError: (error: string | null) => void;
}

export default function ScriptGeneratorForm({ setState, setScript, setError }: ScriptGeneratorFormProps) {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  const auth = useAuth();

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

    const user = auth.currentUser;
    const token = user ? await user.getIdToken() : undefined;

    startTransition(async () => {
      // We are not using the generateScriptAction from the actions file anymore
      // because we need to pass the token in the headers.
      // A new fetch call is constructed here.
      const response = await fetch('/api/actions/generateScriptAction', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(values),
      });

      const result = await response.json();

      if (result.success && result.data) {
        setScript(result.data);
        setState('success');
        toast({
          title: 'Script Generated!',
          description: 'Your new script is ready.',
        });
      } else {
        setError(result.error || 'An unknown error occurred.');
        setState('error');
        toast({
          variant: 'destructive',
          title: 'Oh no! Something went wrong.',
          description: result.error || 'There was a problem with your request.',
        });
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