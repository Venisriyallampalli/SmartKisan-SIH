import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { Modal } from './components/common/Modal';
import { CropRecommendation } from './components/features/CropRecommendation';
import { PestDetection } from './components/features/PestDetection';
import { SoilHealthAdvisory } from './components/features/SoilHealthAdvisory';
import { WeatherFarmingAlerts } from './components/features/WeatherFarmingAlerts';
import { MarketPriceIntelligence } from './components/features/MarketPriceIntelligence';
import { FarmingCalendar } from './components/features/FarmingCalendar';
import { VoiceAssistant } from './components/features/VoiceAssistant';
import { Feature } from './types';
import { FloatingActionButton } from './components/common/FloatingActionButton';
import { voiceAssistantFeature } from './constants';

const App: React.FC = () => {
    const [activeFeature, setActiveFeature] = useState<Feature | null>(null);

    const handleFeatureSelect = useCallback((feature: Feature) => {
        setActiveFeature(feature);
    }, []);

    const handleCloseModal = useCallback(() => {
        setActiveFeature(null);
    }, []);

    const handleVoiceAssistantClick = useCallback(() => {
        handleFeatureSelect(voiceAssistantFeature);
    }, [handleFeatureSelect]);

    const renderFeatureComponent = () => {
        if (!activeFeature) return null;

        switch (activeFeature.id) {
            case 'voice-assistant':
                return <VoiceAssistant />;
            case 'crop-recommendation':
                return <CropRecommendation />;
            case 'pest-detection':
                return <PestDetection />;
            case 'soil-health':
                return <SoilHealthAdvisory />;
            case 'weather-alerts':
                return <WeatherFarmingAlerts />;
            case 'market-prices':
                return <MarketPriceIntelligence />;
            case 'farming-calendar':
                return <FarmingCalendar />;
            default:
                return null;
        }
    };

    return (
        <div className="min-h-screen bg-slate-100 font-sans">
            <Header />
            <main className="container mx-auto p-4 md:p-8">
                <Dashboard onFeatureSelect={handleFeatureSelect} />
            </main>
            {activeFeature && (
                <Modal title={activeFeature.title} onClose={handleCloseModal}>
                    {renderFeatureComponent()}
                </Modal>
            )}
            <FloatingActionButton onClick={handleVoiceAssistantClick} />
        </div>
    );
};

export default App;