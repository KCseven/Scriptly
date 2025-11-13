import { pricingPlans } from "@/data/mock-data";
import PricingCard from "@/components/PricingCard";

export default function PricingPage() {
  return (
    <div className="py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold font-headline">Find the Perfect Plan</h1>
        <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">
          Whether you're just starting out or running a full-scale production, we have a plan for you.
        </p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto items-start">
        {/* Manually layout free and enterprise on first row, pro and creator on second */}
        <div className="lg:col-span-1">
            <PricingCard plan={pricingPlans[0]} />
        </div>
        <div className="lg:col-span-1">
            <PricingCard plan={pricingPlans[3]} />
        </div>
        <div className="lg:col-span-1">
            <PricingCard plan={pricingPlans[1]} />
        </div>
        <div className="lg:col-span-1">
            <PricingCard plan={pricingPlans[2]} />
        </div>
      </div>
    </div>
  );
}
