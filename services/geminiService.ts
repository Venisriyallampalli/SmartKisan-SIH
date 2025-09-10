import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

export const getCropRecommendations = async (location: string, soilType: string, landSize: string, season: string) => {
    const prompt = `You are an expert agricultural advisor for Indian farmers. Based on the following details, provide a ranked list of 3 suitable crops.
    Location: ${location}
    Soil Type: ${soilType}
    Land Size: ${landSize} acres
    Season: ${season}
    
    For each crop, provide a concise reasoning, expected yield per acre, and an estimated profit margin.
    Your response must be in JSON format.`;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    crops: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                cropName: { type: Type.STRING },
                                reasoning: { type: Type.STRING },
                                expectedYield: { type: Type.STRING },
                                profitMargin: { type: Type.STRING }
                            },
                            required: ["cropName", "reasoning", "expectedYield", "profitMargin"]
                        }
                    }
                },
                required: ["crops"]
            }
        }
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
};


export const analyzePlantDisease = async (image: { mimeType: string, data: string }) => {
    const prompt = `You are an expert plant pathologist. Analyze this image of a plant. 
    1. Identify any disease or pest. If the plant is healthy, state that.
    2. Provide a short description of the issue.
    3. Suggest immediate organic and chemical treatment options.
    4. List some preventive measures.
    Provide the response in a JSON format.`;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: {
            parts: [
                { inlineData: image },
                { text: prompt }
            ]
        },
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    issueName: { type: Type.STRING, description: "Name of the disease/pest, or 'Healthy'" },
                    description: { type: Type.STRING },
                    organicTreatment: { type: Type.ARRAY, items: { type: Type.STRING } },
                    chemicalTreatment: { type: Type.ARRAY, items: { type: Type.STRING } },
                    preventiveMeasures: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["issueName", "description", "organicTreatment", "chemicalTreatment", "preventiveMeasures"]
            }
        }
    });
    
    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
};

export const getSoilHealthAdvisory = async (nitrogen: string, phosphorus: string, potassium: string, ph: string) => {
    const prompt = `As a soil scientist, analyze the following soil data for a farm in India:
    Nitrogen (N): ${nitrogen}
    Phosphorus (P): ${phosphorus}
    Potassium (K): ${potassium}
    pH: ${ph}

    Provide a concise analysis of nutrient deficiencies or excesses. Create a personalized fertilizer schedule with timing and recommendations. Suggest organic alternatives.
    Format the response as JSON.`;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    analysis: { type: Type.STRING },
                    fertilizerSchedule: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                timing: { type: Type.STRING },
                                recommendation: { type: Type.STRING }
                            },
                            required: ["timing", "recommendation"]
                        }
                    },
                    organicAlternatives: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["analysis", "fertilizerSchedule", "organicAlternatives"]
            }
        }
    });
    
    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
};

// Internal function to get structured weather data, simulating a weather API call.
const getWeatherDataFromGemini = async (location: string) => {
    const prompt = `You are a weather data API. For the location "${location}", provide a summary of the past week's weather and a 7-day forecast.
    
    Respond in a valid JSON format only. The JSON object should have two keys: "past_week_summary" (a string) and "next_week_forecast" (an array of objects, where each object represents a day and has "day", "condition", "temp_high_c", and "temp_low_c" keys).`;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    past_week_summary: { type: Type.STRING },
                    next_week_forecast: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                day: { type: Type.STRING },
                                condition: { type: Type.STRING },
                                temp_high_c: { type: Type.STRING },
                                temp_low_c: { type: Type.STRING }
                            },
                            required: ["day", "condition", "temp_high_c", "temp_low_c"]
                        }
                    }
                },
                required: ["past_week_summary", "next_week_forecast"]
            }
        }
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
};


export const getWeatherAdvisory = async (location: string, cropType: string, cropStage: string, additionalInfo: string) => {
    // Step 1: Fetch weather data using Gemini as a weather API
    const weatherData = await getWeatherDataFromGemini(location);
    const forecastText = weatherData.next_week_forecast.map((day: any) => 
        `${day.day}: ${day.condition}, High ${day.temp_high_c}°C, Low ${day.temp_low_c}°C`
    ).join('\n');

    const prompt = `You are an expert agricultural meteorologist. A farmer has provided crop details and you have access to historical and forecasted weather data.

    **Weather Data for ${location}:**
    - **Past Week Summary:** ${weatherData.past_week_summary}
    - **Next 7-Day Forecast:**
    ${forecastText}

    **Farmer's Crop Information:**
    - **Crop Type:** ${cropType}
    - **Current Crop Stage:** ${cropStage}
    - **Additional Information:** ${additionalInfo || 'None'}

    **Your Task:**
    1.  Based on the **provided forecast data**, write a concise summary for the "forecastSummary" field.
    2.  Based on the **provided forecast data** and the specific needs of the ${cropType} at the ${cropStage} stage, provide a detailed and actionable farming advisory as a list of bullet points for the "advisory" field. Your advice MUST directly reference the weather data (e.g., "With temperatures reaching 35°C on Wednesday, ensure you irrigate...").
    3.  Identify and list any urgent warnings based on the forecast (e.g., risk of frost, heavy downpour, heat stress) for the "warnings" field.

    Provide the response in JSON format.`;
    
    // Step 2: Generate the advisory based on the fetched weather data
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    forecastSummary: { type: Type.STRING, description: "A brief summary of the 7-day weather forecast, based on the provided data." },
                    advisory: { type: Type.STRING },
                    warnings: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["forecastSummary", "advisory", "warnings"]
            }
        }
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
};

export const getMarketPrices = async (
    location: string, 
    crop: string, 
    quantity: string, 
    quality: string, 
    transport: boolean
) => {
    const prompt = `You are an expert agricultural market intelligence platform for Indian farmers. A farmer wants to sell ${quantity} quintals of ${quality} grade ${crop}. They are located near ${location} and their transport availability is: ${transport ? 'Yes' : 'No'}.

Your task is to analyze 3 different markets nearby and provide a detailed advisory.

For each market, you must provide:
1.  **marketName**: The name of the market.
2.  **pricePerQuintal**: The current price in INR per quintal (e.g., "₹2,500").
3.  **trend**: The current price trend ('Rising', 'Falling', or 'Stable').
4.  **volumeDemand**: A qualitative assessment of current demand (e.g., "High", "Medium", "Low").
5.  **netProfit**: An *estimated* total net profit in INR for selling ${quantity} quintals (e.g., "₹48,500"). You must calculate this by taking the total sale value and subtracting a realistic estimated transportation cost based on the distance from ${location}. If transport is not available, state this is not applicable.
6.  **recommendation**: A clear, actionable recommendation from these options: 'Sell', 'Hold', 'Transport Elsewhere'. This should be based on a combination of price, trend, demand, and profit.
7.  **lastUpdated**: A realistic, recent timestamp for the data (e.g., "Today, 11:30 AM").

Generate a realistic and actionable response. Format the response as JSON.`;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    prices: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                marketName: { type: Type.STRING },
                                pricePerQuintal: { type: Type.STRING },
                                trend: { type: Type.STRING, enum: ["Rising", "Falling", "Stable"] },
                                volumeDemand: { type: Type.STRING },
                                netProfit: { type: Type.STRING },
                                recommendation: { type: Type.STRING, enum: ["Sell", "Hold", "Transport Elsewhere"] },
                                lastUpdated: { type: Type.STRING }
                            },
                            required: ["marketName", "pricePerQuintal", "trend", "volumeDemand", "netProfit", "recommendation", "lastUpdated"]
                        }
                    }
                },
                required: ["prices"]
            }
        }
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
};

export const getFarmingCalendar = async (
    crop: string, 
    sowingDate: string,
    landArea: string,
    irrigation: string,
    fertilizerType: string,
    pestHistory: string,
    labor: string
) => {
    const prompt = `You are an expert farm management AI for Indian agriculture. Your task is to create a highly personalized and optimized farming calendar.

**Farmer's Input:**
- Crop Name: ${crop}
- Sowing Date: ${sowingDate}
- Land Area: ${landArea} acres
- Irrigation Preference: ${irrigation}
- Fertilizer Type Available: ${fertilizerType}
- Known Pest/Disease History: ${pestHistory || 'None provided'}
- Labor Availability: ${labor} workers

**Your Instructions:**
1.  Generate a comprehensive list of farming tasks from sowing to harvesting.
2.  For each task, provide the following details in JSON format:
    - **taskName**: A clear name for the activity.
    - **description**: A concise, actionable description.
    - **timeline**: An estimated timeframe (e.g., "Week 1", "Day 30-35").
    - **category**: Classify the task into one of these specific categories: 'Sowing', 'Irrigation', 'Fertilization', 'Pest Control', 'Harvesting', 'General'.
    - **resources**: A list of estimated resources needed for this task, calculated based on the provided land area. Be specific (e.g., "Approx. 50kg DAP Fertilizer", "Requires 4-5 hours of labor", "2 irrigation cycles").
    - **isCritical**: A boolean flag (true/false) indicating if this is a time-sensitive, critical task.

The schedule must be tailored to the inputs. For example, irrigation tasks should reflect the '${irrigation}' preference, and fertilizer tasks should align with '${fertilizerType}'. Adjust labor estimates based on '${labor}' workers available.

Format the response as JSON.`;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    tasks: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                taskName: { type: Type.STRING },
                                description: { type: Type.STRING },
                                timeline: { type: Type.STRING },
                                category: { type: Type.STRING, enum: ['Sowing', 'Irrigation', 'Fertilization', 'Pest Control', 'Harvesting', 'General'] },
                                resources: { type: Type.ARRAY, items: { type: Type.STRING } },
                                isCritical: { type: Type.BOOLEAN }
                            },
                            required: ["taskName", "description", "timeline", "category", "resources", "isCritical"]
                        }
                    }
                },
                required: ["tasks"]
            }
        }
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
};

export const getVoiceAssistantResponse = async (query: string, languageName: string) => {
    const prompt = `You are SmartKisan, an AI agricultural assistant for Indian farmers.
A farmer has asked a question in ${languageName}.
Your response MUST be exclusively in ${languageName}. Do not use any English words, except for technical terms that have no direct translation.
Use a simple, clear, and easy-to-understand tone. The answer should be concise and actionable.

Farmer's question: "${query}"`;

    const responseStream = await ai.models.generateContentStream({
        model: "gemini-2.5-flash",
        contents: prompt,
    });

    return responseStream;
};

export const reverseGeocode = async (latitude: number, longitude: number): Promise<string> => {
    const prompt = `Provide a concise location string (e.g., "City, State") for the following GPS coordinates: ${latitude}, ${longitude}. The location should be within India. Only return the location string, nothing else.`;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
    });

    return response.text.trim();
};