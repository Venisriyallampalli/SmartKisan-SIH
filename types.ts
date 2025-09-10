// FIX: Import ReactElement to use in type definitions, as JSX namespace is not available in .ts files.
import type { ReactElement } from 'react';

export interface Feature {
    id: string;
    title: string;
    description: string;
    icon: ReactElement;
}

export interface Crop {
    cropName: string;
    reasoning: string;
    expectedYield: string;
    profitMargin: string;
}

export interface PestAnalysis {
    issueName: string;
    description: string;
    organicTreatment: string[];
    chemicalTreatment: string[];
    preventiveMeasures: string[];
}

export interface SoilAdvisory {
    analysis: string;
    fertilizerSchedule: {
        timing: string;
        recommendation: string;
    }[];
    organicAlternatives: string[];
}

export interface WeatherAdvisory {
    forecastSummary: string;
    advisory: string;
    warnings: string[];
}

export interface MarketPrice {
    marketName: string;
    pricePerQuintal: string;
    trend: 'Rising' | 'Falling' | 'Stable';
    volumeDemand: string;
    netProfit: string;
    recommendation: 'Sell' | 'Hold' | 'Transport Elsewhere';
    lastUpdated: string;
}

export interface FarmingTask {
    taskName: string;
    description: string;
    timeline: string;
    category: 'Sowing' | 'Irrigation' | 'Fertilization' | 'Pest Control' | 'Harvesting' | 'General';
    resources: string[];
    isCritical: boolean;
}


export interface VoiceResponse {
    response: string;
}