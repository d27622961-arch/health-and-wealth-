import express, { type Request, type Response, type NextFunction } from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '25mb' }));

// Return clean JSON errors for malformed JSON or oversized image payloads instead of HTML pages
app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  const anyErr = err as { status?: number; statusCode?: number; type?: string } | undefined;
  if (anyErr?.type === 'entity.too.large' || anyErr?.status === 413 || anyErr?.statusCode === 413) {
    res.status(413).json({ error: 'Uploaded image is too large. Please upload an image under 15MB.' });
    return;
  }
  if (anyErr?.type === 'entity.parse.failed' || err instanceof SyntaxError) {
    res.status(400).json({ error: 'Invalid JSON request payload.' });
    return;
  }
  next(err);
});

const PORT = Number(process.env.PORT) || 3000;
const REQUEST_TIMEOUT_MS = 30000;
const VERIFY_TIMEOUT_MS = 12000;
const PRIMARY_MODEL = 'gemini-3.5-flash-lite';
const FALLBACK_MODEL = 'gemini-4-hydrogen';

function getGeminiApiKey(): string | null {
  const raw = process.env.GEMINI_API_KEY?.trim();
  if (!raw || /^MY_GEMINI_API_KEY$/i.test(raw) || raw.length < 10) {
    return null;
  }
  return raw;
}

let cachedKey: string | null = null;
let cachedAi: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  const key = getGeminiApiKey();
  if (!key) {
    throw new HttpError(503, 'AI engine connection requires GEMINI_API_KEY to be configured on the server.', 'API_KEY_MISSING');
  }
  if (!cachedAi || cachedKey !== key) {
    cachedKey = key;
    cachedAi = new GoogleGenAI({
      apiKey: key,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedAi;
}

class HttpError extends Error {
  statusCode: number;
  code?: string;
  constructor(statusCode: number, message: string, code?: string) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

function extractHttpStatus(err: unknown): number {
  const anyErr = err as Record<string, any> | undefined;
  const raw = anyErr?.status || anyErr?.statusCode || anyErr?.code;
  if (typeof raw === 'number' && raw >= 400 && raw < 600) return raw;
  const msg = String(anyErr?.message || '');
  if (msg.includes('400') || msg.includes('INVALID_ARGUMENT')) return 400;
  if (msg.includes('401') || msg.includes('UNAUTHENTICATED')) return 401;
  if (msg.includes('403') || msg.includes('PERMISSION_DENIED')) return 403;
  if (msg.includes('404') || msg.includes('NOT_FOUND')) return 404;
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) return 429;
  if (msg.includes('502') || msg.includes('BAD_GATEWAY')) return 502;
  if (msg.includes('503') || msg.includes('UNAVAILABLE')) return 503;
  if (msg.includes('timeout') || msg.includes('timed out')) return 504;
  return 500;
}

function formatSafeClientError(status: number): string {
  switch (status) {
    case 400:
      return 'Invalid image or request format. Please upload a clear JPG, PNG, or WEBP plant photo.';
    case 401:
    case 403:
      return 'AI service authentication failed on the server. Please verify server environment configuration.';
    case 404:
      return 'Configured AI model endpoint was not found.';
    case 429:
      return 'AI rate limit reached. Please wait a moment and try again.';
    case 502:
      return 'AI vision engine returned an unreadable response. Please retry your scan.';
    case 504:
      return 'AI analysis request timed out. Please try again with a smaller or clearer photo.';
    case 503:
      return 'AI service is temporarily experiencing high demand. Please try again in a moment.';
    default:
      return 'Unexpected server error while contacting the AI engine. Please try again.';
  }
}

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_resolve, reject) => {
        timer = setTimeout(() => reject(new HttpError(504, 'AI request timed out.')), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

// Controlled exponential backoff retry wrapper for Gemini AI calls
async function callGeminiWithRetry(fn: (modelName: string) => Promise<string | undefined>, maxRetries = 3): Promise<string> {
  const modelsToTry = [PRIMARY_MODEL, FALLBACK_MODEL];
  let lastError: unknown;
  let lastStatus = 500;

  for (const modelName of modelsToTry) {
    let delay = 1000;
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const result = await withTimeout(fn(modelName), REQUEST_TIMEOUT_MS);
        if (result && result.trim().length > 0) {
          return result;
        }
        throw new HttpError(502, 'Empty response from AI model.');
      } catch (err: unknown) {
        lastError = err;
        lastStatus = err instanceof HttpError ? err.statusCode : extractHttpStatus(err);

        console.warn(`Attempt ${attempt} with model ${modelName} failed (Status ${lastStatus})`);

        // Permanent client or credential errors should fail immediately without hammering fallback models
        if (lastStatus === 400 || lastStatus === 401 || lastStatus === 403) {
          throw new HttpError(lastStatus, formatSafeClientError(lastStatus));
        }

        // 404 model unavailable: jump directly to fallback model
        if (lastStatus === 404) {
          break;
        }

        if (attempt < maxRetries && (lastStatus === 429 || lastStatus === 500 || lastStatus === 502 || lastStatus === 503 || lastStatus === 504)) {
          await new Promise(resolve => setTimeout(resolve, delay));
          delay *= 2;
        } else {
          break;
        }
      }
    }
  }

  if (lastError instanceof HttpError) {
    throw lastError;
  }
  throw new HttpError(lastStatus, formatSafeClientError(lastStatus));
}

function parseMimeAndData(imageBase64: string, fallbackMime = 'image/jpeg') {
  const dataUriMatch = imageBase64.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,(.+)$/i);
  if (dataUriMatch) {
    return {
      mimeType: dataUriMatch[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : dataUriMatch[1].toLowerCase(),
      base64Data: dataUriMatch[2],
    };
  }
  return {
    mimeType: fallbackMime === 'image/jpg' ? 'image/jpeg' : fallbackMime,
    base64Data: imageBase64.replace(/^data:[^;]+;base64,/, ''),
  };
}

function extractAndValidateJson(responseText: string) {
  let cleanJson = responseText.replace(/```json/gi, '').replace(/```/gi, '').trim();
  const firstBrace = cleanJson.indexOf('{');
  const lastBrace = cleanJson.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    cleanJson = cleanJson.substring(firstBrace, lastBrace + 1);
  }
  cleanJson = cleanJson.replace(/,\s*([}\]])/g, '$1');

  let parsed: any;
  try {
    parsed = JSON.parse(cleanJson);
  } catch {
    throw new HttpError(502, formatSafeClientError(502));
  }

  if (
    !parsed ||
    typeof parsed !== 'object' ||
    !parsed.identification ||
    typeof parsed.identification.commonName !== 'string' ||
    !parsed.healthPercentages ||
    typeof parsed.healthPercentages.overallHealthScore !== 'number'
  ) {
    throw new HttpError(502, formatSafeClientError(502));
  }

  return parsed;
}

// API Health Check (supports ?verify=true for live end-to-end Gemini ping)
async function handleHealthCheck(req: Request, res: Response, forceVerify = false) {
  const key = getGeminiApiKey();
  const shouldVerify = forceVerify || req.query.verify === 'true' || req.query.verify === '1';

  if (!key) {
    res.status(shouldVerify ? 503 : 200).json({
      status: 'unconfigured',
      apiConfigured: false,
      aiConnected: false,
      verified: false,
      model: PRIMARY_MODEL,
      fallbackModel: FALLBACK_MODEL,
      error: 'GEMINI_API_KEY is not configured on the server.',
      timestamp: new Date().toISOString(),
    });
    return;
  }

  if (!shouldVerify) {
    res.json({
      status: 'ok',
      apiConfigured: true,
      model: PRIMARY_MODEL,
      fallbackModel: FALLBACK_MODEL,
      timestamp: new Date().toISOString(),
    });
    return;
  }

  const start = Date.now();
  try {
    const client = getAiClient();
    let connectedModel = PRIMARY_MODEL;
    let outputText = '';
    try {
      const interaction = await withTimeout(
        client.interactions.create({
          model: PRIMARY_MODEL,
          input: 'Reply with OK',
          store: false,
        }),
        VERIFY_TIMEOUT_MS
      );
      outputText = (interaction.output_text || '').trim();
    } catch (primaryErr) {
      const primaryStatus = extractHttpStatus(primaryErr);
      if (primaryStatus === 400 || primaryStatus === 401 || primaryStatus === 403) {
        throw primaryErr;
      }
      connectedModel = FALLBACK_MODEL;
      const interaction = await withTimeout(
        client.interactions.create({
          model: FALLBACK_MODEL,
          input: 'Reply with OK',
          store: false,
        }),
        VERIFY_TIMEOUT_MS
      );
      outputText = (interaction.output_text || '').trim();
    }

    if (!outputText) {
      throw new HttpError(502, 'AI engine returned an empty verification response.');
    }

    res.json({
      status: 'ok',
      apiConfigured: true,
      aiConnected: true,
      verified: true,
      model: connectedModel,
      fallbackModel: FALLBACK_MODEL,
      latencyMs: Date.now() - start,
      timestamp: new Date().toISOString(),
    });
  } catch (err: unknown) {
    const status = err instanceof HttpError ? err.statusCode : extractHttpStatus(err);
    const errorMessage = err instanceof HttpError ? err.message : formatSafeClientError(status);
    res.status(status >= 400 && status < 600 ? status : 503).json({
      status: 'error',
      apiConfigured: status !== 401 && status !== 403,
      aiConnected: false,
      verified: false,
      model: PRIMARY_MODEL,
      fallbackModel: FALLBACK_MODEL,
      latencyMs: Date.now() - start,
      error: errorMessage,
      timestamp: new Date().toISOString(),
    });
  }
}

app.get('/api/health', (req, res) => {
  void handleHealthCheck(req, res, false);
});

app.post('/api/health/verify', (req, res) => {
  void handleHealthCheck(req, res, true);
});

// Master Plant Doctor Analysis Function
async function analyzePlantDoctorCore(
  imageBase64: string,
  mimeType: string,
  language = 'English',
  hint?: string,
  mode = 'general'
) {
  const client = getAiClient();

  if (!imageBase64 || typeof imageBase64 !== 'string' || imageBase64.trim().length < 64) {
    throw new HttpError(400, 'Please upload or capture a valid fruit, vegetable, or plant image (JPG, PNG, or WEBP) before scanning.');
  }

  const { mimeType: parsedMime, base64Data } = parseMimeAndData(imageBase64, mimeType);
  if (!/^image\/(jpeg|png|webp)$/i.test(parsedMime)) {
    throw new HttpError(400, 'Unsupported image format. Please upload a JPG, PNG, or WEBP image.');
  }
  if (!base64Data || base64Data.length < 64) {
    throw new HttpError(400, 'Image data appears empty or corrupted. Please try uploading another image.');
  }

  const modeFocus =
    mode === 'disease'
      ? 'Primary focus: Detailed plant pathology, leaf/stem/fruit disease detection, pest damage, nutrient deficiencies, severity estimate, spread mechanism, and safe organic/cultural treatments.'
      : 'Primary focus: Accurate fruit, vegetable, herb, or plant identification, freshness/ripeness & visual health assessment, visible blemishes/diseases, and verified USDA per-100g nutritional information for edible produce.';

  const prompt = `You are a world-renowned Senior Plant Pathologist, Master Horticulturist, and Agricultural Botanist serving as the PLANT SCANNER AI Master Plant Doctor.
Thoroughly inspect the provided image of a plant, flower, leaf, fruit, vegetable, agricultural crop, tree, indoor plant, or ornamental plant (optional context hint: "${hint || 'none'}").
${modeFocus}

You MUST provide an exhaustive, authoritative, scientifically honest diagnostic report in the requested language: "${language}".
Translate EVERY SINGLE description, label value, summary, warning, care step, disease symptom, spread mechanism, treatment, schedule task, growth stage, and culinary note fully into "${language}".

CRITICAL ACCURACY & SAFETY RULES:
1. Genuine Visual Assessment & Non-Plant Detection:
   - FIRST determine if the image clearly shows a real plant, leaf, flower, fruit, vegetable, herb, tree, or agricultural crop.
   - If the photo is NOT a plant (e.g. room, screen, object, person, blank) OR is far too blurry/dark/distant to analyze reliably, set "identification.isPlantImage": false, "healthPercentages.imageQualityScore" below 30, "healthPercentages.aiConfidencePercentage" below 35, "healthPercentages.diseaseConfidencePercentage": 0, clearly explain why identification is not possible in "confidenceExplanation", and politely request another sharp daylight photograph. NEVER invent a species name or fake health percentage for an unclear or non-plant photo.
   - Inspect actual visible leaf veins, spots, chlorosis, necrosis, powdery mildew, rust pustules, wilt, pest damage, stem/root rot, or fruit skin quality.
   - Keep "overallHealthScore" (specimen vitality) COMPLETELY DISTINCT from "aiConfidencePercentage" (species identification certainty) and "diseaseConfidencePercentage" (disease classification certainty).
   - Ensure "healthyConditionPercentage" + "unhealthyConditionPercentage" ALWAYS equals 100.
   - Always include "healthNote" clearly stating that the health score is an AI-based visual assessment and NOT a laboratory measurement.
2. Identification Confidence & Alternative Matches:
   - Whenever species identification confidence is below 90% (or similar lookalike cultivars exist), provide 2 to 3 honest "alternativeMatches" with realistic lower confidence percentages and a brief visual reason.
   - Preserve "scientificName", "species", and "family" in accurate original Latin botanical form — NEVER translate or invent Latin binomials.
3. Plant Disease & Pathology:
   - Evaluate fungal, bacterial, viral, pest damage, nutrient deficiencies, leaf spots, discoloration, wilting, and visible stem/root signs.
   - If no visible disease is detected, set "possibleDiseaseInfo.diseaseName" to "No visible disease detected." (translated into "${language}") and "severityEstimate" to "None". NEVER claim a plant is "completely disease-free" based only on a photograph.
   - When disease or stress IS detected, set "severityEstimate" strictly to "Low", "Medium", or "High" (or "None" if none detected), and set an independent "diseaseConfidencePercentage".
   - Include "spreadMechanism" explaining how any detected disease/pest spreads.
4. Smart Nutritional Information & Toxicity Safety (CRITICAL):
   - Set "nutritionalInformation.nutritionStatus" to ONE of:
     * "verified" -> ONLY for recognized edible produce/fruits/vegetables/culinary herbs (e.g. apple fruit, tomato fruit, spinach leaf, mint leaf) with standard USDA FoodData-consistent per-100g values. NEVER show fruit nutrition values for leaves, ornamental plants, stems, flowers, or non-edible parts!
     * "not_applicable" -> For ornamental houseplants, decorative flowers, trees, or non-edible specimens. Set "isEdible": false, "disclaimer": "Not Applicable – Ornamental or non-edible plant specimen." (translated into "${language}").
     * "not_verified" -> If species identification or edibility is uncertain or unverified wild flora. Set "isEdible": false, explicitly write "Edibility Not Verified" in "toxicityWarning" and "disclaimer", and strongly warn against consumption.
     * "unavailable" -> If edible status is known but reliable macro data is unavailable. Set "disclaimer": "Information unavailable." (translated into "${language}").
   - NEVER use placeholder "N/A" strings for nutritional values and NEVER invent calories/protein/vitamins.
   - Always check toxicity to humans and pets (e.g. calcium oxalate, alkaloids, solanine).
5. Growth, Care Mistakes & Plant Protection:
   - Include 2–4 species-specific "careGuide.commonCareMistakes".
   - Distinguish estimated vs verified botanical parameters in "verifiedVsEstimatedNote".
   - Provide actionable "soilMaintenance", "diseaseProtection", "pestPrevention", "safeTreatmentOptions", "organicTreatmentSuggestions", "earlyWarningSigns", "waterManagement", "fertilizerManagement", "environmentalProtection", and "whenToConsultExpert".

Return a strictly valid JSON object matching this exact schema:
{
  "identification": {
    "commonName": "Common name in ${language}",
    "scientificName": "Accurate binomial scientific name in Latin (e.g., Mentha arvensis)",
    "family": "Botanical family in original Latin (e.g., Lamiaceae)",
    "category": "Plant category in ${language} (e.g., Herb, Fruit Crop, Leafy Vegetable, Flowering Plant, Indoor Plant, Tree)",
    "species": "Full species or cultivar name in Latin",
    "description": "Concise botanical description and origin context in ${language}",
    "origin": "Native geographical origin in ${language}",
    "mainCharacteristics": ["Characteristic 1", "Characteristic 2", "Characteristic 3"],
    "confidenceExplanation": "Visual identification basis and any image clarity uncertainty in ${language}",
    "isPlantImage": boolean,
    "alternativeMatches": [
      {
        "commonName": "Possible alternative plant in ${language}",
        "scientificName": "Latin binomial name",
        "confidencePercentage": number,
        "reason": "Brief visual similarity reason in ${language}"
      }
    ]
  },
  "healthPercentages": {
    "overallHealthScore": number,
    "healthyConditionPercentage": number,
    "unhealthyConditionPercentage": number,
    "diseaseSeverityPercentage": number,
    "visibleDamagePercentage": number,
    "leafHealthPercentage": number,
    "aiConfidencePercentage": number,
    "diseaseConfidencePercentage": number,
    "imageQualityScore": number,
    "assessmentSummary": "Concise visual health summary in ${language}",
    "healthNote": "Short reminder in ${language} that this score is an AI-based visual assessment and not a laboratory measurement."
  },
  "plantInformation": {
    "introduction": {
      "whatIsThisPlant": "Detailed introduction in ${language}",
      "whatIsItUsedFor": "Primary agricultural, ecological, culinary, or ornamental uses in ${language}",
      "whereDoesItGrow": "Optimal climate zones and habitats in ${language}",
      "whatMakesItSpecial": "Unique botanical or horticultural traits in ${language}"
    },
    "characteristics": {
      "leafShape": "Leaf blade morphology in ${language}",
      "leafColor": "Color tone and surface texture in ${language}",
      "stemCharacteristics": "Stem/trunk habit in ${language}",
      "flowerCharacteristics": "Flower traits and bloom info in ${language}",
      "rootInformation": "Root system structure in ${language}",
      "growthPattern": "Growth habit in ${language}",
      "approximateRequirements": "Summary light, water, and climate profile in ${language}"
    },
    "healthStatus": {
      "isHealthy": boolean,
      "isDamaged": boolean,
      "visibleDiseases": ["Detected visible pathogen/issue or 'None detected' in ${language}"],
      "pestSymptoms": ["Visible pest damage or 'None detected' in ${language}"],
      "nutrientDeficiencySymptoms": ["Nutrient deficiency signs or 'None detected' in ${language}"],
      "visibleProblems": ["Visible physical/environmental stress notes in ${language}"]
    },
    "possibleDiseaseInfo": {
      "diseaseName": "Possible disease or stress name in ${language}",
      "visibleSymptoms": ["Visible symptom 1", "Visible symptom 2"],
      "possibleCauses": ["Possible pathogen/environmental cause 1", "Cause 2"],
      "spreadMechanism": "How this disease or pest spreads between plants in ${language}",
      "severityEstimate": "None / Low / Moderate / High / Critical",
      "recommendedNextSteps": ["Recovery and immediate care step 1", "Step 2", "Step 3"]
    }
  },
  "careGuide": {
    "watering": {
      "volume": "Water amount/depth guideline in ${language}",
      "frequency": "Watering interval in ${language}",
      "signsOfOverwatering": ["Sign 1", "Sign 2"],
      "signsOfUnderwatering": ["Sign 1", "Sign 2"]
    },
    "sunlight": {
      "type": "Direct Sun / Bright Indirect / Partial Shade / Low Light in ${language}",
      "hoursPerDay": "Daily duration in ${language}",
      "placement": "Indoor or outdoor placement recommendation in ${language}"
    },
    "soil": {
      "soilType": "Recommended soil composition in ${language}",
      "drainage": "Drainage requirements in ${language}",
      "phRange": "Target pH range (e.g. pH 6.0 - 6.8)"
    },
    "temperature": {
      "idealRange": "Ideal temperature range in ${language}",
      "humidityRequirements": "Humidity requirements in ${language}",
      "seasonalCare": "Seasonal climate care in ${language}"
    },
    "fertilizer": {
      "recommendedType": "Suitable fertilizer & NPK in ${language}",
      "applicationTiming": "When & how to apply in ${language}",
      "frequency": "Application interval in ${language}",
      "deficiencySigns": ["Sign 1", "Sign 2"]
    },
    "maintenance": {
      "pruningInstructions": "Pruning & deadheading guidance in ${language}",
      "leafCleaning": "Foliage cleaning guidance in ${language}",
      "repottingGuidance": "Repotting / spacing guidance in ${language}",
      "growthMaintenance": "Staking, mulching, or support guidance in ${language}"
    },
    "commonCareMistakes": ["Mistake 1 in ${language}", "Mistake 2 in ${language}", "Mistake 3 in ${language}"]
  },
  "usesAndBenefits": {
    "practicalUses": ["Practical use 1", "Use 2"],
    "agriculturalUses": ["Agricultural use 1", "Use 2"],
    "gardeningUses": ["Gardening use 1", "Use 2"],
    "decorativeUses": ["Decorative use 1", "Use 2"],
    "environmentalBenefits": ["Environmental benefit 1", "Benefit 2"],
    "commercialUses": ["Commercial use 1", "Use 2"],
    "traditionalUses": ["Reliable traditional or ethnobotanical use 1"],
    "edibility": {
      "isEdible": boolean,
      "edibleParts": ["Edible part(s) if verified, or empty array"],
      "commonCookingMethods": ["Cooking methods if edible, or empty array"],
      "foodPreparation": "Safe culinary preparation instructions if edible, or clear non-edible guidance in ${language}",
      "toxicityWarning": "Explicit toxicity warning for humans/pets or 'Edibility Not Verified' warning in ${language}",
      "safetyNotice": "Safe handling precautions in ${language}"
    }
  },
  "protectionAndTreatment": {
    "diseaseProtection": ["Disease prevention measure 1", "Measure 2"],
    "pestPrevention": ["Pest prevention measure 1", "Measure 2"],
    "safeTreatmentOptions": ["Safe treatment option 1", "Option 2"],
    "organicTreatmentSuggestions": ["Organic remedy 1", "Remedy 2"],
    "waterManagement": "Proper irrigation hygiene in ${language}",
    "fertilizerManagement": "Balanced fertilization discipline in ${language}",
    "soilMaintenance": "Soil sanitation, aeration, and mulching guidance in ${language}",
    "environmentalProtection": "Airflow, frost, or heat protection in ${language}",
    "earlyWarningSigns": ["Early symptom to watch for 1", "Symptom 2"],
    "whenToConsultExpert": "Clear criteria for consulting an agronomist or agricultural extension in ${language}"
  },
  "growthInformation": {
    "germinationInfo": "Seed germination conditions & timing in ${language}",
    "growthStages": ["Stage 1", "Stage 2", "Stage 3", "Stage 4", "Stage 5"],
    "approxGrowingTime": "Approximate time to harvest/maturity in ${language}",
    "floweringSeason": "Flowering season in ${language}",
    "fruitingSeason": "Fruiting/harvest season in ${language}",
    "suitablePlantingSeason": "Optimal planting season in ${language}",
    "harvestingInfo": "Harvesting indicators and technique in ${language}",
    "propagationMethods": ["Propagation method 1", "Method 2"],
    "suitableConditions": "Hardiness and growing environment in ${language}",
    "verifiedVsEstimatedNote": "Clarifies which seasonal timelines are established botanical traits vs visual estimates in ${language}"
  },
  "nutritionalInformation": {
    "nutritionStatus": "verified | not_applicable | not_verified | unavailable",
    "isEdible": boolean,
    "disclaimer": "Source database note, 'Not Applicable', or 'Edibility Not Verified' notice in ${language}",
    "calories": "Verified kcal per 100g if nutritionStatus==='verified', else ''",
    "protein": "Verified protein per 100g if nutritionStatus==='verified', else ''",
    "carbohydrates": "Verified carbs per 100g if nutritionStatus==='verified', else ''",
    "dietaryFiber": "Verified fiber per 100g if nutritionStatus==='verified', else ''",
    "naturalSugars": "Verified sugars per 100g if nutritionStatus==='verified', else ''",
    "fat": "Verified fat per 100g if nutritionStatus==='verified', else ''",
    "vitamins": ["Verified vitamins if edible crop, else empty array"],
    "minerals": ["Verified minerals if edible crop, else empty array"],
    "nutritionalBenefits": ["Verified dietary benefits if edible crop, else empty array"]
  },
  "careSchedule": {
    "monday": "Actionable task in ${language}",
    "tuesday": "Actionable task in ${language}",
    "wednesday": "Actionable task in ${language}",
    "thursday": "Actionable task in ${language}",
    "friday": "Actionable task in ${language}",
    "saturday": "Actionable task in ${language}",
    "sunday": "Actionable task in ${language}",
    "seasonalTips": "Seasonal adjustment tip in ${language}"
  },
  "scientificDisclaimer": "Scientific disclaimer in ${language} stating visual computer-vision predictions are estimates and do not replace laboratory plant pathology or clinical toxicology testing."
}

CRITICAL: Keep descriptions concise (1-2 sentences per field, 2-4 array items) and return ONLY strictly valid raw JSON with no markdown wrappers.`;

  const inputParts: Array<
    | { type: 'image'; mime_type: string; data: string }
    | { type: 'text'; text: string }
  > = [
    {
      type: 'image',
      mime_type: parsedMime,
      data: base64Data,
    },
    {
      type: 'text',
      text: prompt,
    },
  ];

  const responseText = await callGeminiWithRetry(async (modelName) => {
    const interaction = await client.interactions.create({
      model: modelName,
      input: inputParts,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
      },
      store: false,
    });
    return interaction.output_text;
  });

  const parsedData = extractAndValidateJson(responseText);

  // Normalize numeric bounds & mathematical consistency cleanly
  const clampPct = (v: unknown, fallback: number) =>
    typeof v === 'number' && !Number.isNaN(v) ? Math.min(100, Math.max(0, Math.round(v))) : fallback;

  const healthyPct = clampPct(parsedData.healthPercentages.healthyConditionPercentage, 75);
  parsedData.healthPercentages.healthyConditionPercentage = healthyPct;
  parsedData.healthPercentages.unhealthyConditionPercentage = 100 - healthyPct;
  parsedData.healthPercentages.overallHealthScore = clampPct(parsedData.healthPercentages.overallHealthScore, healthyPct);
  parsedData.healthPercentages.diseaseSeverityPercentage = clampPct(parsedData.healthPercentages.diseaseSeverityPercentage, 0);
  parsedData.healthPercentages.visibleDamagePercentage = clampPct(parsedData.healthPercentages.visibleDamagePercentage, 0);
  parsedData.healthPercentages.leafHealthPercentage = clampPct(parsedData.healthPercentages.leafHealthPercentage, healthyPct);
  parsedData.healthPercentages.aiConfidencePercentage = clampPct(parsedData.healthPercentages.aiConfidencePercentage, 60);
  parsedData.healthPercentages.diseaseConfidencePercentage = clampPct(
    parsedData.healthPercentages.diseaseConfidencePercentage,
    parsedData.plantInformation?.healthStatus?.isHealthy ? parsedData.healthPercentages.aiConfidencePercentage : 55
  );
  parsedData.healthPercentages.imageQualityScore = clampPct(parsedData.healthPercentages.imageQualityScore, 75);

  if (parsedData.identification.isPlantImage === undefined) {
    parsedData.identification.isPlantImage = true;
  }

  // Strip placeholder "N/A" strings from nutrition fields
  const cleanNutr = (val: unknown) => {
    const s = typeof val === 'string' ? val.trim() : '';
    return /^n\/?a$/i.test(s) || /^none$/i.test(s) || /^unknown$/i.test(s) ? '' : s;
  };
  if (parsedData.nutritionalInformation) {
    parsedData.nutritionalInformation.calories = cleanNutr(parsedData.nutritionalInformation.calories);
    parsedData.nutritionalInformation.protein = cleanNutr(parsedData.nutritionalInformation.protein);
    parsedData.nutritionalInformation.carbohydrates = cleanNutr(parsedData.nutritionalInformation.carbohydrates);
    parsedData.nutritionalInformation.dietaryFiber = cleanNutr(parsedData.nutritionalInformation.dietaryFiber);
    parsedData.nutritionalInformation.naturalSugars = cleanNutr(parsedData.nutritionalInformation.naturalSugars);
    parsedData.nutritionalInformation.fat = cleanNutr(parsedData.nutritionalInformation.fat);
  }

  // Attach clean compatibility fields (keep disease confidence separate from identification confidence)
  parsedData.scores = {
    freshnessScore: parsedData.healthPercentages.overallHealthScore,
    healthyPercentage: parsedData.healthPercentages.healthyConditionPercentage,
    unhealthyPercentage: parsedData.healthPercentages.unhealthyConditionPercentage,
    spoilageRiskScore: parsedData.healthPercentages.diseaseSeverityPercentage,
    nutritionalQuality: parsedData.healthPercentages.assessmentSummary ?? '',
    ripenessStatus: parsedData.plantInformation?.healthStatus?.isHealthy ? 'Healthy' : 'Attention Recommended',
  };

  parsedData.plantIdentification = {
    plantName: parsedData.identification?.commonName ?? 'Plant',
    scientificName: parsedData.identification?.scientificName ?? '',
    plantType: parsedData.identification?.category ?? 'Flora',
  };

  parsedData.diseaseAnalysis = {
    isHealthy: parsedData.plantInformation?.healthStatus?.isHealthy ?? true,
    diseaseName: parsedData.plantInformation?.possibleDiseaseInfo?.diseaseName ?? 'No visible disease detected.',
    confidencePercentage: parsedData.healthPercentages.diseaseConfidencePercentage,
    severity: parsedData.plantInformation?.possibleDiseaseInfo?.severityEstimate ?? 'None',
    visibleSymptoms: parsedData.plantInformation?.possibleDiseaseInfo?.visibleSymptoms ?? [],
    possibleCauses: parsedData.plantInformation?.possibleDiseaseInfo?.possibleCauses ?? [],
    treatmentSuggestions: parsedData.protectionAndTreatment?.safeTreatmentOptions ?? [],
    organicTreatment: parsedData.protectionAndTreatment?.organicTreatmentSuggestions ?? [],
    preventionMethods: parsedData.protectionAndTreatment?.diseaseProtection ?? [],
    careInstructions: parsedData.careGuide?.maintenance?.growthMaintenance ?? '',
  };

  if (parsedData.nutritionalInformation?.nutritionStatus === 'verified' && parsedData.nutritionalInformation.calories) {
    parsedData.nutritionPer100g = {
      calories: parsedData.nutritionalInformation.calories,
      protein: parsedData.nutritionalInformation.protein,
      carbs: parsedData.nutritionalInformation.carbohydrates,
      naturalSugars: parsedData.nutritionalInformation.naturalSugars,
      fiber: parsedData.nutritionalInformation.dietaryFiber,
      fat: parsedData.nutritionalInformation.fat,
      waterContent: '',
      vitamins: parsedData.nutritionalInformation.vitamins ?? [],
      minerals: parsedData.nutritionalInformation.minerals ?? [],
    };
  }

  parsedData.healthBenefits = parsedData.nutritionalInformation?.nutritionalBenefits?.length
    ? parsedData.nutritionalInformation.nutritionalBenefits
    : (parsedData.usesAndBenefits?.environmentalBenefits ?? []);

  parsedData.disclaimer = parsedData.scientificDisclaimer;

  return parsedData;
}

// 1. Primary Unified Plant & Produce Analysis Endpoint
app.post('/api/analyze-plant', async (req, res) => {
  try {
    const { imageBase64 = '', mimeType = 'image/jpeg', language = 'English', hint, plantHint, foodHint, mode = 'general' } = req.body || {};
    const result = await analyzePlantDoctorCore(imageBase64, mimeType, language, hint || plantHint || foodHint, mode);
    res.json(result);
  } catch (error: unknown) {
    const status = error instanceof HttpError ? error.statusCode : extractHttpStatus(error);
    const message = error instanceof HttpError ? error.message : formatSafeClientError(status);
    const code = error instanceof HttpError ? error.code : undefined;
    console.error(`Error in /api/analyze-plant (${status}):`, message);
    res.status(status).json(code ? { error: message, code } : { error: message });
  }
});

// Alias /api/analyze & backward-compatible /api/analyze-food route
app.post(['/api/analyze', '/api/analyze-food'], async (req, res) => {
  try {
    const { imageBase64 = '', mimeType = 'image/jpeg', language = 'English', hint, plantHint, foodHint, mode = 'general' } = req.body || {};
    const result = await analyzePlantDoctorCore(imageBase64, mimeType, language, hint || plantHint || foodHint, mode);
    res.json(result);
  } catch (error: unknown) {
    const status = error instanceof HttpError ? error.statusCode : extractHttpStatus(error);
    const message = error instanceof HttpError ? error.message : formatSafeClientError(status);
    const code = error instanceof HttpError ? error.code : undefined;
    console.error(`Error in /api/analyze (${status}):`, message);
    res.status(status).json(code ? { error: message, code } : { error: message });
  }
});

// 2. Plant AI Agriculture Assistant Chat Endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { messages, foodContext, plantContext, language = 'English' } = req.body || {};

    const client = getAiClient();
    if (!Array.isArray(messages) || messages.length === 0) {
      throw new HttpError(400, 'Please enter a valid question for the Plant AI Assistant.');
    }

    const activeContext = plantContext || foodContext;
    const systemInstruction = `You are PLANT AI ASSISTANT, an expert agriculturalist, plant pathologist, soil scientist, and horticulturist.
You are assisting a user in language: "${language}".
Cover topics including agriculture, plant diseases, crop management, soil health, fertilizers, irrigation, plant nutrition, gardening, identification, and plant protection.
${activeContext ? `Active scanned specimen context: ${JSON.stringify(activeContext)}` : ''}
Answer accurately, safely, and practically in "${language}". If a plant's edibility is unverified or toxic, clearly warn against ingestion.`;

    const chatHistory = messages
      .slice(-10)
      .map((m: { role?: string; content?: string }) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content || ''}`)
      .join('\n');
    const userLatest = messages[messages.length - 1]?.content || '';

    const responseText = await callGeminiWithRetry(async (modelName) => {
      const interaction = await client.interactions.create({
        model: modelName,
        system_instruction: systemInstruction,
        input: `Previous conversation:\n${chatHistory}\n\nPlease answer the user's latest inquiry:\n${userLatest}`,
        store: false,
      });
      return interaction.output_text;
    });

    res.json({ reply: responseText });
  } catch (error: unknown) {
    const status = error instanceof HttpError ? error.statusCode : extractHttpStatus(error);
    const message = error instanceof HttpError ? error.message : formatSafeClientError(status);
    console.error(`Error in /api/chat (${status}):`, message);
    res.status(status).json({ error: message });
  }
});

// 3. Translate Existing Plant Doctor Analysis Endpoint
app.post('/api/translate-analysis', async (req, res) => {
  try {
    const { analysis, language = 'English' } = req.body || {};
    if (!analysis || typeof analysis !== 'object') {
      throw new HttpError(400, 'Analysis payload is required.');
    }
    const client = getAiClient();

    const { imageUrl, ...payloadWithoutImage } = analysis;
    const prompt = `Translate EVERY human-readable string value inside the following Plant Doctor JSON object into natural, accurate, native "${language}".
RULES:
1. Preserve the EXACT same JSON structure, property names (keys), numbers, booleans, and nutritionStatus enum ("verified"|"not_applicable"|"not_verified"|"unavailable").
2. Preserve scientific Latin botanical fields ("scientificName", "species", "family") in their exact original Latin botanical form — NEVER translate Latin scientific names.
3. Translate ALL common names, alternative match names/reasons, descriptions, health notes, summaries, warnings, care steps, common care mistakes, symptoms, spread explanations, treatments, schedule tasks, uses, and preparation instructions COMPLETELY into "${language}" with NO unnecessary English words mixed in.
4. Return ONLY strictly valid raw JSON with no markdown fences.

JSON TO TRANSLATE:
${JSON.stringify(payloadWithoutImage)}`;

    const responseText = await callGeminiWithRetry(async (modelName) => {
      const interaction = await client.interactions.create({
        model: modelName,
        input: prompt,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
        },
        store: false,
      });
      return interaction.output_text;
    });

    const translated = extractAndValidateJson(responseText);
    if (imageUrl) translated.imageUrl = imageUrl;

    res.json(translated);
  } catch (error: unknown) {
    const status = error instanceof HttpError ? error.statusCode : extractHttpStatus(error);
    const message = error instanceof HttpError ? error.message : formatSafeClientError(status);
    console.error(`Error in /api/translate-analysis (${status}):`, message);
    res.status(status).json({ error: message });
  }
});

// Explicit JSON 404 for unknown API routes so frontend never receives HTML for /api/* errors
app.all('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    const keyReady = Boolean(getGeminiApiKey());
    console.log(`PLANT SCANNER AI running on http://localhost:${PORT} (AI key configured: ${keyReady})`);
  });
}

startServer();
