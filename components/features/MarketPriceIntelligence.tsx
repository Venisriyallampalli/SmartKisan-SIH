import React, { useState } from 'react';
import { getMarketPrices } from '../../services/geminiService';
import type { MarketPrice } from '../../types';
import { Spinner } from '../common/Spinner';
import { LocationInput } from '../common/LocationInput';

const TrendIndicator: React.FC<{ trend: 'Rising' | 'Falling' | 'Stable' }> = ({ trend }) => {
    if (trend === 'Rising') {
        return <span className="text-green-600 flex items-center text-sm font-semibold">&uarr; Rising</span>;
    }
    if (trend === 'Falling') {
        return <span className="text-red-600 flex items-center text-sm font-semibold">&darr; Falling</span>;
    }
    return <span className="text-gray-600 flex items-center text-sm font-semibold">&ndash; Stable</span>;
};

const RecommendationBadge: React.FC<{ recommendation: MarketPrice['recommendation'] }> = ({ recommendation }) => {
    const baseClasses = "px-2 py-1 text-xs font-bold rounded-full inline-block";
    if (recommendation === 'Sell') {
        return <span className={`${baseClasses} bg-green-100 text-green-800`}>Sell</span>;
    }
    if (recommendation === 'Hold') {
        return <span className={`${baseClasses} bg-yellow-100 text-yellow-800`}>Hold</span>;
    }
    return <span className={`${baseClasses} bg-blue-100 text-blue-800`}>Transport</span>;
};


export const MarketPriceIntelligence: React.FC = () => {
    const [location, setLocation] = useState('');
    const [crop, setCrop] = useState('');
    const [quantity, setQuantity] = useState('');
    const [quality, setQuality] = useState('Grade A');
    const [transport, setTransport] = useState(true);
    const [prices, setPrices] = useState<MarketPrice[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!location || !crop || !quantity) {
            setError("Please fill in location, crop, and quantity.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setPrices([]);
        try {
            const result = await getMarketPrices(location, crop, quantity, quality, transport);
            setPrices(result.prices);
        } catch (err) {
            setError("Failed to fetch market prices. Please try again.");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const bestProfitValue = prices.length > 0
    ? Math.max(...prices.map(p => parseFloat(p.netProfit.replace(/[^0-9.-]+/g, "")) || 0))
    : null;


    return (
        <div>
            <form onSubmit={handleSubmit} className="space-y-4 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <LocationInput
                        id="location"
                        label="Your Location (e.g., Pune)"
                        value={location}
                        onChange={setLocation}
                        placeholder="Enter location or use GPS"
                    />
                    <div>
                        <label htmlFor="crop" className="block text-sm font-medium text-gray-700">Crop Name (e.g., Onion)</label>
                        <input type="text" id="crop" value={crop} onChange={e => setCrop(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500" />
                    </div>
                     <div>
                        <label htmlFor="quantity" className="block text-sm font-medium text-gray-700">Quantity to Sell (quintals)</label>
                        <input type="number" id="quantity" value={quantity} onChange={e => setQuantity(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500" />
                    </div>
                    <div>
                        <label htmlFor="quality" className="block text-sm font-medium text-gray-700">Quality Grade</label>
                        <select id="quality" value={quality} onChange={e => setQuality(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500">
                            <option>Grade A</option>
                            <option>Grade B</option>
                            <option>Grade C</option>
                        </select>
                    </div>
                </div>
                 <div className="flex items-center justify-between bg-white p-3 rounded-md border">
                    <span className="text-sm font-medium text-gray-700">Transport Available?</span>
                    <button type="button" onClick={() => setTransport(!transport)} className={`${transport ? 'bg-green-600' : 'bg-gray-200'} relative inline-flex items-center h-6 rounded-full w-11 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500`} aria-pressed={transport}>
                        <span className={`${transport ? 'translate-x-6' : 'translate-x-1'} inline-block w-4 h-4 transform bg-white rounded-full transition-transform`} />
                    </button>
                </div>

                <button type="submit" disabled={isLoading} className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:bg-gray-400">
                    {isLoading ? 'Fetching Analysis...' : 'Get Market Analysis'}
                </button>
            </form>

            {error && <p className="text-red-500 text-center">{error}</p>}
            {isLoading && <Spinner message="Analyzing market data..."/>}

            {prices.length > 0 && (
                 <div className="space-y-4">
                    <h3 className="text-lg font-bold text-gray-800">Market Analysis for {quantity} quintals of {crop}:</h3>
                     {prices.map((price, index) => {
                         const currentProfitValue = parseFloat(price.netProfit.replace(/[^0-9.-]+/g, "")) || 0;
                         const isBestOption = currentProfitValue === bestProfitValue;
                         return (
                            <div key={index} className={`bg-white p-4 rounded-lg shadow-md transition-all duration-300 ${isBestOption ? 'border-2 border-green-500 transform scale-105' : 'border border-gray-200'}`}>
                                {isBestOption && (
                                    <div className="text-xs font-bold text-white bg-green-500 inline-block px-3 py-1 rounded-full -mt-7 -ml-2 mb-2 shadow-lg">
                                        BEST OPTION
                                    </div>
                                )}
                                <div className="flex justify-between items-start">
                                    <h4 className="font-bold text-lg text-gray-800">{price.marketName}</h4>
                                    <RecommendationBadge recommendation={price.recommendation} />
                                </div>
                                <p className="text-xs text-gray-500 mb-3">Last Updated: {price.lastUpdated}</p>
                                
                                <div className="grid grid-cols-2 gap-4 text-center">
                                    <div className="p-2 bg-slate-50 rounded-md">
                                        <div className="text-sm text-gray-500">Price / Quintal</div>
                                        <div className="text-xl font-bold text-gray-800">{price.pricePerQuintal}</div>
                                        <TrendIndicator trend={price.trend} />
                                    </div>
                                    <div className="p-2 bg-slate-50 rounded-md">
                                        <div className="text-sm text-gray-500">Est. Net Profit</div>
                                        <div className="text-xl font-bold text-green-600">{price.netProfit}</div>
                                        <div className="text-sm text-gray-500">Demand: <span className="font-semibold">{price.volumeDemand}</span></div>
                                    </div>
                                </div>
                            </div>
                         );
                    })}
                </div>
            )}
        </div>
    );
};