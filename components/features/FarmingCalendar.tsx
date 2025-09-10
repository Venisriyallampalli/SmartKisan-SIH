import React, { useState } from 'react';
import { getFarmingCalendar } from '../../services/geminiService';
import type { FarmingTask } from '../../types';
import { Spinner } from '../common/Spinner';

const iconClasses = "h-6 w-6 text-white";

const TaskIcon: React.FC<{ category: FarmingTask['category'] }> = ({ category }) => {
    const categoryStyles: Record<FarmingTask['category'], { icon: JSX.Element, bgColor: string }> = {
        'Sowing': { icon: <svg xmlns="http://www.w3.org/2000/svg" className={iconClasses} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15s4 4 9 4 9-4 9-4m-9-4v4m0 0v4m0-4h4m-4 0H7" /></svg>, bgColor: 'bg-yellow-500' },
        'Irrigation': { icon: <svg xmlns="http://www.w3.org/2000/svg" className={iconClasses} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.5 3a1 1 0 01-1 1H11v1a3 3 0 11-6 0V4a1 1 0 01-1-1 2 2 0 10-4 0v1a5 5 0 0010 0V3a2 2 0 10-4 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 12c-3.333 3.333-3.333 5 0 5s3.333-1.667 0-5zm5.5-2.5c2.5 2.5 2.5 4.167 0 4.167s-2.5-1.667 0-4.167z" /></svg>, bgColor: 'bg-blue-500' },
        'Fertilization': { icon: <svg xmlns="http://www.w3.org/2000/svg" className={iconClasses} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>, bgColor: 'bg-purple-500' },
        'Pest Control': { icon: <svg xmlns="http://www.w3.org/2000/svg" className={iconClasses} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>, bgColor: 'bg-red-500' },
        'Harvesting': { icon: <svg xmlns="http://www.w3.org/2000/svg" className={iconClasses} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547a2 2 0 00-.547 1.806l.477 2.387a6 6 0 00.517 3.86l.158.318a6 6 0 00.517 3.86l2.387.477a2 2 0 001.806.547a2 2 0 00.547-1.806l-.477-2.387a6 6 0 00-.517-3.86l-.158-.318a6 6 0 00-.517-3.86l-2.387-.477z" /></svg>, bgColor: 'bg-green-600' },
        'General': { icon: <svg xmlns="http://www.w3.org/2000/svg" className={iconClasses} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>, bgColor: 'bg-gray-500' },
    };
    const style = categoryStyles[category] || categoryStyles['General'];

    return (
        <div className={`h-10 w-10 rounded-full flex items-center justify-center ${style.bgColor} border-4 border-slate-50`}>
            {style.icon}
        </div>
    );
};


export const FarmingCalendar: React.FC = () => {
    const [crop, setCrop] = useState('');
    const [sowingDate, setSowingDate] = useState(new Date().toISOString().split('T')[0]);
    const [landArea, setLandArea] = useState('');
    const [irrigation, setIrrigation] = useState('Drip Irrigation');
    const [fertilizerType, setFertilizerType] = useState('Chemical');
    const [pestHistory, setPestHistory] = useState('');
    const [labor, setLabor] = useState('');
    const [tasks, setTasks] = useState<FarmingTask[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!crop || !sowingDate || !landArea || !labor) {
            setError("Please fill in all required fields.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setTasks([]);
        try {
            const result = await getFarmingCalendar(crop, sowingDate, landArea, irrigation, fertilizerType, pestHistory, labor);
            setTasks(result.tasks);
        } catch (err) {
            setError("Failed to generate calendar. Please try again.");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div>
            <p className="text-sm text-gray-600 mb-4">Enter details about your farm to generate a personalized and resource-aware crop schedule.</p>
            <form onSubmit={handleSubmit} className="space-y-4 mb-6">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="crop" className="block text-sm font-medium text-gray-700">Crop Name (e.g., Wheat)</label>
                        <input type="text" id="crop" value={crop} onChange={e => setCrop(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500" />
                    </div>
                    <div>
                        <label htmlFor="sowing-date" className="block text-sm font-medium text-gray-700">Sowing Date</label>
                        <input type="date" id="sowing-date" value={sowingDate} onChange={e => setSowingDate(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500" />
                    </div>
                    <div>
                        <label htmlFor="landArea" className="block text-sm font-medium text-gray-700">Land Area (acres)</label>
                        <input type="number" id="landArea" value={landArea} onChange={e => setLandArea(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500" />
                    </div>
                     <div>
                        <label htmlFor="labor" className="block text-sm font-medium text-gray-700">Labor Availability (workers)</label>
                        <input type="number" id="labor" value={labor} onChange={e => setLabor(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500" />
                    </div>
                    <div>
                        <label htmlFor="irrigation" className="block text-sm font-medium text-gray-700">Irrigation Preference</label>
                        <select id="irrigation" value={irrigation} onChange={e => setIrrigation(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500">
                           <option>Drip Irrigation</option>
                           <option>Sprinkler Irrigation</option>
                           <option>Canal/Flood Irrigation</option>
                           <option>Rain-fed</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="fertilizerType" className="block text-sm font-medium text-gray-700">Fertilizer Type</label>
                        <select id="fertilizerType" value={fertilizerType} onChange={e => setFertilizerType(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500">
                           <option>Chemical (Urea, DAP)</option>
                           <option>Organic (Compost, Manure)</option>
                           <option>Mixed</option>
                        </select>
                    </div>
                     <div className="md:col-span-2">
                        <label htmlFor="pestHistory" className="block text-sm font-medium text-gray-700">Pest/Disease History (Optional)</label>
                        <textarea id="pestHistory" value={pestHistory} onChange={e => setPestHistory(e.target.value)} rows={2} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500" placeholder="e.g., Whitefly issues last season"></textarea>
                    </div>
                </div>
                <button type="submit" disabled={isLoading} className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:bg-gray-400">
                    {isLoading ? 'Generating Calendar...' : 'Generate Smart Calendar'}
                </button>
            </form>

            {error && <p className="text-red-500 text-center">{error}</p>}
            {isLoading && <Spinner message="Building your personalized crop calendar..."/>}

            {tasks.length > 0 && (
                <div className="space-y-2">
                    <h3 className="text-lg font-bold text-gray-800">Your Smart Schedule for {crop}:</h3>
                    <div className="border-l-4 border-slate-200 ml-5 pt-4">
                        {tasks.map((task, index) => (
                            <div key={index} className="relative mb-6">
                                <div className="absolute -left-[28px] top-0">
                                     <TaskIcon category={task.category} />
                                </div>
                                <div className={`ml-10 p-4 bg-white rounded-lg shadow-md ${task.isCritical ? 'border-l-4 border-red-500' : 'border-l-4 border-green-500'}`}>
                                    <p className="font-bold text-gray-700">{task.timeline}</p>
                                    <div className="flex justify-between items-center">
                                        <h4 className="font-semibold text-gray-800 text-lg">{task.taskName}</h4>
                                         {task.isCritical && (
                                            <span className="bg-red-100 text-red-800 text-xs font-bold px-2 py-1 rounded-full">CRITICAL</span>
                                        )}
                                    </div>
                                    <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                                    {task.resources.length > 0 && (
                                      <div className="mt-3 pt-3 border-t border-slate-200">
                                        <h5 className="text-xs font-bold text-gray-500 uppercase">Resources Needed</h5>
                                        <ul className="list-disc list-inside text-sm text-gray-600 mt-1 space-y-1">
                                          {task.resources.map((res, i) => <li key={i}>{res}</li>)}
                                        </ul>
                                      </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};