// ===================================================
// NagrikSeva AI — Gemini API Client
// ===================================================

import { GoogleGenAI } from '@google/genai';
import { getApiKey } from '../store/store.js';

export const GEMINI_MODEL = 'gemini-2.5-flash';

let _ai = null;

export function getAI() {
  const key = getApiKey();
  if (!key) throw new Error('NO_API_KEY');
  if (!_ai) _ai = new GoogleGenAI({ apiKey: key });
  return _ai;
}

export function resetAI() { _ai = null; }
