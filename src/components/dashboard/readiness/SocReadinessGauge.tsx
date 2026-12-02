import React, { useMemo } from "react";
import { cn } from "@/lib/utils";
import { BatteryCharging, CheckCircle2, AlertCircle } from "lucide-react";

interface SocReadinessGaugeProps {
  currentSoc: number; // e.g. 88
  requiredSoc: number; // e.g. 72 (with 20% reserve)
  className?: string;
}

export function SocReadinessGauge({
  currentSoc,
  requiredSoc,
  className,
}: SocReadinessGaugeProps) {
  // SVG Geometry - dome arc (speedometer style) curving UPWARDS over the top
  const width = 320;
  const height = 195;
  const cx = 160;
  const cy = 135;
  const radius = 92;
  const strokeWidth = 12;

  // Sweep clockwise from 150° (bottom-left) UP through 270° (top) to 390° / 30° (bottom-right)
  const startAngle = 150;
  const totalSweep = 240;

  const { fullArcPath, arcLength, strokeDashoffset, reqMarker, ticks } = useMemo(() => {
    const startRad = (startAngle * Math.PI) / 180;
    const endRad = ((startAngle + totalSweep) * Math.PI) / 180;

    const x1 = cx + radius * Math.cos(startRad);
    const y1 = cy + radius * Math.sin(startRad);
    const x2 = cx + radius * Math.cos(endRad);
    const y2 = cy + radius * Math.sin(endRad);

    // Large-arc=1, sweep=1 means clockwise arc through the top
    const fullArc = `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 1 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;

    const len = 2 * Math.PI * radius * (totalSweep / 360);
    const progressRatio = Math.min(1, Math.max(0, currentSoc / 100));
    const dashOffset = len * (1 - progressRatio);

    // Required SOC (72%) marker line
    const reqRatio = Math.min(1, Math.max(0, requiredSoc / 100));
    const reqAngle = startAngle + reqRatio * totalSweep;
    const reqRad = (reqAngle * Math.PI) / 180;
    const rIn = radius - strokeWidth / 2 - 4;
    const rOut = radius + strokeWidth / 2 + 5;
    const rText = radius + strokeWidth / 2 + 16;

    const marker = {
      x1: cx + rIn * Math.cos(reqRad),
      y1: cy + rIn * Math.sin(reqRad),
      x2: cx + rOut * Math.cos(reqRad),
      y2: cy + rOut * Math.sin(reqRad),
      tx: cx + rText * Math.cos(reqRad),
      ty: cy + rText * Math.sin(reqRad),
    };

    // Scale graduation ticks (0%, 25%, 50%, 75%, 100%)
    const tickSteps = [
      { pct: 0, label: "0%" },
      { pct: 25, label: "25%" },
      { pct: 50, label: "50%" },
      { pct: 75, label: "75%" },
      { pct: 100, label: "100%" },
    ];

    const tickData = tickSteps.map((step) => {
      const angle = startAngle + (step.pct / 100) * totalSweep;
      const rad = (angle * Math.PI) / 180;
      const inR = radius - strokeWidth / 2 - 2;
      const outR = radius + strokeWidth / 2 + 2;
      const lblR = radius - strokeWidth / 2 - 13;

      return {
        x1: cx + inR * Math.cos(rad),
        y1: cy + inR * Math.sin(rad),
        x2: cx + outR * Math.cos(rad),
        y2: cy + outR * Math.sin(rad),
        lx: cx + lblR * Math.cos(rad),
        ly: cy + lblR * Math.sin(rad) + 3.5,
        label: step.label,
      };
    });

    return {
      fullArcPath: fullArc,
      arcLength: len,
      strokeDashoffset: dashOffset,
      reqMarker: marker,
      ticks: tickData,
    };
  }, [cx, cy, radius, strokeWidth, startAngle, totalSweep, currentSoc, requiredSoc]);

  const isSufficient = currentSoc >= requiredSoc;
  const diff = currentSoc - requiredSoc;

  return (
    <div className={cn("flex flex-col items-center select-none w-full", className)}>
      {/* 1. Self-contained Arch SVG */}
      <div className="relative w-full max-w-[340px] flex justify-center">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto max-h-[195px] overflow-visible"
        >
          <defs>
            <linearGradient id="soc-gradient-emerald" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="70%" stopColor="#059669" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>
            <linearGradient id="soc-gradient-blue" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#0089FF" />
            </linearGradient>
          </defs>

          {/* Background Track (Muted Grey Arc) */}
          <path
            d={fullArcPath}
            fill="none"
            className="stroke-slate-200 dark:stroke-slate-800"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />

          {/* Active Fill Track (Clockwise from Bottom-Left, over the top) */}
          <path
            d={fullArcPath}
            fill="none"
            stroke={isSufficient ? "url(#soc-gradient-emerald)" : "url(#soc-gradient-blue)"}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={arcLength}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-700 ease-out"
          />

          {/* Scale Labels Inside the Arch */}
          {ticks.map((t, i) => (
            <text
              key={i}
              x={t.lx}
              y={t.ly}
              textAnchor="middle"
              className="fill-slate-400 dark:fill-slate-500 font-sans text-[10px] font-semibold select-none"
            >
              {t.label}
            </text>
          ))}

          {/* Required SOC Threshold (72%) Marker Line */}
          <g>
            <line
              x1={reqMarker.x1}
              y1={reqMarker.y1}
              x2={reqMarker.x2}
              y2={reqMarker.y2}
              stroke="#F59E0B"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <circle
              cx={reqMarker.x2}
              cy={reqMarker.y2}
              r="2.5"
              fill="#F59E0B"
            />
            <text
              x={reqMarker.tx}
              y={reqMarker.ty}
              textAnchor="start"
              className="fill-amber-600 dark:fill-amber-400 font-sans text-[10px] font-bold select-none"
            >
              {requiredSoc}% Req
            </text>
          </g>
        </svg>

        {/* Center Readout inside the arch */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none"
          style={{ transform: "translateY(18px)" }}
        >
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-xs font-semibold">
            <BatteryCharging
              className={cn("h-4 w-4", isSufficient ? "text-emerald-500" : "text-[#0089FF]")}
            />
            <span>Battery SOC</span>
          </div>

          <div className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-slate-100 font-mono tracking-tight leading-none mt-1">
            {currentSoc}%
          </div>

          <div
            className={cn(
              "text-[11px] font-bold mt-1.5 px-2 py-0.5 rounded-full inline-flex items-center gap-1",
              isSufficient
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                : "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
            )}
          >
            {isSufficient ? (
              <>
                <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                <span>+{diff}% above required</span>
              </>
            ) : (
              <>
                <AlertCircle className="h-3 w-3 text-amber-600" />
                <span>{Math.abs(diff)}% below required</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 2. Target & Reserve Parameters: Safely Positioned BELOW with Zero Overlap */}
      <div className="mt-3 flex items-center justify-between gap-4 w-full max-w-[320px] px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 text-xs shadow-2xs">
        <div className="text-left">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Duty Requirement
          </span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-sm font-extrabold text-slate-900 dark:text-slate-100 font-mono">
              {requiredSoc}%
            </span>
            <span className="text-[10px] text-slate-500">SOC</span>
          </div>
        </div>

        <div className="h-7 w-px bg-slate-200 dark:bg-slate-700" />

        <div className="text-right">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-amber-500">
            Safety Margin
          </span>
          <div className="flex items-baseline justify-end gap-1 mt-0.5">
            <span className="text-sm font-extrabold text-amber-600 dark:text-amber-400 font-mono">
              20%
            </span>
            <span className="text-[10px] text-slate-500">Reserve</span>
          </div>
        </div>
      </div>
    </div>
  );
}
