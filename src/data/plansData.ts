export interface PricingPlan {
  name: string;
  price: string;
  features: string[];
  cta: string;
  color: string;
  isPopular?: boolean;
}

export const pricingPlans: PricingPlan[] = [
  {
    name: 'Free',
    price: '₹0 / $0',
    features: [
      'Up to 40 scripts/month',
      'Max duration: 2 minutes per script',
      'Basic tones (Funny, Emotional)',
      'Limited templates',
      'Watermarked exports',
      'Standard generation speed',
    ],
    cta: 'Start Free',
    color: '#374151',
  },
  {
    name: 'Pro',
    price: '₹299 / $3.99',
    features: [
      '20 scripts/day (unlimited monthly)',
      'All tones & templates unlocked',
      'No watermark',
      'Faster generation speed',
      'Save & Export scripts',
    ],
    cta: 'Choose Pro',
    color: '#5B21B6',
    isPopular: true,
  },
  {
    name: 'Creator',
    price: '₹699 / $8.49',
    features: [
      'Unlimited scripts',
      'Cinematic templates (Ads, Reels, YouTube)',
      'Long-form scripts (up to 5 min)',
      'AI Rewrite + Scene Builder',
      'Custom tones & folders',
    ],
    cta: 'Choose Creator',
    color: '#8B5CF6',
  },
  {
    name: 'Studio',
    price: '₹1,999 / $22.99',
    features: [
      'Team workspace (up to 5 users)',
      'Priority support',
      'Gemini Pro model for faster results',
      'Shared script library',
      'Analytics dashboard',
    ],
    cta: 'Choose Studio',
    color: '#C084FC',
  },
];
