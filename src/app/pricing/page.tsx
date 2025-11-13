
'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Check, Loader2 } from 'lucide-react';
import { pricingPlans, Plan } from '@/data/plansData';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useFirebase } from '@/firebase';
import AddonsSection from '@/components/pricing/AddonsSection';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { doc, onSnapshot, Unsubscribe } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';

const PricingCard = ({ plan, index }: { plan: Plan; index: number }) => {
  const isPopular = plan.name === 'Pro';

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className={cn(
        'relative group w-full h-full p-0.5 rounded-2xl overflow-hidden',
        'bg-gradient-to-b from-white/10 to-transparent'
      )}
    >
      <div
        className={cn(
          'absolute inset-0 group-hover:opacity-100 transition-opacity duration-500 opacity-0',
          'bg-gradient-to-br from-transparent via-transparent to-white/10'
        )}
        style={{ '--glow-color': plan.color } as React.CSSProperties}
      />
      <div className="relative w-full h-full bg-card rounded-[15px] p-6 flex flex-col">
        {isPopular && (
          <div className="absolute top-0 -translate-y-1/2 left-1/2 -translate-x-1/2">
            <div
              className="px-4 py-1 text-xs font-semibold text-white rounded-full"
              style={{ backgroundColor: plan.color }}
            >
              Most Popular
            </div>
          </div>
        )}

        <div className="text-center pt-4">
          <h3
            className="text-2xl font-bold"
            style={{ color: plan.color }}
          >
            {plan.name}
          </h3>
          <p className="mt-2 text-4xl font-extrabold text-white">
            {plan.price}
          </p>
        </div>

        <ul className="mt-8 space-y-4 flex-grow">
          {plan.features.map((feature, i) => (
            <li key={i} className="flex items-start">
              <Check
                className="w-4 h-4 mr-3 mt-1 flex-shrink-0"
                style={{ color: plan.color }}
              />
              <span className="text-gray-300">{feature}</span>
            </li>
          ))}
        </ul>

        <div className="mt-8">
          <Button
            className="w-full h-12 text-lg font-bold text-white transition-all duration-300 rounded-lg group-hover:shadow-[0_0_20px] group-hover:shadow-purple-500/50"
            style={{ backgroundColor: plan.color }}
          >
            {plan.cta}
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

const UserPlanInfo = () => {
    const { firestore, user } = useFirebase();
    const [userData, setUserData] = useState<{ plan: string, scriptsUsedThisMonth: number } | null>(null);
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
                setUserData({
                    plan: data.plan || 'free',
                    scriptsUsedThisMonth: data.scriptsUsedThisMonth || 0,
                });
            }
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [user, firestore]);

    if (!user) {
        return (
            <div className="text-center text-gray-400">
                Log in to see your current plan and usage.
            </div>
        )
    }

    if (isLoading) {
        return (
             <Card className="bg-card/50 border-white/10">
                <CardContent className="p-6 text-center">
                    <Skeleton className="h-6 w-1/2 mx-auto mb-4" />
                    <Skeleton className="h-4 w-3/4 mx-auto" />
                </CardContent>
            </Card>
        )
    }
    
    const currentPlan = pricingPlans.find(p => p.name.toLowerCase() === userData?.plan.toLowerCase());

    return (
        <Card className="bg-card/50 border-white/10">
            <CardContent className="p-6 text-center">
                <p className="text-xl font-bold text-white">
                    Current Plan: <span className="capitalize" style={{ color: currentPlan?.color || '#FFFFFF' }}>{userData?.plan}</span>
                </p>
                <p className="mt-2 text-gray-300">
                    Scripts used this month: {userData?.scriptsUsedThisMonth}
                </p>
            </CardContent>
        </Card>
    )
}

export default function PricingPage() {
  return (
    <div className="w-full py-12 md:py-20 bg-grid-white/[0.05] relative">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(30,30,40,0.4) 0%, rgba(15,15,15,0) 70%)',
        }}
      />
      <div className="container mx-auto px-4 relative z-10 space-y-20">
        <div className="text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold text-white">
            Choose Your Plan
          </h1>
          <p className="mt-4 text-lg text-gray-400 max-w-2xl mx-auto">
            Pick the plan that fits your creative journey.
          </p>
        </div>
        
        <UserPlanInfo />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
          {pricingPlans.map((plan, index) => (
            <PricingCard key={plan.name} plan={plan} index={index} />
          ))}
        </div>

        <div>
            <div className="text-center mb-12">
                <h2 className="text-3xl md:text-4xl font-extrabold text-white">
                    Power-Up with Add-ons
                </h2>
                <p className="mt-4 text-lg text-gray-400 max-w-2xl mx-auto">
                    Enhance your creative workflow with these powerful tools.
                </p>
            </div>
            <AddonsSection />
        </div>
      </div>
    </div>
  );
}
