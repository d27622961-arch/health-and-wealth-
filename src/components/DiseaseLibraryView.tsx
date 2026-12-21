import React, { useState, useMemo } from 'react';
import {
  Bug,
  Search,
  Shield,
  ChevronDown,
  AlertTriangle,
  Sparkles,
  Leaf,
  Droplets,
} from 'lucide-react';
import { TranslationDictionary } from '../translations';

type PathogenCategory = 'All' | 'Fungal' | 'Bacterial' | 'Viral' | 'Pest' | 'Nutrient';

interface DiseaseEntry {
  id: string;
  name: string;
  scientificName: string;
  category: Exclude<PathogenCategory, 'All'>;
  severity: 'Low' | 'Moderate' | 'High' | 'Critical';
  affectedPlants: string;
  symptoms: string[];
  causes: string;
  spread: string;
  treatment: string[];
  prevention: string[];
}

const DISEASE_DATABASE: DiseaseEntry[] = [
  {
    id: 'early-blight',
    name: 'Early Blight',
    scientificName: 'Alternaria solani',
    category: 'Fungal',
    severity: 'High',
    affectedPlants: 'Tomatoes, potatoes, peppers, eggplants',
    symptoms: [
      'Dark brown concentric "target-spot" rings on older lower leaves',
      'Yellow halo surrounding necrotic leaf lesions',
      'Premature yellowing, leaf drop, and sunscald on exposed fruit',
    ],
    causes: 'Warm humid conditions (24–29°C) with frequent leaf wetness and splashing rain.',
    spread: 'Windborne fungal spores, splashing irrigation water, and overwintering plant debris.',
    treatment: [
      'Remove and dispose of infected lower leaves immediately (do not compost).',
      'Apply organic copper fungicide or neem oil spray every 7–10 days in the evening.',
      'Use Bacillus subtilis bio-fungicide to suppress spore germination.',
    ],
    prevention: [
      'Water directly at the soil line — never overhead.',
      'Space plants for airflow and apply clean straw mulch.',
      'Rotate nightshade crops every 3 years.',
    ],
  },
  {
    id: 'late-blight',
    name: 'Late Blight',
    scientificName: 'Phytophthora infestans',
    category: 'Fungal',
    severity: 'Critical',
    affectedPlants: 'Tomatoes, potatoes',
    symptoms: [
      'Large water-soaked olive-green to dark brown irregular patches on leaves',
      'White fuzzy mildew growth on leaf undersides in humid mornings',
      'Rapid stem blackening and firm brown rot on fruits and tubers',
    ],
    causes: 'Cool, damp weather (15–22°C) with prolonged dew or rainy periods.',
    spread: 'Fast-moving windborne sporangia traveling kilometers between fields.',
    treatment: [
      'Isolate and remove heavily infected plants to stop field-wide spread.',
      'Apply protective copper-based spray before wet weather events.',
      'Destroy infected fruit/foliage safely away from garden beds.',
    ],
    prevention: [
      'Select blight-resistant cultivars.',
      'Ensure wide row spacing and good canopy ventilation.',
      'Avoid evening overhead irrigation.',
    ],
  },
  {
    id: 'powdery-mildew',
    name: 'Powdery Mildew',
    scientificName: 'Erysiphales species',
    category: 'Fungal',
    severity: 'Moderate',
    affectedPlants: 'Cucumbers, squash, roses, grapes, wheat, indoor ornamentals',
    symptoms: [
      'White or gray talcum-like dusty coating on upper leaf surfaces and stems',
      'Leaf curling, distortion, and stunted young shoots',
      'Reduced flowering and premature senescence',
    ],
    causes: 'High humidity combined with dry leaf surfaces, shade, and stagnant air.',
    spread: 'Airborne spores carried easily by wind, hands, and pruning tools.',
    treatment: [
      'Spray potassium bicarbonate solution or diluted milk spray (1:9 milk to water) in morning sun.',
      'Apply cold-pressed neem oil emulsion weekly until white patches fade.',
      'Trim severely coated leaves to open the canopy.',
    ],
    prevention: [
      'Place plants in full sun or bright airy positions.',
      'Prune dense inner foliage to keep air moving.',
      'Avoid excessive high-nitrogen fertilizer.',
    ],
  },
  {
    id: 'bacterial-leaf-spot',
    name: 'Bacterial Leaf Spot',
    scientificName: 'Xanthomonas species',
    category: 'Bacterial',
    severity: 'High',
    affectedPlants: 'Peppers, tomatoes, lettuce, stone fruits, ornamentals',
    symptoms: [
      'Small water-soaked dark specks that turn brown/black with yellow margins',
      'Shot-hole appearance where dead centers drop out',
      'Raised scabby corky lesions on fruits',
    ],
    causes: 'Warm wet weather (25–30°C) and contaminated seeds or pruning shears.',
    spread: 'Rain splash, overhead sprinklers, working with wet foliage, and infected seed.',
    treatment: [
      'Prune affected leaves using alcohol-sterilized shears between cuts.',
      'Apply copper bactericide early to limit bacterial multiplication.',
      'Avoid touching plants while leaves are wet with dew or rain.',
    ],
    prevention: [
      'Use certified disease-free seeds and clean potting media.',
      'Switch to drip irrigation.',
      'Sanitize tools and garden stakes between seasons.',
    ],
  },
  {
    id: 'mosaic-virus',
    name: 'Mosaic Virus',
    scientificName: 'Tobacco / Cucumber Mosaic Virus',
    category: 'Viral',
    severity: 'High',
    affectedPlants: 'Tomatoes, cucumbers, peppers, tobacco, ornamentals',
    symptoms: [
      'Mottled light-green, dark-green, and yellow mosaic patterns on leaves',
      'Stunted, twisted, or "shoestring" deformed foliage',
      'Ring spots and bumpy uneven ripening on fruits',
    ],
    causes: 'Viral infection transmitted mechanically or via sap-sucking insect vectors.',
    spread: 'Aphids, whiteflies, thrips, and contaminated hands/pruning tools.',
    treatment: [
      'No chemical cure exists for viral infections — remove and discard infected plants promptly.',
      'Control aphids and whiteflies with insecticidal soap or neem oil.',
      'Wash hands thoroughly with soap after handling diseased plants.',
    ],
    prevention: [
      'Choose virus-resistant hybrid varieties.',
      'Install fine insect netting over seedlings.',
      'Disinfect shears with 70% rubbing alcohol or bleach solution.',
    ],
  },
  {
    id: 'aphid-spider-mites',
    name: 'Aphids & Spider Mites',
    scientificName: 'Aphidoidea / Tetranychidae',
    category: 'Pest',
    severity: 'Moderate',
    affectedPlants: 'Almost all vegetables, roses, fruit trees, indoor plants',
    symptoms: [
      'Clusters of tiny green/black/yellow insects or fine webbing under leaves',
      'Sticky honeydew residue encouraging black sooty mold',
      'Yellow stippled dots, curling tips, and distorted new growth',
    ],
    causes: 'Warm dry conditions, stressed plants, and lack of beneficial predators.',
    spread: 'Wind currents, winged adult insects, and moving infested pots.',
    treatment: [
      'Dislodge pests with a gentle jet of water focused under leaves.',
      'Apply insecticidal potassium soap or neem oil spray every 5–7 days.',
      'Introduce beneficial predators such as ladybugs and lacewings.',
    ],
    prevention: [
      'Inspect leaf undersides weekly for early clusters.',
      'Quarantine newly purchased plants for 10–14 days.',
      'Avoid over-fertilizing with fast-release nitrogen.',
    ],
  },
  {
    id: 'root-rot',
    name: 'Root Rot',
    scientificName: 'Pythium / Phytophthora / Fusarium',
    category: 'Fungal',
    severity: 'Critical',
    affectedPlants: 'Indoor houseplants, herbs, citrus, vegetables, flowers',
    symptoms: [
      'Soft, mushy brown or black roots with foul swampy odor',
      'Sudden wilting and yellowing despite wet soil',
      'Collapse at the soil-line stem base',
    ],
    causes: 'Overwatering, compacted heavy soil, and blocked container drainage holes.',
    spread: 'Waterlogged contaminated soil and reused unsterilized pots.',
    treatment: [
      'Unpot immediately, gently wash roots, and trim all mushy black sections.',
      'Repot into fresh, airy, well-draining potting mix inside a sanitized pot with drainage holes.',
      'Hold watering until the top 2–3 inches of soil dry out.',
    ],
    prevention: [
      'Check soil moisture by finger test before every watering.',
      'Mix perlite, pumice, or coarse bark into potting mixes.',
      'Empty saucers 15 minutes after watering.',
    ],
  },
  {
    id: 'iron-chlorosis',
    name: 'Iron / Nutrient Chlorosis',
    scientificName: 'Abiotic Nutritional Stress',
    category: 'Nutrient',
    severity: 'Low',
    affectedPlants: 'Citrus, roses, hydrangeas, tomatoes, houseplants',
    symptoms: [
      'Yellowing leaf tissue between green veins (interveinal chlorosis)',
      'Youngest top leaves affected first (iron) or older lower leaves first (nitrogen)',
      'Brown crispy leaf margins in prolonged deficiency',
    ],
    causes: 'High soil pH locking out micronutrients, compacted roots, or depleted soil.',
    spread: 'Non-contagious environmental/soil imbalance (does not spread plant-to-plant).',
    treatment: [
      'Test soil pH and amend alkaline soil toward 6.0–6.8 with compost or elemental sulfur.',
      'Apply chelated iron foliar spray or balanced organic kelp/compost tea.',
      'Improve soil drainage so roots can absorb nutrients properly.',
    ],
    prevention: [
      'Refresh beds annually with rich mature compost.',
      'Avoid over-watering which leaches soluble nutrients.',
      'Fertilize gently on a seasonal schedule.',
    ],
  },
];

interface DiseaseLibraryViewProps {
  onAskAi: (question: string) => void;
  t: TranslationDictionary;
}

export const DiseaseLibraryView: React.FC<DiseaseLibraryViewProps> = ({ onAskAi, t }) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<PathogenCategory>('All');
  const [expandedId, setExpandedId] = useState<string | null>('early-blight');

  const categories: PathogenCategory[] = ['All', 'Fungal', 'Bacterial', 'Viral', 'Pest', 'Nutrient'];

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DISEASE_DATABASE.filter((entry) => {
      const matchesCat = categoryFilter === 'All' || entry.category === categoryFilter;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        entry.name.toLowerCase().includes(q) ||
        entry.scientificName.toLowerCase().includes(q) ||
        entry.affectedPlants.toLowerCase().includes(q) ||
        entry.symptoms.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, categoryFilter]);

  const severityBadge = (sev: DiseaseEntry['severity']) => {
    if (sev === 'Critical') return 'bg-rose-500/20 text-rose-300 border-rose-500/40';
    if (sev === 'High') return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
    if (sev === 'Moderate') return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40';
    return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center space-x-2 bg-rose-500/10 border border-rose-500/30 px-3.5 py-1.5 rounded-full text-rose-300 text-xs font-bold uppercase tracking-wider">
            <Bug className="w-3.5 h-3.5" />
            <span>Plant Pathology Reference</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Disease & Pest Information Library
          </h2>
          <p className="text-sm text-slate-400 max-w-2xl">
            Browse verified symptom guides, transmission pathways, safe organic treatments, and prevention steps for common plant diseases.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search disease, crop, or symptom..."
            aria-label="Search diseases"
            className="w-full bg-slate-900 border border-slate-800 focus:border-emerald-500 rounded-2xl ps-10 pe-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none transition"
          />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition border ${
              categoryFilter === cat
                ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg shadow-emerald-500/20'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-emerald-500/40 hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center space-y-3">
          <AlertTriangle className="w-10 h-10 text-slate-500 mx-auto" />
          <p className="text-slate-300 font-semibold text-sm">No matching diseases found for "{searchQuery}".</p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setCategoryFilter('All');
            }}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 text-xs font-bold border border-slate-700 transition"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filtered.map((entry) => {
            const isExpanded = expandedId === entry.id;
            return (
              <div
                key={entry.id}
                className={`bg-slate-900/90 backdrop-blur-xl border rounded-3xl p-6 shadow-xl transition-all flex flex-col justify-between space-y-4 ${
                  isExpanded ? 'border-emerald-500/50' : 'border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-extrabold text-white">{entry.name}</h3>
                        <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-bold uppercase bg-slate-950 border border-slate-700 text-slate-300">
                          {entry.category}
                        </span>
                      </div>
                      <p className="text-xs italic text-emerald-400">{entry.scientificName}</p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-extrabold border shrink-0 ${severityBadge(
                        entry.severity
                      )}`}
                    >
                      {entry.severity}
                    </span>
                  </div>

                  <div className="text-xs text-slate-300 bg-slate-950/70 p-3.5 rounded-2xl border border-slate-800">
                    <span className="text-slate-400 font-bold uppercase block mb-1">Affected Plants</span>
                    <span>{entry.affectedPlants}</span>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Key Visible Symptoms
                    </span>
                    <ul className="text-xs text-slate-300 space-y-1 list-disc list-inside leading-relaxed">
                      {entry.symptoms.map((sym, i) => (
                        <li key={i}>{sym}</li>
                      ))}
                    </ul>
                  </div>

                  {isExpanded && (
                    <div className="space-y-4 pt-3 border-t border-slate-800 animate-fadeIn">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 space-y-1">
                          <span className="font-bold text-cyan-400 uppercase flex items-center gap-1">
                            <Droplets className="w-3.5 h-3.5" />
                            Causes
                          </span>
                          <p className="text-slate-300 leading-relaxed">{entry.causes}</p>
                        </div>
                        <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 space-y-1">
                          <span className="font-bold text-rose-400 uppercase flex items-center gap-1">
                            <Bug className="w-3.5 h-3.5" />
                            How It Spreads
                          </span>
                          <p className="text-slate-300 leading-relaxed">{entry.spread}</p>
                        </div>
                      </div>

                      <div className="bg-emerald-950/25 border border-emerald-500/30 p-4 rounded-2xl space-y-2 text-xs">
                        <span className="font-bold text-emerald-400 uppercase flex items-center gap-1.5">
                          <Leaf className="w-3.5 h-3.5" />
                          Treatment Recommendations
                        </span>
                        <ul className="text-slate-200 space-y-1 list-disc list-inside">
                          {entry.treatment.map((tr, i) => (
                            <li key={i}>{tr}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl space-y-2 text-xs">
                        <span className="font-bold text-teal-400 uppercase flex items-center gap-1.5">
                          <Shield className="w-3.5 h-3.5" />
                          Prevention Methods
                        </span>
                        <ul className="text-slate-300 space-y-1 list-disc list-inside">
                          {entry.prevention.map((pr, i) => (
                            <li key={i}>{pr}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 text-xs font-bold border border-slate-700 transition inline-flex items-center gap-1.5"
                  >
                    <span>{isExpanded ? t.collapseSection : t.expandSection}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onAskAi(
                        `How do I identify, treat organically, and prevent ${entry.name} (${entry.scientificName}) on my plants?`
                      )
                    }
                    className="px-4 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 text-xs font-bold border border-emerald-500/30 transition inline-flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{t.askAiAboutThisTopic}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
