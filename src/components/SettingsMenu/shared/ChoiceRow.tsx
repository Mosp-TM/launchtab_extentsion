"use client";

import { cn } from "@/lib/utils";
import { SettingRow } from "./SettingRow";

interface ChoiceRowProps<Value extends string> {
  label: string;
  value: Value;
  options: { value: Value; label: string }[];
  onChange: (value: Value) => void;
}

export function ChoiceRow<Value extends string>({
  label,
  value,
  options,
  onChange,
}: ChoiceRowProps<Value>) {
  return (
    <SettingRow label={label}>
      <div
        role="group"
        aria-label={label}
        className="flex shrink-0 rounded-lg bg-foreground/5 p-0.5"
      >
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={value === option.value}
            onClick={() => onChange(option.value)}
            className={cn(
              "rounded-md px-3 py-1 text-xs transition-colors",
              value === option.value
                ? "bg-foreground/15 font-medium text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </SettingRow>
  );
}
