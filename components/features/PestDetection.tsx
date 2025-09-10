
import React, { useState, useCallback } from 'react';
import { analyzePlantDisease } from '../../services/geminiService';
import type { PestAnalysis } from '../../types';
import { Spinner } from '../common/Spinner';

const fileToGenerativePart = async (file: File) => {
    const base64EncodedDataPromise = new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
        reader.readAsDataURL(file);
    });
    return {
        inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
    };
};

export const PestDetection: React.FC = () => {
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [analysis, setAnalysis] = useState<PestAnalysis | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            setPreviewUrl(URL.createObjectURL(file));
            setAnalysis(null);
            setError(null);
        }
    };

    const handleAnalyze = useCallback(async () => {
        if (!imageFile) {
            setError("Please select an image first.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setAnalysis(null);

        try {
            const imagePart = await fileToGenerativePart(imageFile);
            const result = await analyzePlantDisease(imagePart.inlineData);
            setAnalysis(result);
        } catch (err) {
            setError("Failed to analyze the image. Please try another one.");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, [imageFile]);

    return (
        <div>
            <div className="mb-4 p-4 border-2 border-dashed border-gray-300 rounded-lg text-center">
                <input type="file" id="plant-image" accept="image/*" onChange={handleFileChange} className="hidden" />
                <label htmlFor="plant-image" className="cursor-pointer bg-white text-green-600 font-semibold py-2 px-4 border border-green-300 rounded-md hover:bg-green-50">
                    Choose an Image
                </label>
                {previewUrl && <img src={previewUrl} alt="Plant preview" className="mt-4 max-h-48 mx-auto rounded-lg" />}
            </div>
            
            <button onClick={handleAnalyze} disabled={!imageFile || isLoading} className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:bg-gray-400">
                {isLoading ? 'Analyzing...' : 'Analyze Plant Health'}
            </button>

            {error && <p className="text-red-500 text-center mt-4">{error}</p>}
            {isLoading && <Spinner message="AI is inspecting your plant..."/>}

            {analysis && (
                <div className="mt-6 space-y-4">
                     <div className={`p-4 rounded-lg ${analysis.issueName === 'Healthy' ? 'bg-green-100' : 'bg-red-100'}`}>
                        <h3 className={`text-lg font-bold ${analysis.issueName === 'Healthy' ? 'text-green-800' : 'text-red-800'}`}>
                            Analysis Result: {analysis.issueName}
                        </h3>
                        <p className={`mt-1 text-sm ${analysis.issueName === 'Healthy' ? 'text-green-700' : 'text-red-700'}`}>
                            {analysis.description}
                        </p>
                    </div>

                    {analysis.issueName !== 'Healthy' && (
                        <>
                            <div>
                                <h4 className="font-bold text-gray-800">Organic Treatments</h4>
                                <ul className="list-disc list-inside text-gray-600 text-sm mt-1">
                                    {analysis.organicTreatment.map((item, i) => <li key={i}>{item}</li>)}
                                </ul>
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-800">Chemical Treatments</h4>
                                <ul className="list-disc list-inside text-gray-600 text-sm mt-1">
                                    {analysis.chemicalTreatment.map((item, i) => <li key={i}>{item}</li>)}
                                </ul>
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-800">Preventive Measures</h4>
                                <ul className="list-disc list-inside text-gray-600 text-sm mt-1">
                                    {analysis.preventiveMeasures.map((item, i) => <li key={i}>{item}</li>)}
                                </ul>
                            </div>
                        </>
                    )}
                </div>
            )}
        </div>
    );
};
