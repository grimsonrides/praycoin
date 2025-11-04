
import { GoogleGenAI, Modality } from "@google/genai";

// Helper function to convert a File object to a GoogleGenAI.Part object
const fileToGenerativePart = async (file: File): Promise<{ inlineData: { mimeType: string; data: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const parts = result.split(';base64,');
      if (parts.length !== 2) {
        return reject(new Error('Invalid data URL format'));
      }
      const mimeType = parts[0].split(':')[1];
      const data = parts[1];
      resolve({ inlineData: { mimeType, data } });
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};

/**
 * Generates an image using the Gemini 2.5 Flash Image model.
 * @param file The user's uploaded image file.
 * @param prompt The detailed text prompt for image generation.
 * @returns A promise that resolves to the base64 encoded string of the generated image.
 */
export const generatePayerCoinImage = async (file: File, prompt: string): Promise<string> => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      throw new Error("API_KEY environment variable is not set.");
    }
    const ai = new GoogleGenAI({ apiKey });

    const imagePart = await fileToGenerativePart(file);
    const textPart = { text: prompt };

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [imagePart, textPart] },
        config: {
            responseModalities: [Modality.IMAGE],
        },
    });

    for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
            return part.inlineData.data;
        }
    }

    throw new Error('No image data found in the API response.');
};
