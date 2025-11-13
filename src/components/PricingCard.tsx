import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import type { PricingPlan } from "@/data/mock-data";
import { cn } from "@/lib/utils";

interface PricingCardProps {
  plan: PricingPlan;
}

export default function PricingCard({ plan }: PricingCardProps) {
  return (
    <Card className={cn("flex flex-col", plan.isPopular ? "border-primary shadow-primary/20" : "")}>
      <CardHeader>
        {plan.isPopular && <div className="text-xs font-bold text-primary text-center mb-2">MOST POPULAR</div>}
        <CardTitle className="font-headline text-2xl">{plan.name}</CardTitle>
        <div className="flex items-baseline">
            <span className="text-4xl font-bold">{plan.price}</span>
            {plan.period && <span className="text-muted-foreground">{plan.period}</span>}
        </div>
        <CardDescription>{plan.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        <ul className="space-y-3">
          {plan.features.map((feature, index) => (
            <li key={index} className="flex items-center">
              <Check className="h-4 w-4 text-primary mr-2" />
              <span className="text-sm text-muted-foreground">{feature}</span>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter>
        <Button className={cn("w-full", plan.isPopular ? "bg-primary hover:bg-primary/90" : "bg-accent hover:bg-accent/90 text-accent-foreground")}>
          {plan.name === "Enterprise" ? "Contact Sales" : "Upgrade Now"}
        </Button>
      </CardFooter>
    </Card>
  );
}
