'use client';

import { useState } from 'react';
import type { GenerateScriptOutput } from '@/ai/flows/generate-script-from-idea';
import ScriptGeneratorForm from '@/components/generate/ScriptGeneratorForm';
import GeneratedScript from '@/components/generate/GeneratedScript';
import ScriptLoading from '@/components/generate/ScriptLoading';
import { Button } from '@/components/ui/button';

type GenerationState = 'idle' | 'loading' | 'success' | 'error';

export default function GeneratePage() {
  const [state, setState] = useState<GenerationState>('idle');
  const [script, setScript] = useState<GenerateScriptOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleReset = () => {
    setState('idle');
    setScript(null);
    setError(null);
  };

  const renderContent = () => {
    switch (state) {
      case 'loading':
        return <ScriptLoading />;
      case 'success':
        return script && <GeneratedScript script={script} onReset={handleReset} />;
      case 'error':
        return (
          <div className="text-center">
            <h2 className="text-2xl font-bold text-destructive mb-4">Generation Failed</h2>
            <p className="text-muted-foreground mb-6">{error || 'An unexpected error occurred.'}</p>
            <Button onClick={handleReset}>Try Again</Button>
          </div>
        );
      case 'idle':
      default:
        return (
          <ScriptGeneratorForm
            setScript={setScript}
            setState={setState}
            setError={setError}
          />
        );
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-8">
      {state === 'idle' && (
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold font-headline">Script Generator</h1>
          <p className="text-muted-foreground mt-2">Fill in the details below and let our AI craft the perfect script for you.</p>
        </div>
      )}
      <div className="min-h-[500px] flex items-center justify-center">
        {renderContent()}
      </div>
    </div>
  );
}
