import type { Express } from 'express';

export const PRIMARY_MODEL: string;
export const FALLBACK_MODEL: string;
export function getGeminiApiKey(): string | null;
export function registerPlantApiRoutes(app: Express): void;
export function createPlantApiApp(): Express;
