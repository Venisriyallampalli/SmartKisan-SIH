import React, { useState, useEffect, useRef, useCallback } from 'react';
import { getVoiceAssistantResponse } from '../../services/geminiService';

// FIX: Add minimal TypeScript definitions for the Web Speech API to resolve browser-specific API errors.
// This is necessary because these APIs are not yet part of the standard TypeScript library.
interface SpeechRecognition {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    onresult: (event: any) => void;
    onend: () => void;
    onerror: (event: any) => void;
    start: () => void;
    stop: () => void;
}

interface SpeechRecognitionStatic {
    new(): SpeechRecognition;
}

declare global {
    interface Window {
        SpeechRecognition: SpeechRecognitionStatic;
        webkitSpeechRecognition: SpeechRecognitionStatic;
    }
}


// Check for browser support
// FIX: Renamed variable to avoid conflict with the 'SpeechRecognition' interface type.
const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
const isSpeechSupported = !!SpeechRecognitionAPI;

interface Message {
    sender: 'user' | 'ai' | 'system';
    text: string;
    timestamp: string;
}

type Language = 'English' | 'Hindi' | 'Marathi' | 'Bengali' | 'Tamil' | 'Telugu' | 'Gujarati';

const languageConfig: Record<Language, { recognition: string; synthesis: string }> = {
    'English': { recognition: 'en-IN', synthesis: 'en-IN' },
    'Hindi': { recognition: 'hi-IN', synthesis: 'hi-IN' },
    'Marathi': { recognition: 'mr-IN', synthesis: 'mr-IN' },
    'Bengali': { recognition: 'bn-IN', synthesis: 'bn-IN' },
    'Tamil': { recognition: 'ta-IN', synthesis: 'ta-IN' },
    'Telugu': { recognition: 'te-IN', synthesis: 'te-IN' },
    'Gujarati': { recognition: 'gu-IN', synthesis: 'gu-IN' },
};

export const VoiceAssistant: React.FC = () => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputValue, setInputValue] = useState('');
    const [isListening, setIsListening] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [speechRate, setSpeechRate] = useState(0.8);
    const [language, setLanguage] = useState<Language>('English');

    const recognitionRef = useRef<SpeechRecognition | null>(null);
    const chatEndRef = useRef<HTMLDivElement | null>(null);

    const speakResponse = useCallback((text: string, rate: number, lang: Language) => {
        if (!('speechSynthesis' in window)) {
            setError("Text-to-speech is not supported in this browser.");
            return;
        }
        window.speechSynthesis.cancel(); // Stop any previous speech
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = languageConfig[lang].synthesis;
        utterance.rate = rate;
        window.speechSynthesis.speak(utterance);
    }, []);

    const handleSendMessage = useCallback(async (text: string) => {
        const query = text.trim();
        if (!query) return;
    
        const userMessage: Message = {
            sender: 'user',
            text: query,
            timestamp: new Date().toLocaleTimeString(),
        };
        const aiMessagePlaceholder: Message = {
            sender: 'ai',
            text: '',
            timestamp: new Date().toLocaleTimeString(),
        };
        setMessages(prev => [...prev, userMessage, aiMessagePlaceholder]);
    
        setInputValue('');
        setIsLoading(true);
        setError(null);
    
        try {
            const responseStream = await getVoiceAssistantResponse(query, language);
            
            let fullResponse = "";
            for await (const chunk of responseStream) {
                fullResponse += chunk.text;
                setMessages(prev => {
                    const newMessages = [...prev];
                    if (newMessages.length > 0) {
                        newMessages[newMessages.length - 1].text = fullResponse;
                    }
                    return newMessages;
                });
            }
            
            if (fullResponse.trim()) {
                 speakResponse(fullResponse, speechRate, language);
            } else {
                setMessages(prev => {
                    const newMessages = [...prev];
                    if (newMessages.length > 0) {
                        newMessages[newMessages.length - 1].text = "I'm sorry, I couldn't find a response for that.";
                    }
                    return newMessages;
                });
            }
    
        } catch (err) {
            console.error(err);
            setMessages(prev => {
                const newMessages = [...prev];
                if (newMessages.length > 0) {
                    newMessages[newMessages.length - 1].text = "Sorry, I couldn't get a response. Please try again.";
                }
                return newMessages;
            });
        } finally {
            setIsLoading(false);
        }
    }, [speechRate, language, speakResponse]);
    
    // Setup recognition instance and its listeners
    useEffect(() => {
        if (!isSpeechSupported) {
            setError("Speech recognition is not supported in this browser. Please try Chrome or Edge.");
            return;
        }

        const recognition = new SpeechRecognitionAPI();
        recognition.continuous = false; // Single utterance
        recognition.interimResults = false; // We only need the final result
        recognition.lang = languageConfig[language].recognition;

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            if (transcript) {
                handleSendMessage(transcript);
            }
        };
        
        recognition.onend = () => {
            setIsListening(false);
        };

        recognition.onerror = (event) => {
            if (event.error !== 'no-speech' && event.error !== 'aborted') {
              setError(`Speech recognition error: ${event.error}`);
            }
            setIsListening(false);
        };
        
        recognitionRef.current = recognition;

        return () => {
             if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
        }

    }, [handleSendMessage, language]);

    useEffect(() => {
        setMessages([{
            sender: 'system',
            text: 'Hello! I am your agricultural advisor. You can ask me anything about crops, soil, weather, or pests.',
            timestamp: new Date().toLocaleTimeString()
        }]);
    }, []);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);

    const handleToggleListen = () => {
        const recognition = recognitionRef.current;
        if (!recognition || isLoading) return;
        
        if (isListening) {
            recognition.stop();
        } else {
            setError(null);
            recognition.start();
            setIsListening(true);
        }
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleSendMessage(inputValue);
    };
    
    // Stop speaking if component unmounts
    useEffect(() => {
        return () => {
            if ('speechSynthesis' in window) {
                window.speechSynthesis.cancel();
            }
        }
    }, []);

    return (
        <div className="flex flex-col h-[70vh] max-h-[70vh] bg-white rounded-b-xl -m-6 mt-0">
             <div className="flex items-center justify-between p-3 border-b border-slate-200 gap-2 flex-wrap">
                <button
                    onClick={handleToggleListen}
                    disabled={!isSpeechSupported || isLoading}
                    className={`px-4 py-2 text-sm font-semibold rounded-md flex items-center gap-2 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-300 disabled:cursor-not-allowed
                    ${isListening ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-green-600 hover:bg-green-700 text-white'}`}
                    aria-label={isListening ? 'Stop Listening' : 'Start Voice'}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-14 0m7 10v-3m0 0a2 2 0 100-4 2 2 0 000 4zm-7 0a9 9 0 0014 0" /></svg>
                    {isListening ? 'Stop Voice' : 'Start Voice'}
                </button>
                 <div className="flex items-center gap-2">
                    <label htmlFor="language-select" className="text-sm font-medium text-gray-700">Language:</label>
                    <select 
                        id="language-select" 
                        value={language} 
                        onChange={e => setLanguage(e.target.value as Language)}
                        className="text-sm border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                        disabled={isLoading || isListening}
                    >
                        <option>English</option>
                        <option>Hindi</option>
                        <option>Marathi</option>
                        <option>Bengali</option>
                        <option>Tamil</option>
                        <option>Telugu</option>
                        <option>Gujarati</option>
                    </select>
                </div>
                <div className="flex items-center gap-2 flex-1 min-w-[150px] max-w-xs">
                    <label htmlFor="speech-speed" className="text-sm font-medium text-gray-700 whitespace-nowrap">Speed:</label>
                    <input id="speech-speed" type="range" min="0.5" max="1.5" step="0.1" value={speechRate} onChange={e => setSpeechRate(parseFloat(e.target.value))} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer" />
                    <span className="text-sm font-mono text-gray-600">{speechRate.toFixed(1)}x</span>
                </div>
            </div>

            <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50">
                {messages.map((msg, index) => (
                     <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        {msg.sender === 'system' ? (
                            <div className="text-center w-full">
                                <p className="bg-white p-3 rounded-lg text-gray-700 shadow-sm max-w-md mx-auto">
                                    {msg.text}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">{msg.timestamp}</p>
                            </div>
                        ) : (
                            <div className={`max-w-md lg:max-w-lg p-3 rounded-lg shadow-sm ${msg.sender === 'user' ? 'bg-green-600 text-white' : 'bg-white text-gray-800'}`}>
                                <p className="whitespace-pre-wrap">{msg.text}</p>
                                <p className={`text-xs mt-1 ${msg.sender === 'user' ? 'text-green-100' : 'text-gray-400'}`}>{msg.timestamp}</p>
                            </div>
                        )}
                    </div>
                ))}
                {error && <p className="text-red-500 text-center">{error}</p>}
                <div ref={chatEndRef}></div>
            </div>

            <div className="p-3 border-t border-slate-200 bg-white">
                <form onSubmit={handleFormSubmit} className="flex items-center gap-2">
                    <input
                        type="text"
                        value={inputValue}
                        onChange={e => setInputValue(e.target.value)}
                        placeholder={isListening ? "Listening..." : "Type your question..."}
                        className="w-full px-3 py-2 bg-slate-100 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                        disabled={isLoading || isListening}
                    />
                    <button
                        type="submit"
                        disabled={!inputValue || isLoading || isListening}
                        className="bg-green-600 text-white p-2 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
                        aria-label="Send message"
                    >
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.428A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                        </svg>
                    </button>
                </form>
            </div>
        </div>
    );
};