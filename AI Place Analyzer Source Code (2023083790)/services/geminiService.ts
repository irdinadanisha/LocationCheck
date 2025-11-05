
import { GoogleGenAI, Type } from "@google/genai";
import type { LocationResult } from '../types';

const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result.split(',')[1]);
      } else {
        resolve(''); // Should not happen with readAsDataURL
      }
    };
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

export const analyzePlace = async (imageFile: File, textInput: string): Promise<LocationResult> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const imagePart = await fileToGenerativePart(imageFile);

  const prompt = `You are an expert geo-location analyst. Your task is to identify the location shown in the image.
Use the optional text context if provided.
Context: "${textInput || 'No context provided.'}"

Your response MUST be a valid JSON object that adheres to the provided schema.
Identify the place and provide its name and address details.
Also, generate three distinct and specific Google Images search queries that would return more high-quality photos of this exact place.
If you cannot identify the location, make your best guess but indicate uncertainty in the placeName, and still provide search queries based on your guess.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: {
      parts: [
        { text: prompt },
        imagePart
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          placeName: {
            type: Type.STRING,
            description: "The common name of the landmark, area, or location."
          },
          town: {
            type: Type.STRING,
            description: "The town or locality. Can be the same as city if not applicable."
          },
          city: {
            type: Type.STRING,
            description: "The city."
          },
          postcode: {
            type: Type.STRING,
            description: "The postal or zip code."
          },
          country: {
            type: Type.STRING,
            description: "The country."
          },
          imageSearchQueries: {
            type: Type.ARRAY,
            description: "An array of three distinct, specific search queries for finding more images of this location.",
            items: {
              type: Type.STRING
            }
          }
        },
        required: ["placeName", "town", "city", "postcode", "country", "imageSearchQueries"]
      },
    }
  });

  try {
    const jsonText = response.text.trim();
    const parsedResult = JSON.parse(jsonText);
    
    // Basic validation
    if (typeof parsedResult.placeName !== 'string' || !Array.isArray(parsedResult.imageSearchQueries)) {
        throw new Error("Invalid JSON structure received from API.");
    }
    
    return parsedResult as LocationResult;
  } catch (e) {
    console.error("Failed to parse Gemini response:", response.text);
    throw new Error("Could not understand the location from the AI's response.");
  }
};
