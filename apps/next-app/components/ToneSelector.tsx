import React from 'react';
import { TONE_OPTIONS } from '@/lib/constants';
import { ToneType } from '@/types/instagen';

interface ToneSelectorProps {
  selectedTone: ToneType;
  onSelectTone: (tone: ToneType) => void;
  isLoading: boolean;
}

export const ToneSelector: React.FC<ToneSelectorProps> = ({ selectedTone, onSelectTone, isLoading }) => {
  return (
    <div className="space-y-3">
      <label className="block text-sm font-semibold text-gray-700">
        Choose a Vibe
      </label>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {TONE_OPTIONS.map((tone) => (
          <button
            key={tone.id}
            onClick={() => onSelectTone(tone.id)}
            disabled={isLoading}
            className={`
              relative p-3 rounded-xl border text-left transition-all duration-200
              ${selectedTone === tone.id 
                ? 'border-pink-500 bg-pink-50 shadow-sm ring-1 ring-pink-500' 
                : 'border-gray-200 hover:border-gray-300 bg-white hover:bg-gray-50'
              }
            `}
          >
            <div className="flex items-center space-x-2 mb-1">
              <span className="text-xl">{tone.emoji}</span>
              <span className={`text-sm font-medium ${selectedTone === tone.id ? 'text-pink-700' : 'text-gray-900'}`}>
                {tone.label}
              </span>
            </div>
            <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
              {tone.description}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
};
