export type DetailLevel = 'short' | 'medium' | 'detailed';

export interface StyleOption {
  id: string;
  label: string;
  value: string;
  icon?: string;
}

export interface GenerationRequest {
  keywords: string;
  triggerWords: string;
  useTriggers: boolean;
  styles: string[];
  detailLevel: DetailLevel;
  apiKey: string;
}

export interface ParsedPromptSection {
  title: string;
  content: string;
}

export const STYLES_LIST: StyleOption[] = [
  { id: 'cinematic', label: 'Cinematic', value: 'Cinematic' },
  { id: 'realistic', label: 'Realistic', value: 'Photorealistic' },
  { id: 'erotic', label: 'Erotic', value: 'Erotic' },
  { id: 'dramatic', label: 'Dramatic', value: 'Dramatic' },
  { id: 'fantasy', label: 'Fantasy', value: 'Fantasy' },
  { id: 'seductive', label: 'Seductive', value: 'Seductive' },
  { id: 'cyberpunk', label: 'Cyberpunk', value: 'Cyberpunk' },
  { id: 'oil', label: 'Oil Painting', value: 'Oil Painting' },
  { id: 'horror', label: 'Horror', value: 'Horror' },
  { id: 'scifi', label: 'Sci-Fi', value: 'Sci-Fi' },
  { id: 'anime', label: 'Anime', value: 'Anime Art' },
  { id: 'noir', label: 'Noir', value: 'Film Noir' },
  { id: 'watercolor', label: 'Watercolor', value: 'Watercolor' },
  { id: 'surreal', label: 'Surreal', value: 'Surrealism' },
  { id: 'steampunk', label: 'Steampunk', value: 'Steampunk' },
  { id: 'minimalist', label: 'Minimalist', value: 'Minimalist' },
  { id: 'retro', label: 'Retro', value: 'Retro 80s' },
  { id: 'gothic', label: 'Gothic', value: 'Gothic' },
];
