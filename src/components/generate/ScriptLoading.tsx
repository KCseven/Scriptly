import { Wand2 } from "lucide-react";

export default function ScriptLoading() {
  return (
    <div className="flex flex-col items-center justify-center text-center p-8">
      <Wand2 className="h-16 w-16 text-primary animate-pulse" />
      <h2 className="mt-6 text-2xl font-bold font-headline">Brewing Your Masterpiece...</h2>
      <p className="mt-2 text-muted-foreground">The AI is warming up its creative circuits. Your script will appear here shortly.</p>
      <div className="w-full bg-muted rounded-full h-2.5 mt-8 overflow-hidden">
        <div className="bg-primary h-2.5 rounded-full w-1/2 animate-pulse" style={{ animation: 'loading-bar 2s linear infinite' }}></div>
      </div>
      <style jsx>{`
        @keyframes loading-bar {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
      `}</style>
    </div>
  );
}
