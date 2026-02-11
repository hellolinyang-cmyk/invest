import React from 'react';
import { LucideIcon } from 'lucide-react';

interface SummaryCardProps {
  title: string;
  value: string;
  subValue?: string;
  icon: LucideIcon;
  trend?: 'positive' | 'negative' | 'neutral';
  color?: string;
}

export const SummaryCard: React.FC<SummaryCardProps> = ({ title, value, subValue, icon: Icon, color = "text-brand-600" }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 flex items-start justify-between hover:shadow-md transition-shadow">
      <div>
        <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
        {subValue && <p className="text-xs text-slate-400 mt-1">{subValue}</p>}
      </div>
      <div className={`p-3 rounded-lg bg-slate-50 ${color}`}>
        <Icon size={24} />
      </div>
    </div>
  );
};