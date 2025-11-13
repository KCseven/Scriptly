'use client';

import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { pricingPlans, PricingPlan } from '@/data/plansData';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const PricingCard = ({ plan, index }: { plan: PricingPlan; index: number }) => {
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
      <div className="relative w-full h-full bg-[#0F0F0F] rounded-[15px] p-6 flex flex-col">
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
            {plan.price.split('/')[0]}
            <span className="text-base font-medium text-gray-400">/ month</span>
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

export default function PricingPage() {
  return (
    <div className="w-full py-12 md:py-20 bg-grid-white/[0.05] relative">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(30,30,40,0.4) 0%, rgba(15,15,15,0) 70%)',
        }}
      />
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold text-white">
            Choose Your Plan
          </h1>
          <p className="mt-4 text-lg text-gray-400 max-w-2xl mx-auto">
            Pick the plan that fits your creative journey.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
          {pricingPlans.map((plan, index) => (
            <PricingCard key={plan.name} plan={plan} index={index} />
          ))}
        </div>
      </div>
    </div>
  );
}
