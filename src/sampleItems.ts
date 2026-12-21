export interface AlternativePlantMatch {
  commonName: string;
  scientificName: string;
  confidencePercentage: number;
  reason?: string;
}

export interface CompletePlantAnalysis {
  identification: {
    commonName: string;
    scientificName: string;
    family: string;
    category: string;
    species: string;
    description: string;
    origin: string;
    mainCharacteristics: string[];
    confidenceExplanation: string;
    isPlantImage?: boolean;
    alternativeMatches?: AlternativePlantMatch[];
    foodName?: string;
    localName?: string;
    variety?: string;
  };
  healthPercentages: {
    overallHealthScore: number;
    healthyConditionPercentage: number;
    unhealthyConditionPercentage: number;
    diseaseSeverityPercentage: number;
    visibleDamagePercentage: number;
    leafHealthPercentage: number;
    aiConfidencePercentage: number;
    diseaseConfidencePercentage?: number;
    imageQualityScore: number;
    assessmentSummary: string;
    healthNote?: string;
  };
  plantInformation: {
    introduction: {
      whatIsThisPlant: string;
      whatIsItUsedFor: string;
      whereDoesItGrow: string;
      whatMakesItSpecial: string;
    };
    characteristics: {
      leafShape: string;
      leafColor: string;
      stemCharacteristics: string;
      flowerCharacteristics: string;
      rootInformation: string;
      growthPattern: string;
      approximateRequirements: string;
    };
    healthStatus: {
      isHealthy: boolean;
      isDamaged: boolean;
      visibleDiseases: string[];
      pestSymptoms: string[];
      nutrientDeficiencySymptoms: string[];
      visibleProblems: string[];
    };
    possibleDiseaseInfo: {
      diseaseName: string;
      visibleSymptoms: string[];
      possibleCauses: string[];
      spreadMechanism?: string;
      severityEstimate: string;
      recommendedNextSteps: string[];
    };
  };
  careGuide: {
    watering: {
      volume: string;
      frequency: string;
      signsOfOverwatering: string[];
      signsOfUnderwatering: string[];
    };
    sunlight: {
      type: string;
      hoursPerDay: string;
      placement: string;
    };
    soil: {
      soilType: string;
      drainage: string;
      phRange: string;
    };
    temperature: {
      idealRange: string;
      humidityRequirements: string;
      seasonalCare: string;
    };
    fertilizer: {
      recommendedType: string;
      applicationTiming: string;
      frequency: string;
      deficiencySigns: string[];
    };
    maintenance: {
      pruningInstructions: string;
      leafCleaning: string;
      repottingGuidance: string;
      growthMaintenance: string;
    };
    commonCareMistakes?: string[];
  };
  usesAndBenefits: {
    practicalUses: string[];
    agriculturalUses: string[];
    gardeningUses: string[];
    decorativeUses: string[];
    environmentalBenefits: string[];
    commercialUses: string[];
    traditionalUses: string[];
    edibility: {
      isEdible: boolean;
      edibleParts: string[];
      commonCookingMethods: string[];
      foodPreparation: string;
      toxicityWarning: string;
      safetyNotice: string;
    };
  };
  protectionAndTreatment: {
    diseaseProtection: string[];
    pestPrevention: string[];
    safeTreatmentOptions: string[];
    organicTreatmentSuggestions: string[];
    waterManagement: string;
    fertilizerManagement: string;
    soilMaintenance?: string;
    environmentalProtection: string;
    earlyWarningSigns: string[];
    whenToConsultExpert: string;
  };
  growthInformation: {
    germinationInfo: string;
    growthStages: string[];
    approxGrowingTime: string;
    floweringSeason: string;
    fruitingSeason: string;
    suitablePlantingSeason?: string;
    harvestingInfo: string;
    propagationMethods: string[];
    suitableConditions: string;
    verifiedVsEstimatedNote?: string;
  };
  nutritionalInformation: {
    nutritionStatus?: 'verified' | 'not_applicable' | 'not_verified' | 'unavailable';
    isEdible: boolean;
    disclaimer: string;
    calories: string;
    protein: string;
    carbohydrates: string;
    dietaryFiber: string;
    naturalSugars: string;
    fat: string;
    vitamins: string[];
    minerals: string[];
    nutritionalBenefits: string[];
  };
  careSchedule: {
    monday: string;
    tuesday: string;
    wednesday: string;
    thursday: string;
    friday: string;
    saturday: string;
    sunday: string;
    seasonalTips: string;
  };
  scientificDisclaimer: string;
  imageUrl?: string;
  scanDate?: string;

  // Compatibility properties for legacy components
  scores?: {
    freshnessScore: number;
    healthyPercentage: number;
    unhealthyPercentage: number;
    spoilageRiskScore: number;
    nutritionalQuality: string;
    ripenessStatus: string;
  };
  nutritionPer100g?: {
    calories: string;
    protein: string;
    carbs: string;
    naturalSugars: string;
    fiber: string;
    fat: string;
    waterContent: string;
    vitamins: string[];
    minerals: string[];
  };
  healthBenefits?: string[];
  concerns?: string[];
  recommendations?: any;
  disclaimer?: string;
  plantIdentification?: {
    plantName: string;
    scientificName: string;
    plantType: string;
  };
  diseaseAnalysis?: {
    isHealthy: boolean;
    diseaseName: string;
    confidencePercentage: number;
    severity: string;
    visibleSymptoms: string[];
    possibleCauses: string[];
    treatmentSuggestions: string[];
    organicTreatment: string[];
    preventionMethods: string[];
    careInstructions: string;
  };
}

export type FoodAnalysisResult = CompletePlantAnalysis;
export type PlantAnalysisResult = CompletePlantAnalysis;

export interface SampleItem {
  id: string;
  name: string;
  type: 'food' | 'plant';
  category: string;
  imageUrl: string;
  analysis: CompletePlantAnalysis;
}

export const SAMPLE_ITEMS: SampleItem[] = [
  {
    id: 'apple',
    name: 'Honeycrisp Apple (Malus domestica)',
    type: 'food',
    category: 'Fruit Crop',
    imageUrl: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=600&q=80',
    analysis: {
      identification: {
        commonName: 'Honeycrisp Apple',
        scientificName: 'Malus domestica',
        family: 'Rosaceae (Rose family)',
        category: 'Pome Fruit / Deciduous Fruit Tree',
        species: 'Malus domestica var. Honeycrisp',
        description: 'Honeycrisp is a prized commercial cultivar developed at the University of Minnesota, famed for its distinctively crisp, cellular bursting juiciness and balanced sweetness.',
        origin: 'Developed in Excelsior, Minnesota, USA; native ancestral species native to Central Asia.',
        mainCharacteristics: ['Bi-colored mottled red over yellow skin', 'Extremely cellular crisp flesh', 'Sweet-tart balanced flavor profile', 'Medium to large round fruit size'],
        confidenceExplanation: 'High visual confidence based on characteristic bi-color skin mottling, calyx shape, and stem cavity indentation.',
        isPlantImage: true,
        alternativeMatches: [
          { commonName: 'Gala Apple', scientificName: 'Malus domestica cv. Gala', confidencePercentage: 18, reason: 'Similar mottled red-over-yellow skin striping' }
        ],
        foodName: 'Honeycrisp Apple',
        localName: 'Seb / سیب',
        variety: 'Honeycrisp'
      },
      healthPercentages: {
        overallHealthScore: 94,
        healthyConditionPercentage: 92,
        unhealthyConditionPercentage: 8,
        diseaseSeverityPercentage: 2,
        visibleDamagePercentage: 4,
        leafHealthPercentage: 95,
        aiConfidencePercentage: 96,
        diseaseConfidencePercentage: 90,
        imageQualityScore: 98,
        assessmentSummary: 'The apple displays premium commercial freshness with tight epidermal turgor, no visible fungal rot, and negligible superficial blemishes.',
        healthNote: 'Minor surface dust or natural skin mottling accounts for the 8% non-optimal visual estimate; internal tissue cannot be verified from a photo alone.'
      },
      plantInformation: {
        introduction: {
          whatIsThisPlant: 'A deciduous tree in the rose family best known for producing exceptionally crisp, juicy pomaceous fruits.',
          whatIsItUsedFor: 'Fresh table eating, gourmet baking, artisan cider production, and crop breeding research.',
          whereDoesItGrow: 'Temperate orchard regions worldwide requiring 800 to 1,000 winter chill hours below 45°F (7°C).',
          whatMakesItSpecial: 'Its cells fracture cleanly when bitten rather than separating along cell walls, yielding its signature audible crunch.'
        },
        characteristics: {
          leafShape: 'Ovate with serrated margins and dark green upper surface.',
          leafColor: 'Deep emerald green with slightly pubescent silver-gray undersides.',
          stemCharacteristics: 'Smooth reddish-brown woody twigs with prominent lenticels.',
          flowerCharacteristics: 'Five-petaled pink-tinged white blossoms appearing in clusters in early spring.',
          rootInformation: 'Clonal rootstock (such as M9 or B9) providing dwarf sizing and anchorage.',
          growthPattern: 'Spreading habit with moderate biennial bearing tendencies.',
          approximateRequirements: 'Cold winters for dormancy break, mild summers with warm autumn sunshine.'
        },
        healthStatus: {
          isHealthy: true,
          isDamaged: false,
          visibleDiseases: [],
          pestSymptoms: [],
          nutrientDeficiencySymptoms: [],
          visibleProblems: ['Slight surface dust on skin; no fungal mold or bitter pit detected.']
        },
        possibleDiseaseInfo: {
          diseaseName: 'No visible disease detected.',
          visibleSymptoms: ['Clean skin cuticle', 'Intact stem receptacle'],
          possibleCauses: ['No visible surface disease cues observed in this photograph.'],
          severityEstimate: 'None',
          recommendedNextSteps: ['Wash before consumption and store in chilled crisping drawer.']
        }
      },
      careGuide: {
        watering: {
          volume: 'Deep watering supplying 1 inch of water equivalent per week.',
          frequency: 'Once every 5-7 days during hot dry periods.',
          signsOfOverwatering: ['Yellowing lower foliage', 'Premature fruit drop', 'Collar root rot'],
          signsOfUnderwatering: ['Curling dry leaves', 'Small stunted fruit', 'Sunburn on exposed skin']
        },
        sunlight: {
          type: 'Full Direct Sunlight',
          hoursPerDay: '6 to 8 hours minimum of direct sunlight daily.',
          placement: 'Open orchard spacing with uninterrupted southern/western sun exposure.'
        },
        soil: {
          soilType: 'Deep, fertile sandy loam to silt loam rich in organic matter.',
          drainage: 'Well-draining subsoil; intolerant of standing water or heavy clay pan.',
          phRange: 'pH 6.0 to 7.0'
        },
        temperature: {
          idealRange: '60°F to 80°F (15°C to 27°C) during growing season.',
          humidityRequirements: 'Moderate humidity; prolonged humidity increases scab risks.',
          seasonalCare: 'Protect against late spring frost during bloom; apply dormant oil before bud break.'
        },
        fertilizer: {
          recommendedType: 'Balanced 10-10-10 or organic compost supplemented with foliar calcium.',
          applicationTiming: 'Early spring as vegetative bud break begins.',
          frequency: 'Single application in early spring; foliar calcium sprays during fruit sizing.',
          deficiencySigns: ['Bitter pit (calcium deficiency)', 'Pale yellow leaves (nitrogen deficiency)']
        },
        maintenance: {
          pruningInstructions: 'Annual dormant pruning in late winter to remove water sprouts, cross branches, and open the canopy.',
          leafCleaning: 'Rake and destroy fallen leaves in autumn to eliminate overwintering apple scab spores.',
          repottingGuidance: 'Orchard planting requires a hole twice the width of the root ball; graft union 3 inches above soil line.',
          growthMaintenance: 'Hand thin fruit clusters in June leaving 1 fruit per cluster for size optimization.'
        },
        commonCareMistakes: [
          'Over-applying high-nitrogen fertilizer, which triggers lush shoots prone to fire blight.',
          'Overhead sprinkler irrigation that keeps foliage wet and encourages apple scab spores.',
          'Planting without a compatible cross-pollinating apple variety nearby.',
          'Burying the graft union below the soil line during planting.'
        ]
      },
      usesAndBenefits: {
        practicalUses: ['Direct raw consumption', 'Baking and culinary processing', 'Juice and cider extraction', 'Dehydration for apple chips'],
        agriculturalUses: ['Commercial orchard production', 'Pollinator habitat support', 'Honey production during bloom'],
        gardeningUses: ['Backyard espalier trees', 'Home orchard focal point', 'Shade provider'],
        decorativeUses: ['Spring floral display with fragrant pink-white blossoms'],
        environmentalBenefits: ['Carbon sequestration', 'Supports native pollinators and honeybees'],
        commercialUses: ['Global fresh produce retail', 'Cider brewing', 'Commercial pectin extraction'],
        traditionalUses: ['Traditional remedies for digestion and throat soothing using stewed fruit.'],
        edibility: {
          isEdible: true,
          edibleParts: ['Fruit flesh', 'Fruit skin'],
          commonCookingMethods: ['Raw fresh', 'Baked in pies or crisps', 'Stewed into compotes', 'Pressed into cider'],
          foodPreparation: 'Wash thoroughly under cool running water. Core and remove seeds before culinary use.',
          toxicityWarning: 'Seeds contain amygdalin (cyanogenic glycoside) and must NOT be ingested in quantity. Flesh and skin are completely safe and nutritious.',
          safetyNotice: 'Wash skin thoroughly to remove any surface orchard dust or residues.'
        }
      },
      protectionAndTreatment: {
        diseaseProtection: ['Spray preventive organic copper or sulfur in early spring against Apple Scab.', 'Ensure wide branch angles for ventilation.'],
        pestPrevention: ['Hang pheromone traps for codling moth in late spring.', 'Apply sticky barrier bands on trunks.'],
        safeTreatmentOptions: ['Spinosad for caterpillar control', 'Horticultural oils for scale insects'],
        organicTreatmentSuggestions: ['Neem oil spray during dormant/bud stages', 'Bacillus thuringiensis for leafrollers'],
        waterManagement: 'Use drip irrigation beneath tree canopy to avoid wetting foliage.',
        fertilizerManagement: 'Avoid excessive nitrogen which promotes overly lush growth susceptible to fire blight.',
        soilMaintenance: 'Maintain 3–4 inches of clean hardwood mulch around the drip line and aerate compacted orchard rows annually.',
        environmentalProtection: 'Mulch 3-4 inches around drip line avoiding direct contact with the trunk.',
        earlyWarningSigns: ['Velvety olive-green spots on leaves indicating early apple scab.'],
        whenToConsultExpert: 'Consult local agricultural extension if sudden branch wilting resembling shepherd crooks (Fire Blight) appears.'
      },
      growthInformation: {
        germinationInfo: 'Grown primarily via rootstock grafting; seeds do not come true to cultivar.',
        growthStages: ['Dormancy', 'Silver Tip', 'Green Tip', 'Pink Blossom', 'Petal Fall', 'Fruit Sizing', 'Ripening & Harvest'],
        approxGrowingTime: '3 to 5 years from bare-root planting to full commercial fruit production.',
        floweringSeason: 'Mid to Late Spring (April - May).',
        fruitingSeason: 'Late Summer to Early Autumn (September - October).',
        suitablePlantingSeason: 'Early Spring as soon as soil is workable, or Late Autumn before hard freeze.',
        harvestingInfo: 'Harvest when ground skin color transitions from green to warm yellow and fruit releases with an upward twist.',
        propagationMethods: ['T-budding', 'Chip budding', 'Whip-and-tongue grafting onto dwarf rootstocks'],
        suitableConditions: 'USDA Hardiness Zones 3 through 7.',
        verifiedVsEstimatedNote: 'Verified USDA cultivar and botanical phenology; current fruit freshness metrics are visual image estimates.'
      },
      nutritionalInformation: {
        nutritionStatus: 'verified',
        isEdible: true,
        disclaimer: 'Nutritional metrics per 100g of fresh edible portion based on USDA FoodData Central standards.',
        calories: '52 kcal',
        protein: '0.3 g',
        carbohydrates: '13.8 g',
        dietaryFiber: '2.4 g',
        naturalSugars: '10.4 g',
        fat: '0.2 g',
        vitamins: ['Vitamin C (8% DV)', 'Vitamin A (1% DV)', 'Vitamin B6 (3% DV)', 'Vitamin K (3% DV)'],
        minerals: ['Potassium (107 mg)', 'Calcium (6 mg)', 'Magnesium (5 mg)', 'Phosphorus (11 mg)'],
        nutritionalBenefits: [
          'High dietary pectin fiber supports healthy gut microbiome and regularity.',
          'Quercetin and polyphenol antioxidants combat cellular oxidative stress.',
          'Natural low glycemic index provides sustained energy without blood sugar spikes.'
        ]
      },
      careSchedule: {
        monday: 'Check soil moisture at root zone; apply drip irrigation if top 3 inches are dry.',
        tuesday: 'Inspect underside of leaves for early signs of mites or aphid colonies.',
        wednesday: 'Examine developing fruits for surface blemishes or hail marks.',
        thursday: 'Remove any sucker growth originating from below the rootstock graft union.',
        friday: 'Check mulch depth around the tree base; ensure trunk base remains clear.',
        saturday: 'Monitor pest pheromone traps and record moth catches.',
        sunday: 'Conduct weekly garden health walk; enjoy tree shade and record canopy development.',
        seasonalTips: 'In late winter apply dormant oil spray; in spring thin young fruits to one per cluster.'
      },
      scientificDisclaimer: 'Visual health estimations are generated via computer vision algorithms. Accurate chemical pesticide residue detection, internal pathology, and microbiological safety require laboratory testing.',
      scores: {
        freshnessScore: 94,
        healthyPercentage: 92,
        unhealthyPercentage: 8,
        spoilageRiskScore: 6,
        nutritionalQuality: 'High - Rich in dietary fiber, Vitamin C, and polyphenols.',
        ripenessStatus: 'Perfectly Ripe & Crisp'
      },
      nutritionPer100g: {
        calories: '52 kcal',
        protein: '0.3 g',
        carbs: '13.8 g',
        naturalSugars: '10.4 g',
        fiber: '2.4 g',
        fat: '0.2 g',
        waterContent: '85.5%',
        vitamins: ['Vitamin C (8% DV)', 'Vitamin A (1% DV)', 'Vitamin B6 (3% DV)'],
        minerals: ['Potassium (107 mg)', 'Calcium (6 mg)', 'Magnesium (5 mg)']
      },
      healthBenefits: [
        'Supports heart health by lowering LDL cholesterol.',
        'High dietary fiber promotes healthy digestion and satiety.',
        'Antioxidants help reduce oxidative stress and inflammation.'
      ],
      concerns: ['No visible bruising or mold detected.', 'Natural epidermal bloom present.'],
      recommendations: {
        bestWayToConsume: 'Fresh raw with skin on for maximum fiber, or sliced in salads.',
        howToWash: 'Rinse under cool running water and gently rub skin with clean hands.',
        howToStore: 'Store in the refrigerator crisper drawer to maintain crispness.',
        recommendedConditions: 'Temperature: 0°C to 4°C (32°F to 39°F), high humidity.',
        shouldBePeeled: 'No (Skin contains valuable fiber and antioxidants)',
        rawOrCooked: 'Best eaten raw'
      },
      disclaimer: 'Visual freshness estimation and damage detection are AI-estimated from images. Accurate nutritional exactness, chemical contamination, pesticide residues, and internal spoilage require laboratory testing.'
    }
  },
  {
    id: 'tomato_blight',
    name: 'Tomato Plant with Early Blight (Solanum lycopersicum)',
    type: 'plant',
    category: 'Vegetable Crop & Pathology',
    imageUrl: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80',
    analysis: {
      identification: {
        commonName: 'Tomato Plant',
        scientificName: 'Solanum lycopersicum',
        family: 'Solanaceae (Nightshade family)',
        category: 'Fruiting Vegetable Crop',
        species: 'Solanum lycopersicum',
        description: 'Tomato is an economically vital warm-season herbaceous perennial (grown as an annual) cultivated worldwide for its savory edible berry fruits.',
        origin: 'Native to western South America (Andean region); domesticated in Mesoamerica.',
        mainCharacteristics: ['Compound pinnate glandular leaves with distinct aromatic scent', 'Yellow star-shaped flowers', 'Weak sprawling stems requiring staking', 'Climacteric fleshy berries'],
        confidenceExplanation: 'High identification confidence from distinctive lobed glandular foliage and early blight concentric necrotic lesions.',
        isPlantImage: true,
        alternativeMatches: [
          { commonName: 'Potato Foliage (Late/Early Blight)', scientificName: 'Solanum tuberosum', confidencePercentage: 14, reason: 'Closely related Solanaceae leaf morphology' }
        ]
      },
      healthPercentages: {
        overallHealthScore: 58,
        healthyConditionPercentage: 55,
        unhealthyConditionPercentage: 45,
        diseaseSeverityPercentage: 42,
        visibleDamagePercentage: 35,
        leafHealthPercentage: 52,
        aiConfidencePercentage: 93,
        diseaseConfidencePercentage: 86,
        imageQualityScore: 92,
        assessmentSummary: 'Active fungal foliar symptoms observed on lower and mid-tier leaves exhibiting target-like concentric rings with chlorotic yellow halos.',
        healthNote: 'Visual pattern strongly resembles Alternaria solani (Early Blight); confirm with lab culture or extension service if rapid stem dieback occurs.'
      },
      plantInformation: {
        introduction: {
          whatIsThisPlant: 'A warm-season vegetable crop in the nightshade family cultivated globally for fresh and processed culinary consumption.',
          whatIsItUsedFor: 'Fresh culinary use, canning, paste production, sauces, and agricultural research.',
          whereDoesItGrow: 'Warm temperate and tropical zones in open field beds, high tunnels, or commercial hydroponic greenhouses.',
          whatMakesItSpecial: 'Rich in lycopene, an antioxidant pigment associated with cardiovascular health and cancer prevention.'
        },
        characteristics: {
          leafShape: 'Alternate pinnately compound with 5 to 9 saw-toothed leaflets.',
          leafColor: 'Deep green with yellowing (chlorosis) surrounding fungal necrotic lesions.',
          stemCharacteristics: 'Herbaceous, hairy with glandular trichomes that emit a pungent herbal aroma.',
          flowerCharacteristics: 'Cymes of 4 to 8 nodding yellow five-pointed blossoms.',
          rootInformation: 'Extensive fibrous root system with primary taproot penetrating up to 3 feet.',
          growthPattern: 'Indeterminate or determinate vining habit requiring trellising or cages.',
          approximateRequirements: 'Warm soil (>65°F), full sun, steady moisture, and heavy feeding.'
        },
        healthStatus: {
          isHealthy: false,
          isDamaged: true,
          visibleDiseases: ['Early Blight (Alternaria solani)'],
          pestSymptoms: ['Minor leaf miner trails visible on lower foliage'],
          nutrientDeficiencySymptoms: ['Secondary nitrogen deficiency due to fungal tissue necrosis'],
          visibleProblems: [
            'Concentric target-board rings on lower leaflets',
            'Broad chlorotic yellow halos surrounding dead brown tissue',
            'Risk of defoliation exposing green fruit to sunscald'
          ]
        },
        possibleDiseaseInfo: {
          diseaseName: 'Early Blight (Alternaria solani)',
          visibleSymptoms: [
            'Dark brown to black necrotic spots with concentric concentric rings (target spots)',
            'Chlorotic yellow halos surrounding lesions',
            'Progressive dieback of lower leaves ascending toward top'
          ],
          possibleCauses: [
            'Soil-borne fungal pathogen Alternaria solani',
            'Rain or sprinkler water splashing spores from soil onto lower foliage',
            'Prolonged leaf wetness during warm humid nights (75°F - 85°F)'
          ],
          spreadMechanism: 'Overwinters on infected plant debris and spreads upward via rain splash, overhead watering, wind currents, and unsterilized pruning tools.',
          severityEstimate: 'Moderate',
          recommendedNextSteps: [
            'Prune off all affected lower leaves up to 18 inches from the soil immediately.',
            'Disinfect pruning shears in 70% isopropyl alcohol between cuts.',
            'Apply organic copper fungicide or bio-fungicide (Bacillus subtilis) immediately.',
            'Apply heavy straw or plastic mulch to seal the soil surface.'
          ]
        }
      },
      careGuide: {
        watering: {
          volume: '1 to 2 inches of water per week; ensure soil is saturated 6 inches deep.',
          frequency: 'Deep soaking every 2-3 days; increase frequency during high heat.',
          signsOfOverwatering: ['Blossom end rot caused by calcium uptake disruption', 'Fruit splitting/cracking', 'Root rot'],
          signsOfUnderwatering: ['Wilting midday foliage', 'Dry blossom drop', 'Leathery foliage']
        },
        sunlight: {
          type: 'Full Direct Sun',
          hoursPerDay: 'Minimum 8 hours of direct unfiltered sunlight daily.',
          placement: 'South-facing open garden plot away from trees and shade structures.'
        },
        soil: {
          soilType: 'Loamy, compost-enriched soil with high organic matter and calcium reserve.',
          drainage: 'Excellent drainage required; plant on raised beds if soil has clay.',
          phRange: 'pH 6.2 to 6.8'
        },
        temperature: {
          idealRange: '70°F to 85°F (21°C to 29°C) daytime; 60°F to 70°F nighttime.',
          humidityRequirements: '40% to 70% relative humidity; avoid enclosed humid air.',
          seasonalCare: 'Provide frost cloth in late spring; shade cloth if temperatures exceed 95°F (35°C).'
        },
        fertilizer: {
          recommendedType: 'Low-nitrogen, high-phosphorus/potassium formula (e.g., 5-10-10) with bone meal.',
          applicationTiming: 'Side-dress when first fruit cluster reaches golf-ball size.',
          frequency: 'Every 3 to 4 weeks during peak fruiting season.',
          deficiencySigns: ['Purple leaf veins (Phosphorus deficiency)', 'Blossom end rot (Calcium deficiency)']
        },
        maintenance: {
          pruningInstructions: 'Pinch out non-fruiting suckers emerging from leaf axils on indeterminate varieties.',
          leafCleaning: 'Remove all dead foliage from ground level; never compost infected tomato leaves.',
          repottingGuidance: 'Bury stems deep when transplanting; adventitious roots form along buried stem.',
          growthMaintenance: 'Secure main stem to sturdy spiral stake or heavy gauge wire cage every 10 inches.'
        },
        commonCareMistakes: [
          'Watering leaves from overhead instead of irrigating directly at the soil line.',
          'Crowding plants closer than 24–30 inches, trapping humid stagnant air.',
          'Composting blighted tomato leaves, which allows fungal spores to overwinter.',
          'Irregular watering cycles that trigger blossom end rot and fruit cracking.'
        ]
      },
      usesAndBenefits: {
        practicalUses: ['Culinary salads, sauces, soups, and roasting', 'Seed saving for open-pollinated heirlooms'],
        agriculturalUses: ['High-value cash crop in open fields and greenhouse production'],
        gardeningUses: ['Premier summer vegetable garden staple and container plant'],
        decorativeUses: ['Ornamental foliage and vibrant red/orange fruit clusters in kitchen gardens'],
        environmentalBenefits: ['Flowers attract bumblebees which perform specialized buzz pollination'],
        commercialUses: ['Global food processing, ketchup, tomato paste, canned whole peeled tomatoes'],
        traditionalUses: ['Traditional topical skin astringent and herbal cooling compress in folk medicine.'],
        edibility: {
          isEdible: true,
          edibleParts: ['Ripe fruit only'],
          commonCookingMethods: ['Raw in salads', 'Simmered in sauces', 'Roasted with herbs', 'Sun-dried'],
          foodPreparation: 'Wash thoroughly under cool water. Slice fresh or peel skin after brief blanching.',
          toxicityWarning: 'CRITICAL TOXICITY WARNING: Green foliage, stems, roots, and flowers contain toxic glycoalkaloids (Solanine & Tomatine) and are POISONOUS. NEVER consume tomato leaves or vines. Only ripe fruits are safe to eat.',
          safetyNotice: 'Discard diseased leaves; do not feed infected foliage to domestic animals or livestock.'
        }
      },
      protectionAndTreatment: {
        diseaseProtection: [
          'Prune all lower leaves touching the ground to break the soil-to-leaf splash cycle.',
          'Install thick organic straw mulch or black landscape fabric beneath plants.',
          'Space plants at least 30 inches apart to facilitate maximum air circulation.'
        ],
        pestPrevention: [
          'Hand-pick large horned caterpillars (Tomato Hornworm) and inspect leaf undersides for aphids.',
          'Plant companion marigolds and basil to deter nematode and insect pests.'
        ],
        safeTreatmentOptions: [
          'Liquid copper octanoate spray applied every 7-10 days on both upper and lower leaf surfaces.',
          'Potassium bicarbonate spray to alter leaf pH against fungal germination.'
        ],
        organicTreatmentSuggestions: [
          'Bacillus amyloliquefaciens / Bacillus subtilis biological bio-fungicide drench.',
          'Diluted neem oil spray (1 oz per gallon with mild organic soap) at dusk.'
        ],
        waterManagement: 'STRICT RULE: Always water via drip irrigation or soaker hose at soil level. NEVER use overhead sprinklers.',
        fertilizerManagement: 'Avoid high-nitrogen fertilizers that create soft, watery tissue easily breached by fungal hyphae.',
        soilMaintenance: 'Remove all overwintering solanaceous crop residue, mulch beds with clean straw, and practice 3-year crop rotation.',
        environmentalProtection: 'Erect clear rain shelter or high-tunnel plastic during prolonged rainy spells to keep leaves dry.',
        earlyWarningSigns: ['Yellowing lower leaflets bearing tiny dark concentric pinpoint spots.'],
        whenToConsultExpert: 'If lesions spread rapidly to main stems causing dark girdling cankers, consult plant pathologist immediately.'
      },
      growthInformation: {
        germinationInfo: 'Seeds germinate in 6 to 10 days at soil temperatures between 75°F and 85°F (24°C - 29°C).',
        growthStages: ['Germination', 'Seedling', 'Vegetative Vining', 'First Inflorescence', 'Fruit Set', 'Fruit Sizing', 'Breaker Stage', 'Full Ripe Harvest'],
        approxGrowingTime: '65 to 85 days from transplanting to ripe harvest depending on cultivar.',
        floweringSeason: 'Continuous from early summer through first autumn frost.',
        fruitingSeason: 'Mid-summer through autumn.',
        suitablePlantingSeason: 'Late Spring after all danger of frost has passed and soil reaches 60°F+.',
        harvestingInfo: 'Pick when fruit achieves 90% full color and yields slightly to gentle finger pressure.',
        propagationMethods: ['Seed propagation', 'Rooting sucker side shoots in water or moist potting mix'],
        suitableConditions: 'USDA Zones 3-11 (grown as warm summer annual).',
        verifiedVsEstimatedNote: 'Verified crop phenology; foliar fungal severity is estimated visually from the submitted photograph.'
      },
      nutritionalInformation: {
        nutritionStatus: 'verified',
        isEdible: true,
        disclaimer: 'Nutritional metrics per 100g of raw ripe tomato fruit based on USDA FoodData Central.',
        calories: '18 kcal',
        protein: '0.9 g',
        carbohydrates: '3.9 g',
        dietaryFiber: '1.2 g',
        naturalSugars: '2.6 g',
        fat: '0.2 g',
        vitamins: ['Vitamin C (28% DV)', 'Vitamin A (17% DV)', 'Vitamin K (10% DV)', 'Folate (4% DV)'],
        minerals: ['Potassium (237 mg)', 'Manganese (6% DV)', 'Magnesium (11 mg)'],
        nutritionalBenefits: [
          'Exceptional concentration of bioavailable lycopene for cellular health.',
          'High potassium supports vascular elasticity and healthy blood pressure.',
          'High water content (94%) provides intracellular hydration.'
        ]
      },
      careSchedule: {
        monday: 'Inspect lower foliage for early blight lesion expansion; sanitize pruning shears and clip diseased leaves.',
        tuesday: 'Deep drip irrigation at soil level for 45 minutes; verify foliage remains completely dry.',
        wednesday: 'Prune unwanted suckers from indeterminate branch axils to maximize airflow.',
        thursday: 'Inspect leaf undersides for hornworms, whiteflies, and spider mites.',
        friday: 'Apply organic copper or Bacillus bio-fungicide protective spray at sunset.',
        saturday: 'Gently tie main stems to trellises and adjust cages to support ripening fruit clusters.',
        sunday: 'Harvest all breaker and fully ripe fruits to encourage continuous flower setting.',
        seasonalTips: 'Rotate planting location annually; never plant tomatoes in beds occupied by potatoes or eggplants in previous 3 years.'
      },
      scientificDisclaimer: 'Visual disease diagnosis is estimated using machine vision trained on agricultural leaf datasets. It does not substitute for laboratory fungal culture plating or PCR pathogen assay.',
      plantIdentification: {
        plantName: 'Tomato Plant',
        scientificName: 'Solanum lycopersicum',
        plantType: 'Vegetable Crop'
      },
      diseaseAnalysis: {
        isHealthy: false,
        diseaseName: 'Early Blight (Alternaria solani)',
        confidencePercentage: 91,
        severity: 'Moderate',
        visibleSymptoms: [
          'Dark brown concentric rings on older lower leaves',
          'Yellowing halo around leaf lesions',
          'Stem lesions and minor defoliation'
        ],
        possibleCauses: [
          'Fungal spores (Alternaria solani) spread by wind and splashing rain',
          'Prolonged leaf wetness and warm, humid conditions',
          'Nutrient deficiency (low nitrogen or potassium)'
        ],
        treatmentSuggestions: [
          'Remove and destroy infected lower leaves immediately.',
          'Apply copper-based fungicide or chlorothalonil every 7-10 days.',
          'Improve plant spacing to increase air circulation.'
        ],
        organicTreatment: [
          'Neem oil spray applied during early morning or late evening.',
          'Bacillus subtilis bio-fungicide application.',
          'Compost tea spray to boost beneficial microbial flora.'
        ],
        preventionMethods: [
          'Use disease-resistant tomato varieties.',
          'Water at the base of the plant using drip irrigation instead of overhead sprinklers.',
          'Practice 3-year crop rotation.'
        ],
        careInstructions: 'Keep foliage as dry as possible, mulch heavily around the base to prevent soil splashing onto leaves, and ensure full sun exposure.'
      },
      disclaimer: 'AI plant pathology analysis is based on visual symptom recognition from photographs and does not replace lab confirmation.'
    }
  },
  {
    id: 'monstera',
    name: 'Swiss Cheese Plant (Monstera deliciosa)',
    type: 'plant',
    category: 'Ornamental Houseplant',
    imageUrl: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&w=600&q=80',
    analysis: {
      identification: {
        commonName: 'Swiss Cheese Plant / Monstera',
        scientificName: 'Monstera deliciosa',
        family: 'Araceae (Arum family)',
        category: 'Tropical Epiphytic Vine / Foliage Houseplant',
        species: 'Monstera deliciosa Liebm.',
        description: 'An iconic tropical hemiepiphyte celebrated for its dramatic glossy perforated and fenestrated leaves that climb rainforest trees using strong aerial roots.',
        origin: 'Tropical rainforests of southern Mexico south to Panama.',
        mainCharacteristics: ['Deep leaf fenestrations and holes (perforations)', 'Thick aerial roots designed for climbing', 'Leathery evergreen heart-shaped foliage', 'Stout climbing vine habit'],
        confidenceExplanation: 'Definitive visual identification based on large perforated leaf blades and thick aerial root development.',
        isPlantImage: true,
        alternativeMatches: [
          { commonName: 'Small-Form Monstera', scientificName: 'Monstera borsigiana', confidencePercentage: 22, reason: 'Smaller internode ruffles; closely related climbing cultivar' }
        ]
      },
      healthPercentages: {
        overallHealthScore: 92,
        healthyConditionPercentage: 90,
        unhealthyConditionPercentage: 10,
        diseaseSeverityPercentage: 0,
        visibleDamagePercentage: 3,
        leafHealthPercentage: 94,
        aiConfidencePercentage: 97,
        diseaseConfidencePercentage: 89,
        imageQualityScore: 95,
        assessmentSummary: 'Vigorous tropical foliage with glossy deep-green cuticle, robust fenestration, healthy aerial nodes, and no visible signs of bacterial blight or thrip damage.',
        healthNote: 'Minor cosmetic edge wear accounts for the 10% non-optimal visual estimate; inspect root zone and undersides regularly.'
      },
      plantInformation: {
        introduction: {
          whatIsThisPlant: 'A climbing tropical evergreen vine famous for perforated foliage that has become the world’s most popular modern interior plant.',
          whatIsItUsedFor: 'Interior architectural decoration, air quality improvement, biophilic interior styling, and botanical gardens.',
          whereDoesItGrow: 'Native to wet tropical jungle understories; widely cultivated indoors worldwide.',
          whatMakesItSpecial: 'Leaves develop natural holes (fenestrations) in nature to let heavy rainforest winds and canopy sunlight pass through without tearing the leaf.'
        },
        characteristics: {
          leafShape: 'Cordate (heart-shaped) becoming deeply pinnatifid with natural oblong perforations.',
          leafColor: 'Deep glossy forest green with lighter lime-green juvenile leaves.',
          stemCharacteristics: 'Thick succulent climbing stems equipped with nodes and adventitious brown aerial roots.',
          flowerCharacteristics: 'White spathe enclosing a spadix resembling a miniature ear of corn (rare indoors).',
          rootInformation: 'Dual root system: subterranean fibrous potting roots plus climbing aerial roots.',
          growthPattern: 'Vining hemiepiphyte requiring a moss pole or wooden trellis support.',
          approximateRequirements: 'Bright indirect light, high humidity, warm indoor temperatures, and well-aerated potting mix.'
        },
        healthStatus: {
          isHealthy: true,
          isDamaged: false,
          visibleDiseases: [],
          pestSymptoms: [],
          nutrientDeficiencySymptoms: [],
          visibleProblems: ['Minor mechanical scratch on leaf edge; zero pest webs or bacterial leaf spots.']
        },
        possibleDiseaseInfo: {
          diseaseName: 'No visible disease detected.',
          visibleSymptoms: ['Glossy turgid lamina', 'Vibrant leaf margin'],
          possibleCauses: ['No visible foliar disease cues observed in this photograph.'],
          severityEstimate: 'None',
          recommendedNextSteps: ['Wipe dust off leaves monthly with a damp cloth and direct aerial roots into soil.']
        }
      },
      careGuide: {
        watering: {
          volume: 'Water thoroughly until water drains freely from drainage holes.',
          frequency: 'Allow the top 2 to 3 inches of potting mix to dry out completely before re-watering (approx every 7-10 days).',
          signsOfOverwatering: ['Yellowing lower leaves with black mushy stems', 'Edema blisters', 'Fungus gnats'],
          signsOfUnderwatering: ['Drooping limp leaves', 'Crispy dry brown leaf edges', 'Slow growth']
        },
        sunlight: {
          type: 'Bright Indirect Sunlight',
          hoursPerDay: '6 to 8 hours of filtered or bright indirect light daily.',
          placement: 'Near an east-facing window or 3-5 feet back from a bright south/west window. Avoid scorching direct midday sun.'
        },
        soil: {
          soilType: 'Chunky, airy aroid mix: 40% potting soil, 30% orchid bark, 20% perlite, 10% horticultural charcoal.',
          drainage: 'Extremely high drainage is essential to prevent root suffocation.',
          phRange: 'pH 5.5 to 6.5'
        },
        temperature: {
          idealRange: '68°F to 86°F (20°C to 30°C). Never expose to temperatures below 55°F (12°C).',
          humidityRequirements: 'Prefers 60% or higher humidity; tolerates normal indoor 40% humidity.',
          seasonalCare: 'Reduce watering frequency in winter months; keep away from cold window drafts and heat vents.'
        },
        fertilizer: {
          recommendedType: 'Balanced water-soluble houseplant fertilizer (20-20-20) diluted to half-strength.',
          applicationTiming: 'Once a month during active spring and summer growing season.',
          frequency: 'Monthly in spring/summer; halt completely during winter dormancy.',
          deficiencySigns: ['Small pale leaves failing to develop natural fenestrations (holes)']
        },
        maintenance: {
          pruningInstructions: 'Prune dead or old lower leaves at the base of the petiole using sanitized shears.',
          leafCleaning: 'Wipe both sides of leaves with a soft damp microfiber cloth every 2 weeks to clear dust and maximize photosynthesis.',
          repottingGuidance: 'Repot every 2 years in spring into a container 2 inches wider with abundant drainage holes.',
          growthMaintenance: 'Train aerial roots onto a damp sphagnum moss pole to stimulate gigantic leaf sizing.'
        },
        commonCareMistakes: [
          'Using dense, soggy potting soil without bark or perlite, leading to root rot.',
          'Watering on a strict calendar schedule instead of checking soil dryness 2–3 inches deep.',
          'Placing in harsh direct afternoon sun that scorches leaf blades.',
          'Leaving dust buildup on large leaves, reducing indoor photosynthesis efficiency.'
        ]
      },
      usesAndBenefits: {
        practicalUses: ['Indoor air purification (absorbs VOCs and dust)', 'Humidity regulation in indoor spaces'],
        agriculturalUses: ['Non-agricultural; specialized commercial greenhouse ornamental nursery crop'],
        gardeningUses: ['Tropical landscaping in frost-free USDA Zone 10-12 gardens'],
        decorativeUses: ['Statement architectural centerpiece in homes, hotels, and modern offices'],
        environmentalBenefits: ['Foliage traps airborne particulates and transpires moisture'],
        commercialUses: ['Global houseplant nursery industry, cut foliage for luxury floral arrangements'],
        traditionalUses: ['Traditional Mexican artisans weave aerial roots into baskets and ropes.'],
        edibility: {
          isEdible: false,
          edibleParts: ['None in indoor settings (Only fully ripe wild fruit is edible after 12 months)'],
          commonCookingMethods: ['Not Applicable – Do not cook or ingest.'],
          foodPreparation: 'Not Applicable – Ornamental houseplant.',
          toxicityWarning: 'CRITICAL TOXICITY WARNING: ALL parts of Monstera deliciosa contain insoluble calcium oxalate crystals. Ingestion causes immediate intense burning of mouth, lips, and tongue, severe oral swelling, and digestive distress. TOXIC TO CATS, DOGS, AND HUMANS. Keep out of reach of pets and young children.',
          safetyNotice: 'Wear gardening gloves when pruning as raw sap may cause mild contact dermatitis.'
        }
      },
      protectionAndTreatment: {
        diseaseProtection: [
          'Never leave standing water in cachepot saucers to prevent Pythium root rot.',
          'Maintain room air circulation with an oscillating fan.'
        ],
        pestPrevention: [
          'Regularly inspect undersides of leaf blades for thrips, spider mites, and scale insects.',
          'Isolate any new houseplants for 14 days before placing near Monstera.'
        ],
        safeTreatmentOptions: [
          'Insecticidal soap spray for spider mites and aphids.',
          'Systemic imidacloprid granules or spinosad spray if thrips appear.'
        ],
        organicTreatmentSuggestions: [
          'Wash foliage with diluted Castile soap and wipe dry.',
          'Cold-pressed neem oil spray applied under ambient indoor lighting.'
        ],
        waterManagement: 'Use room-temperature filtered or tap water allowed to sit for 24 hours to off-gas chlorine.',
        fertilizerManagement: 'Flush the soil with clean water every 4 months to prevent fertilizer salt crusting.',
        soilMaintenance: 'Refresh top 2 inches of bark-perlite aroid mix annually and ensure pot drainage holes remain unobstructed.',
        environmentalProtection: 'Keep plant at least 3 feet away from air conditioners, radiators, and heating vents.',
        earlyWarningSigns: ['Tiny silvery streaks with black specks on leaves (thrip damage); brown crispy tips (low humidity).'],
        whenToConsultExpert: 'If stems become soft, black, and foul-smelling near soil line, immediate root rot rescue is required.'
      },
      growthInformation: {
        germinationInfo: 'Slow germination from seed (2-4 weeks); commercially propagated almost exclusively via stem cuttings.',
        growthStages: ['Node cutting rooting', 'Juvenile un-fenestrated foliage', 'Sub-adult notched foliage', 'Mature fenestrated foliage with climbing habit'],
        approxGrowingTime: 'Reaches mature 6-8 foot height in 3-5 years indoors when supported on a moss pole.',
        floweringSeason: 'Rarely flowers indoors; spring/summer in tropical rainforests.',
        fruitingSeason: '12-14 months after flowering in wild habitats.',
        suitablePlantingSeason: 'Year-round indoors; Spring is optimal for outdoor planting in tropical zones.',
        harvestingInfo: 'Ornamental foliage specimen — not harvested for food.',
        propagationMethods: ['Stem node cuttings with at least 1 aerial root', 'Air layering', 'Water propagation of single-eye nodes'],
        suitableConditions: 'Indoor temperature 68°F-86°F (20°C-30°C); USDA Zones 10-12 outdoor.',
        verifiedVsEstimatedNote: 'Verified botanical profile for Monstera deliciosa; plant vigor score is estimated visually.'
      },
      nutritionalInformation: {
        nutritionStatus: 'not_applicable',
        isEdible: false,
        disclaimer: 'Not Applicable – Ornamental houseplant with toxic calcium oxalate crystals.',
        calories: '',
        protein: '',
        carbohydrates: '',
        dietaryFiber: '',
        naturalSugars: '',
        fat: '',
        vitamins: [],
        minerals: [],
        nutritionalBenefits: []
      },
      careSchedule: {
        monday: 'Check top 3 inches of potting mix; water thoroughly if completely dry.',
        tuesday: 'Mist moss pole with room temperature water to encourage aerial root attachment.',
        wednesday: 'Gently wipe large leaf surfaces with a soft damp microfiber cloth to remove dust.',
        thursday: 'Inspect leaf crevices and petioles for signs of mealybugs or spider mite webs.',
        friday: 'Rotate pot 90 degrees toward the light source to promote symmetrical, upright growth.',
        saturday: 'Tuck long wandering aerial roots into the soil or wrap them around the moss pole.',
        sunday: 'Enjoy the biophilic beauty of your Monstera; note any newly unfurling leaf frills.',
        seasonalTips: 'In spring apply diluted half-strength organic fertilizer; in autumn reduce watering cadence.'
      },
      scientificDisclaimer: 'Visual health estimations are generated via computer vision algorithms. Accurate chemical pesticide residue detection, internal pathology, and microbiological safety require laboratory testing.'
    }
  }
];
