import React, { useState } from 'react';
import {
  Sprout, Trash2, Droplets, FileText, Check, Plus, Sparkles, Scissors, Bug
} from 'lucide-react';
import { CompletePlantAnalysis } from '../sampleItems';
import { TranslationDictionary } from '../translations';

export type GardenCareEventType = 'water' | 'fertilize' | 'prune' | 'pest';

export interface SavedPlantRecord {
  id: string;
  savedAt: string;
  analysis: CompletePlantAnalysis;
  userNotes: string;
  completedTasks: string[];
  lastWateredDate?: string;
  lastFertilizedDate?: string;
  lastPrunedDate?: string;
  lastPestCheckDate?: string;
}

interface MyGardenViewProps {
  savedPlants: SavedPlantRecord[];
  onOpenAnalysis: (analysis: CompletePlantAnalysis) => void;
  onRemovePlant: (id: string) => void;
  onUpdateNotes: (id: string, notes: string) => void;
  onToggleTask: (id: string, taskKey: string) => void;
  onWaterPlant: (id: string) => void;
  onLogCareEvent?: (id: string, eventType: GardenCareEventType) => void;
  onScanNewPlant: () => void;
  t: TranslationDictionary;
}

export const MyGardenView: React.FC<MyGardenViewProps> = ({
  savedPlants,
  onOpenAnalysis,
  onRemovePlant,
  onUpdateNotes,
  onToggleTask,
  onWaterPlant,
  onLogCareEvent,
  onScanNewPlant,
  t
}) => {
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState<string>('');

  const weekdayLabels: Record<string, string> = {
    monday: t.monday,
    tuesday: t.tuesday,
    wednesday: t.wednesday,
    thursday: t.thursday,
    friday: t.friday,
    saturday: t.saturday,
    sunday: t.sunday,
  };

  const startEditNotes = (plant: SavedPlantRecord) => {
    setEditingNotesId(plant.id);
    setNoteText(plant.userNotes || '');
  };

  const saveNotes = (id: string) => {
    onUpdateNotes(id, noteText);
    setEditingNotesId(null);
  };

  const handleCareClick = (id: string, type: GardenCareEventType) => {
    if (onLogCareEvent) {
      onLogCareEvent(id, type);
    } else if (type === 'water') {
      onWaterPlant(id);
    }
  };

  if (savedPlants.length === 0) {
    return (
      <div className="max-w-4xl mx-auto py-16 px-4 text-center space-y-6 animate-fadeIn">
        <div className="w-20 h-20 rounded-3xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mx-auto shadow-2xl shadow-emerald-500/20">
          <Sprout className="w-10 h-10 text-emerald-400" />
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl font-extrabold text-white">{t.myGardenEmptyTitle}</h2>
          <p className="text-slate-400 text-sm max-w-md mx-auto">
            {t.myGardenEmptyDesc}
          </p>
        </div>
        <button
          onClick={onScanNewPlant}
          className="px-8 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm shadow-xl shadow-emerald-500/20 transition inline-flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>{t.scanFirstPlant}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">{t.myGardenTitle}</h2>
          <p className="text-sm text-slate-400 mt-1">
            {t.myGardenSubtitle} ({savedPlants.length} {t.plantsLabel})
          </p>
        </div>
        <button
          onClick={onScanNewPlant}
          className="px-5 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs shadow-lg shadow-emerald-500/20 transition flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>{t.addNewPlant}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {savedPlants.map((plant) => {
          const a = plant.analysis;
          const commonName = a.identification?.commonName || a.plantIdentification?.plantName || t.mySavedGarden;
          const scientific = a.identification?.scientificName || a.plantIdentification?.scientificName || '';
          const healthScore = a.healthPercentages?.overallHealthScore ?? a.scores?.freshnessScore ?? 80;
          const care = a.careSchedule || {
            monday: a.careGuide?.watering?.frequency || '—',
            wednesday: a.careGuide?.sunlight?.hoursPerDay || '—',
            friday: a.careGuide?.soil?.drainage || '—',
            sunday: a.careGuide?.maintenance?.pruningInstructions || '—'
          };

          return (
            <div key={plant.id} className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6 flex flex-col justify-between backdrop-blur-xl">

              {/* Header Info */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center space-x-4">
                  {a.imageUrl ? (
                    <img src={a.imageUrl} alt={commonName} loading="lazy" className="w-16 h-16 rounded-2xl object-cover border border-emerald-500/40 shrink-0" />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center shrink-0">
                      <Sprout className="w-8 h-8 text-emerald-400" />
                    </div>
                  )}
                  <div>
                    <h3 className="text-xl font-bold text-white">{commonName}</h3>
                    <p className="text-xs text-emerald-400 italic">{scientific}</p>
                    <span className="text-[11px] text-slate-400">{t.savedOnLabel} {plant.savedAt}</span>
                  </div>
                </div>

                <div className="flex flex-col items-end space-y-1">
                  <span className={`text-xs font-black px-3 py-1 rounded-full ${
                    healthScore >= 75 ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  }`}>
                    {healthScore}% {t.healthSuffix}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemovePlant(plant.id)}
                    aria-label={t.removeFromGardenTitle}
                    className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition"
                    title={t.removeFromGardenTitle}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Smart Care Reminders Grid: Watering, Fertilizer, Pruning, Pest Inspection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400 flex items-center space-x-1.5">
                      <Droplets className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      <span>{t.lastWateredLabel}</span>
                    </span>
                    <span className="text-white font-bold">{plant.lastWateredDate || t.notLoggedLabel}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCareClick(plant.id, 'water')}
                    className="w-full py-1.5 px-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 font-bold text-[11px] border border-cyan-500/40 transition flex items-center justify-center space-x-1.5"
                  >
                    <Droplets className="w-3.5 h-3.5" />
                    <span>{t.markWateredToday}</span>
                  </button>
                </div>

                <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400 flex items-center space-x-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{t.lastFertilizedLabel}</span>
                    </span>
                    <span className="text-white font-bold">{plant.lastFertilizedDate || t.notLoggedLabel}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCareClick(plant.id, 'fertilize')}
                    className="w-full py-1.5 px-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-bold text-[11px] border border-emerald-500/40 transition flex items-center justify-center space-x-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{t.markFertilizedToday}</span>
                  </button>
                </div>

                <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400 flex items-center space-x-1.5">
                      <Scissors className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>{t.lastPrunedLabel}</span>
                    </span>
                    <span className="text-white font-bold">{plant.lastPrunedDate || t.notLoggedLabel}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCareClick(plant.id, 'prune')}
                    className="w-full py-1.5 px-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold text-[11px] border border-amber-500/40 transition flex items-center justify-center space-x-1.5"
                  >
                    <Scissors className="w-3.5 h-3.5" />
                    <span>{t.markPrunedToday}</span>
                  </button>
                </div>

                <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400 flex items-center space-x-1.5">
                      <Bug className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                      <span>{t.lastPestCheckLabel}</span>
                    </span>
                    <span className="text-white font-bold">{plant.lastPestCheckDate || t.notLoggedLabel}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCareClick(plant.id, 'pest')}
                    className="w-full py-1.5 px-2.5 rounded-xl bg-teal-500/20 hover:bg-teal-500/30 text-teal-300 font-bold text-[11px] border border-teal-500/40 transition flex items-center justify-center space-x-1.5"
                  >
                    <Bug className="w-3.5 h-3.5" />
                    <span>{t.markPestCheckToday}</span>
                  </button>
                </div>
              </div>

              {/* Weekly Care Checklist */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">{t.careScheduleChecklistLabel}</span>
                <div className="space-y-1.5">
                  {Object.entries(care).slice(0, 4).map(([dayKey, taskText]) => {
                    const isDone = plant.completedTasks?.includes(dayKey);
                    const localizedDay = weekdayLabels[dayKey.toLowerCase()] || dayKey;
                    return (
                      <div
                        key={dayKey}
                        onClick={() => onToggleTask(plant.id, dayKey)}
                        className={`p-2.5 rounded-xl border text-xs flex items-center space-x-3 cursor-pointer transition ${
                          isDone
                            ? 'bg-emerald-950/20 border-emerald-500/30 text-slate-400'
                            : 'bg-slate-950 hover:bg-slate-850 border-slate-800 text-slate-200'
                        }`}
                      >
                        <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                          isDone ? 'bg-emerald-500 border-emerald-400 text-slate-950' : 'border-slate-700 bg-slate-900'
                        }`}>
                          {isDone && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                        <span className="font-bold text-emerald-400 min-w-[4.5rem]">{localizedDay}:</span>
                        <span className={`truncate flex-1 ${isDone ? 'line-through text-slate-500' : ''}`}>{taskText}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Growth Monitoring & Cultivation Notes */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-400 uppercase">{t.cultivationNotesLabel}</span>
                  {editingNotesId !== plant.id && (
                    <button onClick={() => startEditNotes(plant)} className="text-emerald-400 hover:underline">
                      {t.editBtn}
                    </button>
                  )}
                </div>
                {editingNotesId === plant.id ? (
                  <div className="space-y-2">
                    <textarea
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      placeholder={t.notePlaceholder}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                      rows={2}
                    />
                    <div className="flex justify-end space-x-2">
                      <button onClick={() => setEditingNotesId(null)} className="px-3 py-1 rounded-lg text-xs bg-slate-800 text-slate-300">
                        {t.cancelBtn}
                      </button>
                      <button onClick={() => saveNotes(plant.id)} className="px-3 py-1 rounded-lg text-xs bg-emerald-500 text-slate-950 font-bold">
                        {t.saveNoteBtn}
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-300 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800 italic">
                    {plant.userNotes || t.noNotesYet}
                  </p>
                )}
              </div>

              {/* Open Analysis Button */}
              <button
                onClick={() => onOpenAnalysis(a)}
                className="w-full py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-emerald-400 font-bold text-xs border border-slate-700 shadow-md transition flex items-center justify-center space-x-2"
              >
                <FileText className="w-4 h-4" />
                <span>{t.viewFullDoctorReport}</span>
              </button>

            </div>
          );
        })}
      </div>
    </div>
  );
};
