import React, { useState } from 'react';
import {
  ArrowLeftRight, Droplets, Sun, Sprout, ShieldAlert,
  Wrench, Apple, Layers, Sparkles
} from 'lucide-react';
import { CompletePlantAnalysis } from '../sampleItems';
import { TranslationDictionary } from '../translations';

interface PlantComparisonViewProps {
  availableItems: Array<{ id: string; name: string; analysis: CompletePlantAnalysis }>;
  t: TranslationDictionary;
}

export const PlantComparisonView: React.FC<PlantComparisonViewProps> = ({
  availableItems,
  t
}) => {
  const [selectedIdA, setSelectedIdA] = useState<string>(availableItems[0]?.id || '');
  const [selectedIdB, setSelectedIdB] = useState<string>(availableItems[1]?.id || availableItems[0]?.id || '');

  const foundA = availableItems.find(i => i.id === selectedIdA) || availableItems[0];
  const foundB = availableItems.find(i => i.id === selectedIdB) || availableItems[1] || availableItems[0];
  const itemA = foundA?.analysis;
  const itemB = foundB?.analysis;

  const getMetric = (item: CompletePlantAnalysis | undefined, type: string) => {
    if (!item) return t.notAvailableShort;
    switch (type) {
      case 'health':
        return `${item.healthPercentages?.overallHealthScore ?? item.scores?.freshnessScore ?? 85}% ${t.visualHealthScoreSuffix}`;
      case 'water':
        return `${item.careGuide?.watering?.frequency || '—'} (${item.careGuide?.watering?.volume || '—'})`;
      case 'sun':
        return `${item.careGuide?.sunlight?.type || '—'} — ${item.careGuide?.sunlight?.hoursPerDay || '—'}`;
      case 'soil':
        return `${item.careGuide?.soil?.soilType || '—'} (${item.careGuide?.soil?.phRange || '—'})`;
      case 'growth':
        return `${item.growthInformation?.approxGrowingTime || '—'} (${item.growthInformation?.floweringSeason || '—'})`;
      case 'disease':
        return item.plantInformation?.healthStatus?.isHealthy
          ? t.highResistanceNoDisease
          : `${t.susceptibleToPrefix} ${item.plantInformation?.possibleDiseaseInfo?.diseaseName || t.unhealthyCondition}`;
      case 'maintenance':
        return item.careGuide?.maintenance?.pruningInstructions || '—';
      case 'uses':
        return item.usesAndBenefits?.edibility?.isEdible
          ? `${t.edibleProducePrefix} (${item.usesAndBenefits?.edibility?.edibleParts?.join(', ') || '—'})`
          : `${t.ornamentalEcologicalPrefix} (${item.usesAndBenefits?.edibility?.toxicityWarning || t.nonEdibleToxicBadge})`;
      default:
        return t.notAvailableShort;
    }
  };

  const comparisonRows = [
    { key: 'health', title: t.compareRowHealth, icon: Sparkles, color: 'text-emerald-400' },
    { key: 'water', title: t.compareRowWater, icon: Droplets, color: 'text-cyan-400' },
    { key: 'sun', title: t.compareRowSun, icon: Sun, color: 'text-amber-400' },
    { key: 'soil', title: t.compareRowSoil, icon: Sprout, color: 'text-emerald-300' },
    { key: 'growth', title: t.compareRowGrowth, icon: Layers, color: 'text-teal-400' },
    { key: 'disease', title: t.compareRowDisease, icon: ShieldAlert, color: 'text-rose-400' },
    { key: 'maintenance', title: t.compareRowMaintenance, icon: Wrench, color: 'text-slate-300' },
    { key: 'uses', title: t.compareRowUses, icon: Apple, color: 'text-purple-400' },
  ];

  const nameA = foundA?.name || itemA?.identification?.commonName || t.specimenABadge;
  const nameB = foundB?.name || itemB?.identification?.commonName || t.specimenBBadge;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">

      {/* Header */}
      <div className="border-b border-slate-800 pb-6 space-y-2">
        <div className="inline-flex items-center space-x-2 bg-emerald-500/10 border border-emerald-500/30 px-3.5 py-1 rounded-full text-emerald-400 text-xs font-bold uppercase">
          <ArrowLeftRight className="w-3.5 h-3.5" />
          <span>{t.aiComparativeBadge}</span>
        </div>
        <h2 className="text-3xl font-extrabold text-white">{t.compareTool}</h2>
        <p className="text-sm text-slate-400">
          {t.compareSubtitle}
        </p>
      </div>

      {/* Selectors Bar */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-900/90 border border-slate-800 p-6 rounded-3xl shadow-xl">
        <div className="space-y-2">
          <label className="text-xs font-bold text-emerald-400 uppercase tracking-wider block">{t.specimenALabel}</label>
          <select
            value={selectedIdA}
            onChange={(e) => setSelectedIdA(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-3.5 text-sm font-bold text-white focus:outline-none focus:border-emerald-500 cursor-pointer"
          >
            {availableItems.map(item => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-cyan-400 uppercase tracking-wider block">{t.specimenBLabel}</label>
          <select
            value={selectedIdB}
            onChange={(e) => setSelectedIdB(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-3.5 text-sm font-bold text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
          >
            {availableItems.map(item => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Plant Cards Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {itemA && (
          <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 flex items-center space-x-4 shadow-xl">
            {itemA.imageUrl && (
              <img src={itemA.imageUrl} alt={nameA} className="w-16 h-16 rounded-2xl object-cover border border-emerald-500/40 shrink-0" />
            )}
            <div>
              <span className="text-[10px] font-bold text-emerald-400 uppercase">{t.specimenABadge}</span>
              <h3 className="text-xl font-bold text-white">{nameA}</h3>
              <p className="text-xs text-slate-400 italic">{itemA.identification?.scientificName}</p>
            </div>
          </div>
        )}

        {itemB && (
          <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 flex items-center space-x-4 shadow-xl">
            {itemB.imageUrl && (
              <img src={itemB.imageUrl} alt={nameB} className="w-16 h-16 rounded-2xl object-cover border border-cyan-500/40 shrink-0" />
            )}
            <div>
              <span className="text-[10px] font-bold text-cyan-400 uppercase">{t.specimenBBadge}</span>
              <h3 className="text-xl font-bold text-white">{nameB}</h3>
              <p className="text-xs text-slate-400 italic">{itemB.identification?.scientificName}</p>
            </div>
          </div>
        )}
      </div>

      {/* Comparison Rows */}
      <div className="space-y-4">
        {comparisonRows.map((row) => {
          const IconComponent = row.icon;
          return (
            <div key={row.key} className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
              <div className="flex items-center space-x-2.5 border-b border-slate-800/80 pb-2.5">
                <IconComponent className={`w-4 h-4 ${row.color}`} />
                <h4 className="text-sm font-bold text-white">{row.title}</h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800/90 space-y-1">
                  <span className="text-[10px] font-bold text-emerald-400 uppercase block">
                    {nameA}
                  </span>
                  <p className="text-slate-200 font-medium leading-relaxed">{getMetric(itemA, row.key)}</p>
                </div>

                <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800/90 space-y-1">
                  <span className="text-[10px] font-bold text-cyan-400 uppercase block">
                    {nameB}
                  </span>
                  <p className="text-slate-200 font-medium leading-relaxed">{getMetric(itemB, row.key)}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
