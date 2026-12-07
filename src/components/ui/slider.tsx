import * as React from "react";
import { cn } from "@/lib/utils";
import "./slider.css";

export interface SliderProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "defaultValue"> {
  value: number;
  formatValue?: (value: number) => string;
}

/** Shared range control with native keyboard, touch and form semantics. */
export const Slider = React.forwardRef<HTMLInputElement, SliderProps>(
  ({ value, min = 0, max = 100, step = 1, className, style, disabled, formatValue = String, ...props }, ref) => {
    const progress = Number(max) > Number(min)
      ? Math.min(100, Math.max(0, ((value - Number(min)) / (Number(max) - Number(min))) * 100))
      : 0;
    const text = formatValue(value);

    return (
      <span className={cn("range-slider", className)} data-disabled={disabled || undefined}
        data-at-min={progress === 0 || undefined} data-at-max={progress === 100 || undefined}
        style={{ ...style, "--slider-progress": `${progress}%` } as React.CSSProperties}>
        <span className="range-slider__visual" aria-hidden="true">
          <span className="range-slider__track" />
          <span className="range-slider__fill" />
          <span className="range-slider__thumb" />
          <span className="range-slider__value">{text}</span>
        </span>
        <input {...props} ref={ref} type="range" min={min} max={max} step={step} value={value}
          disabled={disabled} aria-valuetext={props["aria-valuetext"] ?? text}
          className="range-slider__input" />
      </span>
    );
  },
);
Slider.displayName = "Slider";
