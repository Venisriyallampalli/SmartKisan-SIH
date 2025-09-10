
import React, { useState } from 'react';
import { getCropRecommendations } from '../../services/geminiService';
import type { Crop } from '../../types';
import { Spinner } from '../common/Spinner';
import { LocationInput } from '../common/LocationInput';

export const CropRecommendation: React.FC = () => {
    const [location, setLocation] = useState('');
    const [soilType, setSoilType] = useState('Loamy');
    const [landSize, setLandSize] = useState('');
    const [season, setSeason] = useState('Kharif (Monsoon)');
    const [recommendations, setRecommendations] = useState<Crop[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!location || !landSize) {
            setError("Please fill in all fields.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setRecommendations([]);
        try {
            const result = await getCropRecommendations(location, soilType, landSize, season);
            setRecommendations(result.crops);
        } catch (err) {
            setError("Failed to get recommendations. Please try again.");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div>
            <form onSubmit={handleSubmit} className="space-y-4 mb-6">
                <LocationInput
                    id="location"
                    label="Location (e.g., Nashik, Maharashtra)"
                    value={location}
                    onChange={setLocation}
                    placeholder="Enter location or use GPS"
                />
                 <div>
                    <label htmlFor="season" className="block text-sm font-medium text-gray-700">Season</label>
                    <select id="season" value={season} onChange={e => setSeason(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500">
                        <option>Kharif (Monsoon)</option>
                        <option>Rabi (Winter)</option>
                        <option>Zaid (Summer)</option>
                    </select>
                </div>
                 <div>
                    <label htmlFor="soilType" className="block text-sm font-medium text-gray-700">Soil Type</label>
                    <select id="soilType" value={soilType} onChange={e => setSoilType(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500">
                        <option>Loamy</option>
                        <option>Clay</option>
                        <option>Sandy</option>
                        <option>Silty</option>
                        <option>Alluvial</option>
                    </select>
                </div>
                <div>
                    <label htmlFor="landSize" className="block text-sm font-medium text-gray-700">Land Size (in acres)</label>
                    <input type="number" id="landSize" value={landSize} onChange={e => setLandSize(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500" />
                </div>
                <button type="submit" disabled={isLoading} className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-400">
                    {isLoading ? 'Getting Recommendations...' : 'Get Recommendations'}
                </button>
            </form>
            {error && <p className="text-red-500 text-center">{error}</p>}
            {isLoading && <Spinner message="Finding the best crops for you..."/>}
            {recommendations.length > 0 && (
                <div className="space-y-4">
                    <h3 className="text-lg font-bold text-gray-800">Top Recommendations:</h3>
                    {recommendations.map((crop, index) => (
                        <div key={index} className="bg-white p-4 rounded-lg shadow">
                            <h4 className="font-bold text-green-700">{index + 1}. {crop.cropName}</h4>
                            <p className="text-sm text-gray-600 mt-1"><strong className="text-gray-800">Reasoning:</strong> {crop.reasoning}</p>
                            <div className="flex justify-between text-sm mt-2">
                                <span><strong>Yield:</strong> {crop.expectedYield}</span>
                                <span><strong>Profit:</strong> {crop.profitMargin}</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
