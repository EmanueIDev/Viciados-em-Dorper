"use client";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { IconDefinition } from "@fortawesome/free-solid-svg-icons";
import { ChangeEvent } from "react";

type FormFieldProps = {
  id: string;
  label: string;
  icone: IconDefinition;
  value: string | number;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
  type?: "text" | "email" | "password" | "number";
  minLength?: number;
  min?: number | string;
  max?: number | string;
  step?: number | string;
  required?: boolean;
  disabled?: boolean;
  helperText?: string;
  className?: string;
};

export function FormField({
  id,
  label,
  icone,
  value,
  onChange,
  placeholder,
  type = "text",
  minLength,
  min,
  max,
  step,
  required = true,
  disabled = false,
  helperText,
  className = "",
}: FormFieldProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold text-dorper-cream">
        <FontAwesomeIcon icon={icone} className="mr-2 text-dorper-green" />
        {label}
        {required && <span className="ml-1 text-dorper-red">*</span>}
      </label>
      <input
        type={type}
        id={id}
        name={id}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        minLength={minLength}
        min={min}
        max={max}
        step={step}
        required={required}
        disabled={disabled}
        className="w-full rounded-lg border-2 border-dorper-cream/20 bg-dorper-cream px-4 py-3 text-dorper-black placeholder-zinc-500 transition-all focus:border-dorper-green focus:outline-none focus:ring-2 focus:ring-dorper-green/50 disabled:opacity-60"
      />
      {helperText && (
        <span className="mt-1 block text-xs text-dorper-cream/60">{helperText}</span>
      )}
    </div>
  );
}
