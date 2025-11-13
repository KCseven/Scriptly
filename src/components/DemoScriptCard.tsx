import Image from 'next/image';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Script } from '@/data/mock-data';

interface DemoScriptCardProps {
  script: Script;
}

export default function DemoScriptCard({ script }: DemoScriptCardProps) {
  return (
    <Card className="flex flex-col overflow-hidden hover:shadow-primary/20 hover:shadow-lg transition-shadow duration-300">
      <CardHeader>
        <div className="aspect-video relative mb-4">
          <Image
            src={script.image.src}
            alt={script.title}
            fill
            className="object-cover rounded-t-lg"
            data-ai-hint={script.image.hint}
          />
        </div>
        <CardTitle className="font-headline">{script.title}</CardTitle>
        <CardDescription>Generated on {script.createdAt}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        <p className="text-muted-foreground text-sm">{script.preview}</p>
      </CardContent>
      <CardFooter className="flex flex-wrap gap-2">
        <Badge variant="secondary">{script.type}</Badge>
        <Badge variant="secondary">{script.tone}</Badge>
        <Badge variant="outline">{script.platform}</Badge>
      </CardFooter>
    </Card>
  );
}
