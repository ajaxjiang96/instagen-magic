'use server'

import { generateCaptions } from '@/lib/geminiService';
import { ToneType } from '@/types/instagen';

export async function generateCaptionsAction(imageBase64: string, tone: ToneType, description: string) {
  try {
    const result = await generateCaptions(imageBase64, tone, description);
    return { success: true, data: result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
