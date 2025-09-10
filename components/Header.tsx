
import React from 'react';

const LeafIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-500" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 000 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
        <path d="M10 2a8 8 0 100 16 8 8 0 000-16zM3.67 6.052a.5.5 0 01.632-.328l1.685.674A4.002 4.002 0 0110 4.5c1.32 0 2.5.634 3.253 1.62l1.39-1.39a.5.5 0 01.707.707l-1.39 1.39A4.002 4.002 0 0115.5 10c0 1.32-.634 2.5-1.62 3.253l1.39 1.39a.5.5 0 01-.707.707l-1.39-1.39A4.002 4.002 0 0110 15.5c-1.32 0-2.5-.634-3.253-1.62l-1.685.674a.5.5 0 01-.328-.96l1.373-.549A3.98 3.98 0 014.5 10c0-.4.06-.79.176-1.164L3.28 7.464a.5.5 0 01.39-.912z" />
    </svg>
);


export const Header: React.FC = () => {
    return (
        <header className="bg-white shadow-md">
            <div className="container mx-auto px-4 py-4 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
                        Smart<span className="text-green-600">Kisan</span>
                    </h1>
                </div>
                <div className="text-sm text-gray-500 hidden md:block">
                    AI-Powered Crop Advisory
                </div>
            </div>
        </header>
    );
};
