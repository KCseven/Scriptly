import { getPlaceholderImage } from "@/lib/placeholder-images";

export interface Script {
  id: string;
  title: string;
  type: 'Ad Copy' | 'YouTube Intro' | 'Short Film' | 'Reel';
  tone: 'Funny' | 'Emotional' | 'Professional' | 'Cinematic';
  platform: 'YouTube' | 'Instagram' | 'TikTok' | 'Ad';
  preview: string;
  image: {
    src: string;
    hint: string;
  };
  createdAt: string;
}

export const demoScripts: Script[] = [
  {
    id: '1',
    title: 'The Ultimate Coffee Ad',
    type: 'Ad Copy',
    tone: 'Professional',
    platform: 'Ad',
    preview: 'INT. MODERN KITCHEN - DAY. Sunlight streams in. A hand reaches for a sleek coffee machine. The aroma fills the air...',
    image: {
      src: getPlaceholderImage('demo-ad-copy')?.imageUrl || '',
      hint: getPlaceholderImage('demo-ad-copy')?.imageHint || 'product advertisement',
    },
    createdAt: '2024-07-28',
  },
  {
    id: '2',
    title: 'My 2024 Desk Setup!',
    type: 'YouTube Intro',
    tone: 'Cinematic',
    platform: 'YouTube',
    preview: 'A close-up shot of a mechanical keyboard clicking. The camera pans out to reveal a minimalist, high-tech desk setup...',
    image: {
      src: getPlaceholderImage('demo-youtube-intro')?.imageUrl || '',
      hint: getPlaceholderImage('demo-youtube-intro')?.imageHint || 'vlogger setup',
    },
    createdAt: '2024-07-27',
  },
  {
    id: '3',
    title: 'The Last Message',
    type: 'Short Film',
    tone: 'Emotional',
    platform: 'YouTube',
    preview: 'EXT. RAINY STREET - NIGHT. A single streetlight illuminates a phone booth. A man, soaked, hesitates before picking up the receiver...',
    image: {
      src: getPlaceholderImage('demo-short-film')?.imageUrl || '',
      hint: getPlaceholderImage('demo-short-film')?.imageHint || 'cinematic scene',
    },
    createdAt: '2024-07-26',
  },
];

export const savedScripts = [
    ...demoScripts,
    {
        id: '4',
        title: 'Hilarious Cat Reel',
        type: 'Reel',
        tone: 'Funny',
        platform: 'Instagram',
        preview: 'A cat wearing tiny sunglasses stares blankly at a cucumber. The "Oh No" song starts playing...',
        image: {
            src: 'https://picsum.photos/seed/catreel/600/400',
            hint: 'funny cat',
        },
        createdAt: '2024-07-25',
    }
];

export interface PricingPlan {
    name: 'Free' | 'Pro' | 'Creator' | 'Enterprise';
    price: string;
    period: string;
    description: string;
    features: string[];
    isPopular?: boolean;
}

export const pricingPlans: PricingPlan[] = [
    {
        name: 'Free',
        price: '$0',
        period: '/ month',
        description: 'For hobbyists and beginners.',
        features: ['5 script generations per day', 'Basic script templates', 'Community support'],
    },
    {
        name: 'Pro',
        price: '$15',
        period: '/ month',
        description: 'For professionals and frequent users.',
        features: ['Unlimited script generations', 'All script templates', 'Priority email support', 'Save unlimited scripts'],
        isPopular: true,
    },
    {
        name: 'Creator',
        price: '$45',
        period: '/ month',
        description: 'For content creators and teams.',
        features: ['Everything in Pro', 'Team collaboration (3 seats)', 'AI script improvement suggestions', 'Advanced analytics'],
    },
    {
        name: 'Enterprise',
        price: 'Contact Us',
        period: '',
        description: 'For large organizations and studios.',
        features: ['Custom number of seats', 'Dedicated account manager', 'API access', 'On-premise deployment option'],
    },
];
