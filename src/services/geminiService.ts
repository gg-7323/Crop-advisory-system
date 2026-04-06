import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

let lastRequestTime = 0;
const MIN_REQUEST_GAP = 3000; // 3 seconds between any two AI calls
let globalRateLimitUntil = 0;
let requestQueue: Promise<any> = Promise.resolve();

export let isRateLimited = false;
let rateLimitListeners: ((limited: boolean) => void)[] = [];

export const onRateLimitChange = (listener: (limited: boolean) => void) => {
  rateLimitListeners.push(listener);
  return () => {
    rateLimitListeners = rateLimitListeners.filter(l => l !== listener);
  };
};

const setRateLimited = (limited: boolean) => {
  if (isRateLimited !== limited) {
    isRateLimited = limited;
    rateLimitListeners.forEach(l => l(limited));
  }
};

export const retry = async <T>(fn: () => Promise<T>, retries = 5, delay = 5000): Promise<T> => {
  // Use a queue to ensure requests are spaced out
  const executeInQueue = async (): Promise<T> => {
    // Enforce global rate limit pause
    const now = Date.now();
    if (now < globalRateLimitUntil) {
      const waitTime = globalRateLimitUntil - now;
      console.warn(`Global rate limit active, waiting ${waitTime}ms...`);
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }

    // Enforce global throttle
    const nowAfterPause = Date.now();
    const timeSinceLastRequest = nowAfterPause - lastRequestTime;
    if (timeSinceLastRequest < MIN_REQUEST_GAP) {
      const waitTime = MIN_REQUEST_GAP - timeSinceLastRequest;
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
    lastRequestTime = Date.now();

    try {
      const result = await fn();
      setRateLimited(false);
      return result;
    } catch (error: any) {
      const errorStr = JSON.stringify(error);
      const isRateLimit = 
        errorStr.includes("429") || 
        error.message?.includes("429") || 
        error.status === 429 || 
        error.code === 429 || 
        error.error?.code === 429 ||
        errorStr.includes("RESOURCE_EXHAUSTED") ||
        error.message?.includes("quota") ||
        error.message?.includes("rate limit");
      
      if (isRateLimit) {
        // Set global rate limit pause for 60 seconds
        globalRateLimitUntil = Date.now() + 60000;
        setRateLimited(true);
        console.error("Global rate limit hit! Pausing all AI calls for 60 seconds.");
      }

      if (retries > 0 && isRateLimit) {
        console.warn(`Rate limit hit, retrying in ${delay}ms... (${retries} retries left)`);
        await new Promise(resolve => setTimeout(resolve, delay));
        return retry(fn, retries - 1, delay * 2);
      }
      throw error;
    }
  };

  // Add to queue
  const nextInQueue = requestQueue.then(executeInQueue);
  requestQueue = nextInQueue.catch(() => {}); // prevent queue from breaking
  return nextInQueue;
};

export interface WeatherData {
  location: string;
  temperature: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  pressure: number;
  visibility: number;
  scenario: string;
  timestamp: string;
  forecast: { day: string; temp: number; condition: string }[];
}

export interface CropRecommendation {
  cropName: string;
  suitabilityScore: number;
  reasoning: string;
  plantingTips: string[];
  estimatedYield: string;
  plantingTime?: string;
  harvestingTime?: string;
  soilRequirements?: string;
  imageKeyword: string;
  imageUrl?: string;
  lifetime?: string;
  varieties?: string[];
  requirements?: string;
  conditions?: string;
  marketPrice?: string;
  yieldStrategy?: string;
  isWorst?: boolean;
  worstReason?: string;
}

export interface SeasonalCrop {
  season: string;
  crops: {
    name: string;
    planting: string;
    harvesting: string;
    description: string;
    imageKeyword: string;
    imageUrl?: string;
  }[];
}

export interface CompleteWeatherData {
  advice: string;
  alerts: string;
  detailed: WeatherData | null;
}

const weatherCache: Record<string, { data: CompleteWeatherData; timestamp: number }> = {};
const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

export const getCompleteWeatherData = async (location: string): Promise<CompleteWeatherData> => {
  const now = Date.now();
  if (weatherCache[location] && (now - weatherCache[location].timestamp < CACHE_DURATION)) {
    return weatherCache[location].data;
  }

  const result = await retry(async () => {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Provide a comprehensive weather report for ${location} in JSON format.
        Include:
        1. 'advice': Detailed agricultural advice based on current and 3-day forecast weather.
        2. 'alerts': Any critical weather alerts (frost, heavy rain, heatwaves, etc.) or "No active critical weather alerts."
        3. 'detailed': A detailed weather object with: location, temperature (number), condition (string), humidity (number), windSpeed (number in km/h), pressure (number in hPa), visibility (number in km), scenario (brief description), timestamp (ISO string), and a 3-day forecast (array of {day, temp, condition}).`,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
        },
      });

      const data = JSON.parse(response.text || "{}");
      return {
        advice: data.advice || "Weather advice currently unavailable.",
        alerts: data.alerts || "No active critical weather alerts.",
        detailed: data.detailed || null,
      };
    } catch (e: any) {
      const errorStr = JSON.stringify(e);
      const isRateLimit = errorStr.includes("429") || e.message?.includes("429") || e.status === 429 || e.code === 429;
      
      if (isRateLimit) {
        throw e; // Let retry handle it
      }

      console.error("Failed to fetch complete weather data with search, trying fallback", e);
      // Fallback without googleSearch
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Provide a comprehensive weather report for ${location} in JSON format.
        Include:
        1. 'advice': Detailed agricultural advice based on current and 3-day forecast weather.
        2. 'alerts': Any critical weather alerts (frost, heavy rain, heatwaves, etc.) or "No active critical weather alerts."
        3. 'detailed': A detailed weather object with: location, temperature (number), condition (string), humidity (number), windSpeed (number in km/h), pressure (number in hPa), visibility (number in km), scenario (brief description), timestamp (ISO string), and a 3-day forecast (array of {day, temp, condition}).`,
        config: {
          responseMimeType: "application/json",
        },
      });
      const data = JSON.parse(response.text || "{}");
      return {
        advice: data.advice || "Weather advice currently unavailable.",
        alerts: data.alerts || "No active critical weather alerts.",
        detailed: data.detailed || null,
      };
    }
  });

  weatherCache[location] = { data: result, timestamp: now };
  return result;
};

export const getAIWeatherAdvice = async (location: string) => {
  const data = await getCompleteWeatherData(location);
  return data.advice;
};

export const getDetailedWeatherData = async (location: string): Promise<WeatherData | null> => {
  const data = await getCompleteWeatherData(location);
  return data.detailed;
};

export const getCriticalWeatherAlerts = async (location: string) => {
  const data = await getCompleteWeatherData(location);
  return data.alerts;
};

export const getCropRecommendations = async (location: string, soilType: string, soilAnalysis: string, season: string, sowingMonth?: string, harvestingMonth?: string) => {
  console.log(`Fetching crop recommendations for ${location}, ${soilType}, ${season}`);
  return retry(async () => {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `As an expert agronomist, recommend 3-5 OPTIMAL crops and 2-3 WORST crops for a farm SPECIFICALLY in ${location} with ${soilType} soil. 
        If specific city data is unavailable, provide recommendations for the broader region or state/province, but clearly state which region you are using in the reasoning.
        Detailed Soil Analysis: ${soilAnalysis || "Not provided"}.
        Current Season: ${season}.
        ${sowingMonth ? `Target Sowing Month: ${sowingMonth}.` : ""}
        ${harvestingMonth ? `Target Harvesting Month: ${harvestingMonth}.` : ""}
        
        CRITICAL: Use Google Search to find a REAL, DIRECT, PUBLICLY ACCESSIBLE image URL for EACH AND EVERY crop recommended (both optimal and worst). 
        The imageUrl MUST be a direct link to an image file (e.g., ending in .jpg, .png).
        AVOID using URLs from sites that block hotlinking (like some news sites or stock photo sites). 
        PREFER URLs from Unsplash, Pixabay, Pexels, or Wikipedia (Wikimedia Commons).
        CRITICAL: The image MUST show the EXACT crop mentioned. DO NOT provide an image of a different fruit or vegetable (e.g., NO bananas for peppers, NO apples for tomatoes).
        For fruits (like berries, apples, watermelon, strawberries, cranberries), ensure the image shows the actual fruit clearly, preferably on the plant or harvested, NOT just a generic field or farm.
        For vegetables (like carrots, broccoli, garlic, spinach, zucchini, brussels sprouts, sugar snap peas), ensure the image shows the edible part clearly (e.g., "fresh bunch of carrots", "broccoli head", "garlic bulbs", "fresh zucchini", "brussels sprouts on stalk", "sugar snap pea pods").
        For nuts and seeds (like almonds, walnuts, sunflower seeds), ensure the image shows the actual nut or seed clearly.
        For greens (like kale, lettuce, arugula), ensure the image shows the fresh leaves clearly.
        If you cannot find a direct, high-quality image URL for a specific crop, use a high-quality Unsplash search URL as a fallback, but prioritize direct links.
        
        Format the response as a JSON object with two keys: 'optimal' (array) and 'worst' (array).`,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              optimal: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    cropName: { type: Type.STRING },
                    suitabilityScore: { type: Type.NUMBER },
                    reasoning: { type: Type.STRING },
                    plantingTips: { type: Type.ARRAY, items: { type: Type.STRING } },
                    estimatedYield: { type: Type.STRING },
                    plantingTime: { type: Type.STRING },
                    harvestingTime: { type: Type.STRING },
                    soilRequirements: { type: Type.STRING },
                    imageKeyword: { type: Type.STRING },
                    imageUrl: { type: Type.STRING },
                    lifetime: { type: Type.STRING },
                    varieties: { type: Type.ARRAY, items: { type: Type.STRING } },
                    requirements: { type: Type.STRING },
                    conditions: { type: Type.STRING },
                    marketPrice: { type: Type.STRING },
                    yieldStrategy: { type: Type.STRING },
                    isWorst: { type: Type.BOOLEAN },
                    worstReason: { type: Type.STRING }
                  },
                  required: ["cropName", "suitabilityScore", "reasoning", "imageUrl"]
                }
              },
              worst: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    cropName: { type: Type.STRING },
                    suitabilityScore: { type: Type.NUMBER },
                    reasoning: { type: Type.STRING },
                    plantingTips: { type: Type.ARRAY, items: { type: Type.STRING } },
                    estimatedYield: { type: Type.STRING },
                    plantingTime: { type: Type.STRING },
                    harvestingTime: { type: Type.STRING },
                    soilRequirements: { type: Type.STRING },
                    imageKeyword: { type: Type.STRING },
                    imageUrl: { type: Type.STRING },
                    lifetime: { type: Type.STRING },
                    varieties: { type: Type.ARRAY, items: { type: Type.STRING } },
                    requirements: { type: Type.STRING },
                    conditions: { type: Type.STRING },
                    marketPrice: { type: Type.STRING },
                    yieldStrategy: { type: Type.STRING },
                    isWorst: { type: Type.BOOLEAN },
                    worstReason: { type: Type.STRING }
                  },
                  required: ["cropName", "suitabilityScore", "reasoning", "imageUrl", "isWorst", "worstReason"]
                }
              }
            }
          }
        },
      });
      
      const data = JSON.parse(response.text || "{}");
      console.log("Crop recommendations received:", data);
      const optimal = (data.optimal || []) as CropRecommendation[];
      const worst = (data.worst || []).map((c: any) => ({ ...c, isWorst: true })) as CropRecommendation[];
      return [...optimal, ...worst];
    } catch (e: any) {
      const errorStr = JSON.stringify(e);
      const isRateLimit = errorStr.includes("429") || e.message?.includes("429") || e.status === 429 || e.code === 429;
      if (isRateLimit) throw e;

      console.error("Failed to fetch crop recommendations with search, trying fallback", e);
      try {
        const response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: `As an expert agronomist, recommend 3-5 OPTIMAL crops and 2-3 WORST crops for a farm in ${location} with ${soilType} soil. 
          Detailed Soil Analysis: ${soilAnalysis || "Not provided"}.
          Current Season: ${season}.
          ${sowingMonth ? `Target Sowing Month: ${sowingMonth}.` : ""}
          ${harvestingMonth ? `Target Harvesting Month: ${harvestingMonth}.` : ""}
          
          Format the response as a JSON object with two keys: 'optimal' (array) and 'worst' (array).`,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                optimal: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      cropName: { type: Type.STRING },
                      suitabilityScore: { type: Type.NUMBER },
                      reasoning: { type: Type.STRING },
                      plantingTips: { type: Type.ARRAY, items: { type: Type.STRING } },
                      estimatedYield: { type: Type.STRING },
                      plantingTime: { type: Type.STRING },
                      harvestingTime: { type: Type.STRING },
                      soilRequirements: { type: Type.STRING },
                      imageKeyword: { type: Type.STRING },
                      lifetime: { type: Type.STRING },
                      varieties: { type: Type.ARRAY, items: { type: Type.STRING } },
                      requirements: { type: Type.STRING },
                      conditions: { type: Type.STRING },
                      marketPrice: { type: Type.STRING },
                      yieldStrategy: { type: Type.STRING },
                      isWorst: { type: Type.BOOLEAN },
                      worstReason: { type: Type.STRING }
                    },
                    required: ["cropName", "suitabilityScore", "reasoning"]
                  }
                },
                worst: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      cropName: { type: Type.STRING },
                      suitabilityScore: { type: Type.NUMBER },
                      reasoning: { type: Type.STRING },
                      plantingTips: { type: Type.ARRAY, items: { type: Type.STRING } },
                      estimatedYield: { type: Type.STRING },
                      plantingTime: { type: Type.STRING },
                      harvestingTime: { type: Type.STRING },
                      soilRequirements: { type: Type.STRING },
                      imageKeyword: { type: Type.STRING },
                      lifetime: { type: Type.STRING },
                      varieties: { type: Type.ARRAY, items: { type: Type.STRING } },
                      requirements: { type: Type.STRING },
                      conditions: { type: Type.STRING },
                      marketPrice: { type: Type.STRING },
                      yieldStrategy: { type: Type.STRING },
                      isWorst: { type: Type.BOOLEAN },
                      worstReason: { type: Type.STRING }
                    },
                    required: ["cropName", "suitabilityScore", "reasoning", "isWorst", "worstReason"]
                  }
                }
              }
            }
          },
        });
        const data = JSON.parse(response.text || "{}");
        console.log("Fallback crop recommendations received:", data);
        const optimal = (data.optimal || []) as CropRecommendation[];
        const worst = (data.worst || []).map((c: any) => ({ ...c, isWorst: true })) as CropRecommendation[];
        return [...optimal, ...worst];
      } catch (fallbackError: any) {
        if (fallbackError.message?.includes("Requested entity was not found")) {
          throw new Error("API_KEY_REQUIRED");
        }
        return [];
      }
    }
  });
};

export const getDetailedCropInfo = async (cropName: string, location: string, soilType: string) => {
  return retry(async () => {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Provide detailed information for the crop "${cropName}" in ${location} with ${soilType} soil.
        Include:
        1. varieties (array of common varieties)
        2. marketPrice (general market price range)
        3. yieldStrategy (strategy to maximize yield)
        4. requirements (specific water/nutrient needs)
        5. conditions (ideal temperature/humidity)
        6. lifetime (typical crop duration)
        7. plantingTime (best month/season to plant)
        8. harvestingTime (best month/season to harvest)
        
        Format the response as a JSON object.`,
        config: {
          responseMimeType: "application/json",
        },
      });
      return JSON.parse(response.text || "{}");
    } catch (e) {
      console.error("Failed to fetch detailed crop info", e);
      return null;
    }
  });
};

export const getManagementAdvice = async (crop: string, stage: string, weatherContext: string) => {
  return retry(async () => {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `My ${crop} is currently in the ${stage} stage. The current weather context is: ${weatherContext}. What specific management tasks (irrigation, fertilization, pest control) should I prioritize today?`,
    });
    return response.text;
  });
};

export const getSeasonalCalendar = async (location: string, soilType: string) => {
  return retry(async () => {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Provide a seasonal crop calendar SPECIFICALLY for ${location} with ${soilType} soil. 
        If specific city data is unavailable, provide recommendations for the broader region or state/province, but clearly state which region you are using in the description.
        Include recommendations for all four seasons: Spring, Summer, Autumn, Winter.
        
        CRITICAL: Use Google Search to find a REAL, DIRECT, PUBLICLY ACCESSIBLE image URL for EACH AND EVERY crop recommended. 
        The imageUrl MUST be a direct link to an image file (e.g., ending in .jpg, .png).
        AVOID using URLs from sites that block hotlinking (like some news sites or stock photo sites). 
        PREFER URLs from Unsplash, Pixabay, Pexels, or Wikipedia (Wikimedia Commons).
        CRITICAL: The image MUST show the EXACT crop mentioned. DO NOT provide an image of a different fruit or vegetable (e.g., NO bananas for peppers, NO apples for tomatoes).
        For fruits (like watermelon, berries, apples, strawberries, cranberries), ensure the image shows the actual fruit clearly (e.g., "ripe blueberries on bush", "fresh strawberries", "watermelon slice").
        For vegetables (like carrots, broccoli, garlic, spinach, zucchini, brussels sprouts, sugar snap peas), ensure the image shows the edible part clearly (e.g., "fresh bunch of carrots", "broccoli head", "garlic bulbs", "fresh zucchini", "brussels sprouts on stalk", "sugar snap pea pods").
        For nuts and seeds (like almonds, walnuts, sunflower seeds), ensure the image shows the actual nut or seed clearly.
        For greens (like kale, lettuce, arugula), ensure the image shows the fresh leaves clearly.
        If you cannot find a direct, high-quality image URL for a specific crop, use a high-quality Unsplash search URL as a fallback, but prioritize direct links.
        
        Format the response as a JSON array of objects where each object represents a season and contains a 'season' name and a 'crops' array.`,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                season: { type: Type.STRING },
                crops: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      planting: { type: Type.STRING },
                      harvesting: { type: Type.STRING },
                      description: { type: Type.STRING },
                      imageKeyword: { type: Type.STRING },
                      imageUrl: { type: Type.STRING }
                    },
                    required: ["name", "planting", "harvesting", "imageUrl"]
                  }
                }
              },
              required: ["season", "crops"]
            }
          }
        },
      });

      return JSON.parse(response.text || "[]") as SeasonalCrop[];
    } catch (e: any) {
      console.error("Failed to fetch or parse seasonal calendar", e);
      if (e.message?.includes("Requested entity was not found")) {
        throw new Error("API_KEY_REQUIRED");
      }
      return [];
    }
  });
};

export const getCropRotationAdvice = async (currentCrop: string, location: string, soilType: string, nextSeason: string) => {
  return retry(async () => {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `My current crop is ${currentCrop} in ${location} with ${soilType} soil. The next planting season is ${nextSeason}. Suggest a suitable rotation crop to maintain soil health and optimize yield. Provide reasoning and benefits.`,
    });
    return response.text;
  });
};

export const getPestAndDiseaseAlerts = async (crop: string, stage: string, location: string, weatherContext: string) => {
  return retry(async () => {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Identify potential pest and disease threats for ${crop} at the ${stage} stage in ${location} given the current weather: ${weatherContext}. Provide proactive warnings and management tips.`,
    });
    return response.text;
  });
};

export const getHistoricalWeatherImpact = async (crop: string, location: string, season: string) => {
  return retry(async () => {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `As an agronomist, provide a brief (2-3 sentences) summary of how the typical historical weather in ${location} during the ${season} season might have impacted the yield and health of ${crop}. Focus on temperature, rainfall, and potential stressors.`,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });
      return response.text;
    } catch (e) {
      console.error("Failed to fetch historical weather impact", e);
      return "Historical weather impact data currently unavailable.";
    }
  });
};

export const getCompanionPlantingInsights = async (crop: string) => {
  return retry(async () => {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Provide expert companion planting insights for ${crop}. List 2-3 beneficial companion plants and explain how they help (e.g., pest control, nutrient enhancement, space optimization). Keep it concise and practical for a farmer.`,
    });
    return response.text;
  });
};

export const getMarketInsights = async (crop: string, location: string) => {
  const cropToSearch = crop || "major agricultural crops";
  return retry(async () => {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Provide current market insights for ${cropToSearch} SPECIFICALLY in the region of ${location}. 
        CRITICAL: Use Google Search to find REAL, CURRENT market data for ${location}. Do NOT provide general data or data for other regions like California unless the requested location IS California.
        If specific data for ${location} is unavailable, provide the most relevant regional data for that country/area and explicitly state the region.
        Include:
        1. Current market price trends in ${location} (rising/stable/falling).
        2. Local demand analysis for ${location}.
        3. Best local markets or nearby hubs to sell.
        4. Price forecast for the next 3 months in this specific region.
        Keep it concise and actionable for a farmer in ${location}.`,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });
      return response.text;
    } catch (e) {
      console.error("Failed to fetch market insights", e);
      return "Market insights currently unavailable.";
    }
  });
};

export const analyzePlantAndSoilHealth = async (base64Image: string, mimeType: string) => {
  return retry(async () => {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          inlineData: {
            data: base64Image,
            mimeType: mimeType,
          },
        },
        {
          text: `Analyze this image of a plant or soil. 
          1. Identify the plant if possible.
          2. Detect any signs of pests, diseases, or nutrient deficiencies.
          3. For soil, analyze its texture and condition if visible.
          4. If a pest or disease is detected, suggest specific organic and chemical treatment options.
          5. If a nutrient deficiency is found, recommend specific fertilizer types and application amounts.
          6. Provide actionable advice for the farmer to maintain or improve health.
          Be specific and practical.`,
        },
      ],
    });
    return response.text;
  });
};
