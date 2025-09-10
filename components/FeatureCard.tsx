
import React from 'react';
import type { Feature } from '../types';

interface FeatureCardProps {
    feature: Feature;
    onClick: () => void;
}

export const FeatureCard: React.FC<FeatureCardProps> = ({ feature, onClick }) => {
    return (
        <button
            onClick={onClick}
            className="bg-white rounded-lg shadow-md p-4 text-center flex flex-col items-center justify-start
                       hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer
                       focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            aria-label={`Select ${feature.title}`}
        >
            <div className="mb-3 text-green-600">
                {feature.icon}
            </div>
            <h3 className="font-bold text-gray-800 text-base md:text-lg mb-1">{feature.title}</h3>
            <p className="text-gray-500 text-xs md:text-sm">{feature.description}</p>
        </button>
    );
};
