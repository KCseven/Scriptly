
export interface Plan {
  name: string;
  price: string;
  features: string[];
  cta: string;
  color: string;
  isPopular?: boolean;
  limit: number;
  limitScope: 'monthly' | 'daily' | 'none';
  maxDuration: number; // in minutes
}

export const pricingPlans: Plan[] = [
  {
    name: 'Free',
    price: '₹0 / $0',
    features: [
      'Up to 40 scripts/month',
      'Max duration: 2 minutes per script',
      'Basic tones (Funny, Emotional)',
      'Limited templates',
      'Watermarked exports',
    ],
    cta: 'Start Free',
    color: '#A0A0A0', // A more distinct gray
    limit: 40,
    limitScope: 'monthly',
    maxDuration: 2,
  },
  {
    name: 'Pro',
    price: '₹299 / $3.99',
    features: [
      '20 scripts/day',
      'All tones & templates unlocked',
      'No watermark',
      'Faster generation speed',
      'Save & Export scripts',
    ],
    cta: 'Choose Pro',
    color: '#5B21B6',
    isPopular: true,
    limit: 20,
    limitScope: 'daily',
    maxDuration: 5, // Pro can have up to 5 min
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
    limit: Infinity,
    limitScope: 'none',
    maxDuration: 5,
  },
  {
    name: 'Studio',
    price: '₹1,999 / $22.99',
    features: [
      'Team workspace (up to 5 users)',
      'Priority support',
      'Gemini Pro model access',
      'Shared script library',
      'Analytics dashboard',
    ],
    cta: 'Choose Studio',
    color: '#C084FC',
    limit: Infinity,
    limitScope: 'none',
    maxDuration: 10, // Studio has the longest duration
  },
];
