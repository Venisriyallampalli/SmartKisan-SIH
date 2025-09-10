
import React, { useState } from 'react';
import { getWeatherAdvisory } from '../../services/geminiService';
import type { WeatherAdvisory } from '../../types';
import { Spinner } from '../common/Spinner';
import { LocationInput } from '../common/LocationInput';

export const WeatherFarmingAlerts: React.FC = () => {
    const [location, setLocation] = useState('');
    const [cropType, setCropType] = useState('');
    const [cropStage, setCropStage] = useState('Germination/Vegetative');
    const [additionalInfo, setAdditionalInfo] = useState('');
    const [advisory, setAdvisory] = useState<WeatherAdvisory | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!location || !cropType) {
            setError("Please provide your location and crop type.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setAdvisory(null);
        try {
            const result = await getWeatherAdvisory(location, cropType, cropStage, additionalInfo);
            setAdvisory(result);
        } catch (err) {
            setError("Failed to get weather advisory. Please try again.");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div>
            <p className="text-sm text-gray-600 mb-4">Get a predictive advisory for the week ahead based on your crop's specific stage.</p>
            <form onSubmit={handleSubmit} className="space-y-4 mb-6">
                <LocationInput
                    id="location"
                    label="Your Location"
                    value={location}
                    onChange={setLocation}
                    placeholder="Enter location or use GPS"
                />
                <div>
                    <label htmlFor="cropType" className="block text-sm font-medium text-gray-700">Crop Type</label>
                    <input 
                        type="text" 
                        id="cropType" 
                        value={cropType} 
                        onChange={e => setCropType(e.target.value)} 
                        className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                        placeholder="e.g., Tomato, Wheat" 
                    />
                </div>
                <div>
                    <label htmlFor="cropStage" className="block text-sm font-medium text-gray-700">Current Crop Stage</label>
                    <select 
                        id="cropStage" 
                        value={cropStage} 
                        onChange={e => setCropStage(e.target.value)} 
                        className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                    >
                        <option>Sowing/Planting</option>
                        <option>Germination/Vegetative</option>
                        <option>Flowering</option>
                        <option>Fruiting/Maturity</option>
                        <option>Harvesting</option>
                    </select>
                </div>
                 <div>
                    <label htmlFor="additionalInfo" className="block text-sm font-medium text-gray-700">Additional Info (Optional)</label>
                    <textarea 
                        id="additionalInfo" 
                        value={additionalInfo} 
                        onChange={e => setAdditionalInfo(e.target.value)} 
                        rows={2}
                        className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                        placeholder="e.g., Using drip irrigation, noticed some leaf yellowing"
                    ></textarea>
                </div>
                <button type="submit" disabled={isLoading} className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:bg-gray-400">
                    {isLoading ? 'Generating Advisory...' : 'Get Predictive Advisory'}
                </button>
            </form>

            {error && <p className="text-red-500 text-center">{error}</p>}
            {isLoading && <Spinner message="Fetching weather data & generating advisory..."/>}

            {advisory && (
                <div className="space-y-4 mt-6">
                     <div>
                        <h3 className="font-bold text-gray-800">Predicted Weather for the Week</h3>
                        <p className="bg-yellow-50 border border-yellow-200 p-3 rounded-md text-sm text-yellow-800 mt-1">
                            {advisory.forecastSummary}
                        </p>
                    </div>
                     <div>
                        <h3 className="font-bold text-gray-800">Your 7-Day Farming Advisory</h3>
                        <div className="bg-blue-50 border border-blue-200 p-3 rounded-md text-sm text-blue-800 mt-1"
                             dangerouslySetInnerHTML={{ __html: advisory.advisory.replace(/\* /g, '<p class="mb-1">&bull; ').replace(/\n/g, '</p>') }}
                        ></div>

                    </div>
                    {advisory.warnings.length > 0 && (
                        <div>
                            <h3 className="font-bold text-red-800">Urgent Warnings for the Week</h3>
                            <ul className="space-y-2 mt-1">
                            {advisory.warnings.map((warning, i) => (
                                <li key={i} className="p-3 bg-red-100 border border-red-200 text-red-800 rounded-md flex items-start">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.21 3.03-1.742 3.03H4.42c-1.532 0-2.492-1.696-1.742-3.03l5.58-9.92zM10 13a1 1 0 110-2 1 1 0 010 2zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                    </svg>
                                    <span>{warning}</span>
                                </li>
                            ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};