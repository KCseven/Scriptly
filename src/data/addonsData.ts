
export interface Addon {
  name: string;
  id: 'voiceNarration' | 'multiLanguage' | 'customTemplate' | 'adOptimization';
  description: string;
  price: string;
  cta: string;
  color: string;
}

export const addonsData: Addon[] = [
  {
    name: 'AI Voice Narration',
    id: 'voiceNarration',
    description: 'Generate realistic AI voiceovers for your scripts',
    price: 'Optional, manual activation',
    cta: 'Activate',
    color: '#F472B6',
  },
  {
    name: 'Multi-language Pack',
    id: 'multiLanguage',
    description: 'Add 20+ languages for scripts',
    price: 'Optional, manual activation',
    cta: 'Activate',
    color: '#34D399',
  },
  {
    name: 'Custom Script Template',
    id: 'customTemplate',
    description: 'Tailored script structures for your brand',
    price: 'Optional, manual activation',
    cta: 'Activate',
    color: '#FBBF24',
  },
  {
    name: 'Ad Optimization Module',
    id: 'adOptimization',
    description: 'Converts scripts into ad-ready format',
    price: 'Optional, manual activation',
    cta: 'Activate',
    color: '#60A5FA',
  },
];
