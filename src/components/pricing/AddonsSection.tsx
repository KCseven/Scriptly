
'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { addonsData, Addon } from '@/data/addonsData';
import { useFirebase } from '@/firebase';
import { doc, updateDoc, onSnapshot, Unsubscribe } from 'firebase/firestore';
import { Switch } from '@/components/ui/switch';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface AddonCardProps {
  addon: Addon;
  isActive: boolean;
  onToggle: (addonId: Addon['id'], active: boolean) => void;
  index: number;
  isDisabled: boolean;
}

const AddonCard = ({ addon, isActive, onToggle, index, isDisabled }: AddonCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="w-full h-full"
    >
      <Card className="flex flex-col h-full bg-[#0F0F0F] border border-white/10 overflow-hidden">
        <CardHeader className="flex flex-row items-start justify-between">
          <div>
            <CardTitle className="text-xl font-bold" style={{ color: addon.color }}>
              {addon.name}
            </CardTitle>
            <CardDescription className="mt-2 text-gray-400">{addon.description}</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="flex-grow flex flex-col justify-end">
          <div className="flex items-center justify-between mt-4">
            <span className="text-sm font-medium text-gray-300">{addon.price}</span>
            <Switch
              checked={isActive}
              onCheckedChange={(checked) => onToggle(addon.id, checked)}
              disabled={isDisabled}
              style={{
                '--switch-bg-checked': addon.color,
                '--switch-bg-unchecked': '#374151',
              } as React.CSSProperties}
              className="data-[state=checked]:bg-[var(--switch-bg-checked)] data-[state=unchecked]:bg-[var(--switch-bg-unchecked)]"
            />
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};


export default function AddonsSection() {
  const { firestore, user } = useFirebase();
  const [activeAddons, setActiveAddons] = useState<Record<string, boolean>>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user || !firestore) {
      setIsLoading(false);
      return;
    }

    const userDocRef = doc(firestore, 'users', user.uid);
    const unsubscribe: Unsubscribe = onSnapshot(userDocRef, (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        setActiveAddons(data.addons || {});
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [user, firestore]);

  const handleToggleAddon = async (addonId: Addon['id'], active: boolean) => {
    if (!user || !firestore) return;
    
    const userDocRef = doc(firestore, 'users', user.uid);
    try {
      await updateDoc(userDocRef, {
        [`addons.${addonId}`]: active,
      });
      setActiveAddons(prev => ({ ...prev, [addonId]: active }));
    } catch (error) {
      console.error('Failed to update addon status:', error);
    }
  };
  
  if (isLoading) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {Array(4).fill(0).map((_, index) => (
                <Card key={index} className="bg-[#0F0F0F] border border-white/10">
                    <CardHeader>
                        <Skeleton className="h-6 w-3/4" />
                        <Skeleton className="h-4 w-full mt-2" />
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center justify-between mt-4">
                            <Skeleton className="h-4 w-1/4" />
                            <Skeleton className="h-6 w-12" />
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      {addonsData.map((addon, index) => (
        <AddonCard
          key={addon.id}
          addon={addon}
          isActive={!!activeAddons[addon.id]}
          onToggle={handleToggleAddon}
          index={index}
          isDisabled={!user}
        />
      ))}
    </div>
  );
}
