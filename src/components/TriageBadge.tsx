import React from 'react';
import { TriageLevel } from '../types';

interface TriageBadgeProps {
  level: TriageLevel;
}

export default function TriageBadge({ level }: TriageBadgeProps) {
  const styles = {
    Critical: 'bg-red-500/20 text-red-400 border-red-500/30',
    Medium: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    Low: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
  };

  return (
    <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-bold border ${styles[level]}`}>
      {level === 'Critical' ? '!!! Critical' : level}
    </span>
  );
}
