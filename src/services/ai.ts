import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export type SocialPlatform = 'Instagram' | 'LinkedIn' | 'Twitter' | 'Facebook';
export type ToneOfVoice = 'Professional' | 'Casual' | 'Inspirational' | 'Funny' | 'Urgent';

export interface PostContent {
  platform: SocialPlatform;
  text: string;
}

export async function generatePostContent(
  topic: string,
  platforms: SocialPlatform[],
  tone: ToneOfVoice,
  additionalInfo?: string
): Promise<PostContent[]> {
  const prompt = `
    Create social media posts for the following platforms: ${platforms.join(', ')}.
    Topic: ${topic}
    Tone of Voice: ${tone}
    ${additionalInfo ? `Additional Context: ${additionalInfo}` : ''}
    
    Requirements:
    - Adapt the style, length, and hashtags for each specific platform.
    - For Instagram: Focus on visual storytelling and hashtags.
    - For LinkedIn: Focus on professional insights and networking.
    - For Twitter: Keep it concise and punchy.
    - For Facebook: Focus on community engagement.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            platform: { type: Type.STRING },
            text: { type: Type.STRING },
          },
          required: ["platform", "text"],
        },
      },
    },
  });

  try {
    return JSON.parse(response.text || '[]');
  } catch (e) {
    console.error("Failed to parse AI response", e);
    return [];
  }
}

export async function generateImage(prompt: string): Promise<string | null> {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          text: `Create a high-quality social media image for: ${prompt}. Style: modern, professional, vibrant.`,
        },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: "1:1",
      },
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return null;
}
