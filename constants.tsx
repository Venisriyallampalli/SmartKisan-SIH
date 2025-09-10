import React from 'react';
import type { Feature } from './types';

const iconClasses = "h-12 w-12 md:h-16 md:w-16";

export const voiceAssistantFeature: Feature = {
    id: 'voice-assistant',
    title: 'AI Voice Assistant',
    description: 'Supports English, Hindi, Marathi, Bengali, and more.',
    icon: <svg xmlns="http://www.w3.org/2000/svg" className={iconClasses} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11a7 7 0 01-14 0m7 10v-3m0 0a2 2 0 100-4 2 2 0 000 4zm-7 0a9 9 0 0014 0" /></svg>
};

export const features: Feature[] = [
    {
        id: 'crop-recommendation',
        title: 'Crop Recommendation',
        description: 'Get AI suggestions for the best crops for your land.',
        icon: <svg xmlns="http://www.w3.org/2000/svg" className={iconClasses} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10m-2-1a8 8 0 0112.313-1.313M11 4v1m0 16v1m-7-8H3m18 0h-1M6.343 7.343L5.636 6.636m12.728 12.728l-.707-.707M6.343 17.657l-.707.707m12.728-12.728l.707-.707" /></svg>
    },
    {
        id: 'pest-detection',
        title: 'Pest & Disease Detection',
        description: 'Upload a photo to identify crop issues instantly.',
        icon: <svg xmlns="http://www.w3.org/2000/svg" className={iconClasses} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
    },
    {
        id: 'soil-health',
        title: 'Soil Health Advisory',
        description: 'Personalized fertilizer and soil improvement plans.',
        icon: <svg xmlns="http://www.w3.org/2000/svg" className={iconClasses} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.871 4A17.926 17.926 0 003 12c0 2.874.673 5.596 1.871 8m14.258-16A17.926 17.926 0 0121 12c0 2.874-.673 5.596-1.871 8M12 21a9 9 0 100-18 9 9 0 000 18z" /></svg>
    },
    {
        id: 'weather-alerts',
        title: 'Weather Alerts',
        description: 'Hyperlocal forecasts and farming advisories.',
        icon: <svg xmlns="http://www.w3.org/2000/svg" className={iconClasses} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" /></svg>
    },
    {
        id: 'market-prices',
        title: 'Market Prices',
        description: 'Check real-time prices for your crops in nearby markets.',
        icon: <svg xmlns="http://www.w3.org/2000/svg" className={iconClasses} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
    },
    {
        id: 'farming-calendar',
        title: 'Farming Calendar',
        description: 'Get a personalized schedule for all your farming tasks.',
        icon: <svg xmlns="http://www.w3.org/2000/svg" className={iconClasses} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
    },
];