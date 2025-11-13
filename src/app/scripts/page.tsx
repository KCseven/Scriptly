'use client';

import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MoreVertical, Edit, Trash2, FileDown, Loader2 } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { collection, deleteDoc, doc, Timestamp } from 'firebase/firestore';

interface Script {
  id: string;
  title: string;
  type: string;
  tone: string;
  platform: string;
  preview: string;
  createdAt: Timestamp | { toDate: () => Date };
}

export default function ScriptsPage() {
  const { firestore, user } = useFirebase();

  const scriptsCollection = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return collection(firestore, 'users', user.uid, 'scripts');
  }, [firestore, user]);

  const { data: scripts, isLoading } = useCollection<Script>(scriptsCollection);

  const handleDelete = async (scriptId: string) => {
    if (!user || !firestore) return;
    const scriptRef = doc(firestore, 'users', user.uid, 'scripts', scriptId);
    try {
      await deleteDoc(scriptRef);
    } catch (error) {
      console.error('Error deleting script:', error);
    }
  };
  
  const formatDate = (timestamp: Timestamp | { toDate: () => Date }) => {
    if (!timestamp) return '...';
    if (timestamp instanceof Timestamp) {
      return timestamp.toDate().toLocaleDateString();
    }
    // Fallback for server-side rendering or plain objects
    if (timestamp && typeof timestamp.toDate === 'function') {
      return timestamp.toDate().toLocaleDateString();
    }
    return new Date(timestamp as any).toLocaleDateString();
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
        <div className="text-center">
            <h1 className="text-2xl font-bold">Please Log In</h1>
            <p className="text-muted-foreground">You need to be logged in to view your saved scripts.</p>
        </div>
    )
  }

  if (!scripts || scripts.length === 0) {
    return (
        <div className="text-center">
            <h1 className="text-2xl font-bold">No Scripts Yet</h1>
            <p className="text-muted-foreground">You haven't generated any scripts. Let's create one!</p>
        </div>
    )
  }


  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-bold font-headline">My Scripts</h1>
        <p className="text-muted-foreground mt-2">All your generated masterpieces in one place.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {scripts.map((script) => (
          <Card key={script.id} className="flex flex-col">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="font-headline mb-1">{script.title}</CardTitle>
                  <CardDescription>Created on {formatDate(script.createdAt)}</CardDescription>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem><Edit className="mr-2 h-4 w-4" /> Edit</DropdownMenuItem>
                    <DropdownMenuItem><FileDown className="mr-2 h-4 w-4" /> Export PDF</DropdownMenuItem>
                    <DropdownMenuItem
                      className="text-destructive focus:text-destructive"
                      onClick={() => handleDelete(script.id)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>
            <CardContent className="flex-grow">
              <p className="text-sm text-muted-foreground line-clamp-3">{script.preview}</p>
            </CardContent>
            <CardFooter className="flex flex-wrap gap-2">
              <Badge variant="secondary">{script.type}</Badge>
              <Badge variant="secondary">{script.tone}</Badge>
              <Badge variant="outline">{script.platform}</Badge>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
