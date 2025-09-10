
import React from 'react';
import { FeatureCard } from './FeatureCard';
import { features } from '../constants';
import type { Feature } from '../types';

interface DashboardProps {
    onFeatureSelect: (feature: Feature) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onFeatureSelect }) => {
    return (
        <section>
            <div className="text-center mb-8 md:mb-12">
                <h2 className="text-3xl md:text-4xl font-bold text-gray-800">Welcome, Farmer!</h2>
                <p className="text-lg text-gray-600 mt-2">How can we help you today?</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                {features.map((feature) => (
                    <FeatureCard key={feature.id} feature={feature} onClick={() => onFeatureSelect(feature)} />
                ))}
            </div>
        </section>
    );
};
