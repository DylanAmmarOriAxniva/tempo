'use client';

import { cn } from '@/lib/utils';

interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  className?: string;
}

export function Switch({ checked, onCheckedChange, label, description, className }: SwitchProps) {
  return (
    <label className={cn('flex items-center justify-between gap-4 cursor-pointer', className)}>
      <div>
        {label && <p className="text-sm font-medium text-tempo-night">{label}</p>}
        {description && <p className="text-xs text-tempo-dusk/60 mt-0.5">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onCheckedChange(!checked)}
        className={cn(
          'relative inline-flex h-7 w-12 shrink-0 rounded-full transition-colors',
          checked ? 'bg-tempo-lavender' : 'bg-tempo-sand',
        )}
      >
        <span
          className={cn(
            'pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm transform transition-transform mt-1',
            checked ? 'translate-x-6 ml-0' : 'translate-x-1',
          )}
        />
      </button>
    </label>
  );
}

interface SliderProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  label?: string;
}

export function Slider({ value, onChange, min = 1, max = 5, label }: SliderProps) {
  return (
    <div className="space-y-2">
      {label && (
        <div className="flex justify-between">
          <span className="text-sm font-medium text-tempo-dusk">{label}</span>
          <span className="text-sm font-bold text-tempo-lavender">{value}/{max}</span>
        </div>
      )}
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 rounded-full appearance-none bg-tempo-sand accent-tempo-lavender cursor-pointer"
      />
    </div>
  );
}
