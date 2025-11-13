import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import DemoScriptCard from '@/components/DemoScriptCard';
import { demoScripts } from '@/data/mock-data';

export default function Home() {
  return (
    <div className="space-y-24">
      <section className="text-center py-20">
        <h1 className="font-headline text-5xl md:text-7xl font-bold bg-gradient-to-r from-primary via-purple-400 to-white text-transparent bg-clip-text">
          Turn Ideas Into Cinematic Scripts Instantly.
        </h1>
        <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
          Scriptly leverages the power of AI to transform your concepts into professional, ready-to-shoot scripts for any platform.
        </p>
        <div className="mt-10 flex justify-center gap-4">
          <Button asChild size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground">
            <Link href="/generate">
              Start Writing For Free <ArrowRight className="ml-2" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/pricing">View Pricing</Link>
          </Button>
        </div>
      </section>

      <section>
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 font-headline">
          From a Spark of an Idea to a Full Script
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {demoScripts.map((script) => (
            <DemoScriptCard key={script.id} script={script} />
          ))}
        </div>
      </section>
    </div>
  );
}
