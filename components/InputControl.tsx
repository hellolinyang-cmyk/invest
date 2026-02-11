import React from 'react';
import { Info } from 'lucide-react';

interface InputControlProps {
  label: string;
  value: number;
  onChange: (val: number) => void;
  unit?: string;
  min?: number;
  max?: number;
  step?: number;
  tooltip?: string;
}

export const InputControl: React.FC<InputControlProps> = ({
  label,
  value,
  onChange,
  unit,
  min = 0,
  max,
  step = 1,
  tooltip
}) => {
  return (
    <div className="mb-4">
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5">
            <label className="text-sm font-medium text-slate-700">{label}</label>
            {tooltip && (
                <div className="group relative">
                    <Info size={14} className="text-slate-400 cursor-help" />
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-48 p-2 bg-slate-800 text-white text-xs rounded shadow-lg z-10">
                        {tooltip}
                    </div>
                </div>
            )}
        </div>
        <span className="text-xs font-semibold text-brand-600 bg-brand-50 px-2 py-0.5 rounded">
          {value.toLocaleString()} {unit}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <input
          type="range"
          min={min}
          max={max || value * 2} // Dynamic max if not provided
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-brand-600"
        />
        <input
            type="number"
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            className="w-20 text-sm p-1 border border-slate-300 rounded text-right focus:ring-2 focus:ring-brand-500 outline-none"
        />
      </div>
    </div>
  );
};