import { GoogleGenAI, Type, Schema } from "@google/genai";
import { GeneratedCaption, ToneType } from "@/types/instagen";

// Initialize the API client
// Ideally, strict error handling should be in place if the key is missing
const apiKey = process.env.API_KEY || "";
const ai = new GoogleGenAI({ apiKey });

const CAPTION_SCHEMA: Schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      text: {
        type: Type.STRING,
        description:
          "The main caption text, including emojis naturally placed.",
      },
      cta: {
        type: Type.STRING,
        description:
          "A specific call-to-action (e.g., 'Double tap if...', 'Link in bio').",
      },
      hashtags: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description:
          "A list of relevant hashtags, strictly limited to a maximum of 5 tags.",
      },
      vibe: {
        type: Type.STRING,
        description:
          "A short 1-2 word description of the caption's specific vibe.",
      },
    },
    required: ["text", "cta", "hashtags", "vibe"],
  },
};

export const generateCaptions = async (
  imageBase64: string,
  tone: ToneType,
  userDescription: string,
): Promise<GeneratedCaption[]> => {
  if (!apiKey) {
    throw new Error("API Key is missing. Please check your configuration.");
  }

  // Remove the data URL prefix if present (e.g., "data:image/jpeg;base64,")
  const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");

  const prompt = `
    You are an expert Instagram Social Media Manager.
    Analyze the provided image and the user's optional description: "${userDescription}".

    Generate 3 distinct Instagram caption options based on the image content and the requested tone: "${tone}".

    Guidelines:
    1. **Hook**: The first sentence must be engaging to stop the scroll.
    2. **Length**: Keep them concise but meaningful (approx 2-4 sentences).
    3. **Emojis**: Use relevant emojis naturally within the text.
    4. **Hashtags**: Include a mix of broad (1M+) and niche (10k-500k) hashtags.
    5. **Tone**: Strictly adhere to the "${tone}" tone.

    Output strictly valid JSON satisfying the defined schema.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg", // Assuming JPEG for simplicity, API is flexible
              data: base64Data,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: CAPTION_SCHEMA,
        temperature: 0.7, // Creative but controlled
      },
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("No response generated from AI.");
    }

    return JSON.parse(responseText) as GeneratedCaption[];
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to generate captions.");
  }
};
