'use client';

import { useState, useTransition } from 'react';
import { useToast } from '@/hooks/use-toast';
import type { GenerateScriptOutput } from '@/ai/flows/generate-script-from-idea';
import { suggestScriptImprovementsAction } from '@/app/actions';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Copy, Download, Save, Sparkles, RefreshCcw, Loader2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';

interface GeneratedScriptProps {
  script: GenerateScriptOutput;
  onReset: () => void;
}

export default function GeneratedScript({ script, onReset }: GeneratedScriptProps) {
  const { toast } = useToast();
  const [improvements, setImprovements] = useState<string | null>(null);
  const [isImproving, startImprovingTransition] = useTransition();

  const handleCopy = () => {
    const scriptText = `Title: ${script.title}\n\nDescription: ${script.description}\n\nScript:\n${script.script}`;
    navigator.clipboard.writeText(scriptText);
    toast({
      title: 'Copied to Clipboard!',
      description: 'The script has been copied.',
    });
  };

  const handleSave = () => {
    toast({
      title: 'Save (Placeholder)',
      description: 'This would save the script to your account.',
    });
  };
  
  const handleDownload = () => {
    toast({
        title: 'Download (Placeholder)',
        description: 'This would download the script as a PDF or text file.',
    });
  };
  
  const handleImprove = () => {
    startImprovingTransition(async () => {
        const result = await suggestScriptImprovementsAction({ script: script.script });
        if (result.success && result.data) {
            setImprovements(result.data.improvements);
             toast({
              title: 'Improvements Suggested!',
              description: 'AI has provided feedback on your script.',
            });
        } else {
             toast({
              variant: 'destructive',
              title: 'Could not get improvements.',
              description: result.error,
            });
        }
    });
  };

  return (
    <div className="w-full space-y-6">
        <Card className="w-full">
        <CardHeader>
            <CardTitle className="font-headline text-2xl">{script.title}</CardTitle>
            <CardDescription>{script.description}</CardDescription>
            <div className="flex flex-wrap gap-2 pt-4">
                <Button onClick={handleCopy}><Copy className="mr-2" /> Copy</Button>
                <Button variant="secondary" onClick={handleSave}><Save className="mr-2" /> Save</Button>
                <Button variant="secondary" onClick={handleDownload}><Download className="mr-2" /> Download</Button>
                <Button variant="secondary" onClick={handleImprove} disabled={isImproving}>
                    {isImproving ? <Loader2 className="mr-2 animate-spin" /> : <Sparkles className="mr-2" />}
                    Improve with AI
                </Button>
                <Button variant="outline" onClick={onReset}><RefreshCcw className="mr-2" /> Start Over</Button>
            </div>
        </CardHeader>
        <CardContent>
            <Separator className="my-4" />
            <ScrollArea className="h-[400px] w-full pr-4">
            <pre className="whitespace-pre-wrap font-code text-sm">{script.script}</pre>
            </ScrollArea>
        </CardContent>
        </Card>
        {improvements && (
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-xl flex items-center"><Sparkles className="mr-2 text-primary" /> AI Suggestions</CardTitle>
                    <CardDescription>Here are some ways you could improve your script.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="prose prose-invert prose-sm max-w-none">
                        <p className="whitespace-pre-wrap">{improvements}</p>
                    </div>
                </CardContent>
            </Card>
        )}
    </div>
  );
}
