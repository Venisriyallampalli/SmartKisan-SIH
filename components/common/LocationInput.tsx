import React, { useState, useCallback } from 'react';
import { reverseGeocode } from '../../services/geminiService';

interface LocationInputProps {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
}

const GeolocationIcon: React.FC<{isGeolocating: boolean}> = ({ isGeolocating }) => {
    if (isGeolocating) {
        return (
            <div className="w-5 h-5 border-2 border-green-500 border-t-transparent rounded-full animate-spin"></div>
        );
    }
    return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v.01M12 20v.01M4 12h.01M20 12h.01M12 8a4 4 0 100 8 4 4 0 000-8z" />
        </svg>
    );
};


export const LocationInput: React.FC<LocationInputProps> = ({ id, label, value, onChange, placeholder }) => {
    const [isGeolocating, setIsGeolocating] = useState(false);
    const [geoError, setGeoError] = useState<string | null>(null);

    const handleGeolocate = useCallback(() => {
        if (!navigator.geolocation) {
            setGeoError("Geolocation is not supported by your browser.");
            return;
        }

        setIsGeolocating(true);
        setGeoError(null);

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                try {
                    const locationName = await reverseGeocode(position.coords.latitude, position.coords.longitude);
                    onChange(locationName);
                } catch (err) {
                    console.error("Reverse geocoding failed:", err);
                    setGeoError("Could not determine location name.");
                } finally {
                    setIsGeolocating(false);
                }
            },
            (error) => {
                switch (error.code) {
                    case error.PERMISSION_DENIED:
                        setGeoError("Geolocation permission denied.");
                        break;
                    case error.POSITION_UNAVAILABLE:
                        setGeoError("Location information is unavailable.");
                        break;
                    case error.TIMEOUT:
                        setGeoError("Location request timed out.");
                        break;
                    default:
                        setGeoError("An unknown error occurred.");
                        break;
                }
                setIsGeolocating(false);
            },
            { timeout: 10000 }
        );
    }, [onChange]);

    return (
        <div>
            <label htmlFor={id} className="block text-sm font-medium text-gray-700">{label}</label>
            <div className="mt-1 relative rounded-md shadow-sm">
                <input 
                    type="text" 
                    id={id} 
                    value={value} 
                    onChange={e => onChange(e.target.value)} 
                    className="block w-full px-3 py-2 bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500 pr-10"
                    placeholder={placeholder}
                    aria-describedby={geoError ? `${id}-error` : undefined}
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                    <button
                        type="button"
                        onClick={handleGeolocate}
                        disabled={isGeolocating}
                        className="text-green-600 hover:text-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 rounded-full p-1 disabled:cursor-not-allowed disabled:opacity-50"
                        aria-label="Use current location"
                    >
                        <GeolocationIcon isGeolocating={isGeolocating} />
                    </button>
                </div>
            </div>
            {geoError && <p id={`${id}-error`} className="mt-1 text-xs text-red-500">{geoError}</p>}
        </div>
    );
};