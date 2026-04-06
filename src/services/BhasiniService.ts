/**
 * Bhasini API Service for Indian Language Support
 * Documentation: https://bhasini.gov.in/en/
 */

interface BhasiniConfig {
  apiKey: string;
  userId: string;
  authorizationToken: string;
}

const config: BhasiniConfig = {
  apiKey: process.env.BHASINI_API_KEY || "",
  userId: process.env.BHASINI_USER_ID || "",
  authorizationToken: process.env.BHASINI_AUTH_TOKEN || "",
};

export const translateText = async (text: string, sourceLang: string, targetLang: string) => {
  if (!config.apiKey || !config.userId || !config.authorizationToken) {
    console.warn("Bhasini API credentials not configured. Returning original text.");
    return text;
  }

  try {
    // 1. Get Pipeline Config
    const pipelineResponse = await fetch("https://meity-auth.ulca.gov.in/ulca/apis/v1/model/getModelsPipeline", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "ulca-api-key": config.apiKey,
        "userID": config.userId,
      },
      body: JSON.stringify({
        pipelineTasks: [
          {
            taskType: "translation",
            config: {
              language: {
                sourceLanguage: sourceLang,
                targetLanguage: targetLang,
              },
            },
          },
        ],
        pipelineRequestConfig: {
          pipelineId: "64392f0ed0439b4733322577", // Example pipeline ID
        },
      }),
    });

    const pipelineData = await pipelineResponse.json();
    const translationModel = pipelineData.pipelineResponseConfig[0].config[0].modelId;
    const serviceId = pipelineData.pipelineResponseConfig[0].config[0].serviceId;

    // 2. Perform Translation
    const translateResponse = await fetch("https://dhruva-api.bhasini.gov.in/services/inference/pipeline", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": config.authorizationToken,
      },
      body: JSON.stringify({
        pipelineTasks: [
          {
            taskType: "translation",
            config: {
              language: {
                sourceLanguage: sourceLang,
                targetLanguage: targetLang,
              },
              serviceId: serviceId,
            },
          },
        ],
        inputData: {
          input: [{ source: text }],
        },
      }),
    });

    const translateData = await translateResponse.json();
    return translateData.pipelineResponse[0].output[0].target;
  } catch (error) {
    console.error("Bhasini Translation Error:", error);
    return text;
  }
};

export const indianLanguages = [
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'Hindi' },
  { code: 'bn', name: 'Bengali' },
  { code: 'te', name: 'Telugu' },
  { code: 'mr', name: 'Marathi' },
  { code: 'ta', name: 'Tamil' },
  { code: 'gu', name: 'Gujarati' },
  { code: 'kn', name: 'Kannada' },
  { code: 'ml', name: 'Malayalam' },
  { code: 'pa', name: 'Punjabi' },
];
