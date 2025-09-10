
import React, { useState } from 'react';
import { getSoilHealthAdvisory } from '../../services/geminiService';
import type { SoilAdvisory } from '../../types';
import { Spinner } from '../common/Spinner';

export const SoilHealthAdvisory: React.FC = () => {
    const [nitrogen, setNitrogen] = useState('');
    const [phosphorus, setPhosphorus] = useState('');
    const [potassium, setPotassium] = useState('');
    const [ph, setPh] = useState('7.0');
    const [advisory, setAdvisory] = useState<SoilAdvisory | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!nitrogen || !phosphorus || !potassium || !ph) {
            setError("Please fill in all fields.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setAdvisory(null);
        try {
            const result = await getSoilHealthAdvisory(nitrogen, phosphorus, potassium, ph);
            setAdvisory(result);
        } catch (err) {
            setError("Failed to get soil advisory. Please check your values.");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div>
            <p className="text-sm text-gray-600 mb-4">Enter your soil test values (e.g., from a Soil Health Card) to get a personalized plan.</p>
            <form onSubmit={handleSubmit} className="space-y-4 mb-6">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Nitrogen (N) kg/ha</label>
                        <input type="number" value={nitrogen} onChange={e => setNitrogen(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Phosphorus (P) kg/ha</label>
                        <input type="number" value={phosphorus} onChange={e => setPhosphorus(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Potassium (K) kg/ha</label>
                        <input type="number" value={potassium} onChange={e => setPotassium(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Soil pH</label>
                        <input type="number" step="0.1" value={ph} onChange={e => setPh(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500" />
                    </div>
                </div>
                <button type="submit" disabled={isLoading} className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:bg-gray-400">
                    {isLoading ? 'Analyzing Soil...' : 'Get Soil Advisory'}
                </button>
            </form>

            {error && <p className="text-red-500 text-center">{error}</p>}
            {isLoading && <Spinner message="Analyzing soil health..."/>}

            {advisory && (
                <div className="space-y-4">
                    <div>
                        <h3 className="font-bold text-gray-800">Soil Analysis</h3>
                        <p className="bg-blue-50 border border-blue-200 p-3 rounded-md text-sm text-blue-800 mt-1">{advisory.analysis}</p>
                    </div>
                    <div>
                        <h3 className="font-bold text-gray-800">Fertilizer Schedule</h3>
                        <ul className="space-y-2 mt-1">
                        {advisory.fertilizerSchedule.map((item, i) => (
                            <li key={i} className="p-3 bg-white rounded-md shadow-sm">
                                <p className="font-semibold text-gray-700">{item.timing}</p>
                                <p className="text-sm text-gray-600">{item.recommendation}</p>
                            </li>
                        ))}
                        </ul>
                    </div>
                    <div>
                        <h3 className="font-bold text-gray-800">Organic Alternatives</h3>
                        <ul className="list-disc list-inside text-gray-600 text-sm mt-1">
                            {advisory.organicAlternatives.map((item, i) => <li key={i}>{item}</li>)}
                        </ul>
                    </div>
                </div>
            )}
        </div>
    );
};
