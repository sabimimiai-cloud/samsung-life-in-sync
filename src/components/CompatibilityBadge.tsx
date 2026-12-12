import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Info,
  XCircle,
} from 'lucide-react';
import {
  CompatibilityEvaluation,
  CompatibilityStatus,
  VerificationTier,
} from '../types';

export function CompatibilityStatusLabel({
  status,
  verificationTier,
}: {
  status: CompatibilityStatus;
  verificationTier?: VerificationTier;
}) {
  if (verificationTier === 'VERIFIED') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-emerald-400 whitespace-nowrap shrink-0">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        VERIFIED
      </span>
    );
  }
  if (verificationTier === 'CONDITIONAL') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-sky-400 whitespace-nowrap shrink-0">
        <Info className="w-3.5 h-3.5 shrink-0" />
        CONDITIONAL
      </span>
    );
  }
  if (status === 'SUPPORTED') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-emerald-400 whitespace-nowrap shrink-0">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        SUPPORTED
      </span>
    );
  }
  if (status === 'UNSUPPORTED') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-rose-400 whitespace-nowrap shrink-0">
        <XCircle className="w-3.5 h-3.5 shrink-0" />
        UNSUPPORTED
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-amber-400 whitespace-nowrap shrink-0">
      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
      UNVERIFIED
    </span>
  );
}

export function CompatibilityResultCard({
  evaluation,
  defaultExpanded = false,
}: {
  evaluation: CompatibilityEvaluation;
  defaultExpanded?: boolean;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  const borderTone =
    evaluation.verificationTier === 'VERIFIED'
      ? 'border-emerald-500/25'
      : evaluation.verificationTier === 'CONDITIONAL'
        ? 'border-sky-500/25'
        : evaluation.status === 'UNSUPPORTED'
          ? 'border-rose-500/25'
          : 'border-amber-500/25';

  return (
    <div className={`bg-[#171B22] border ${borderTone} rounded-xl p-5 transition-colors`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h4 className="font-display text-base font-semibold text-white">
              {evaluation.capability.name}
            </h4>
            <CompatibilityStatusLabel
              status={evaluation.status}
              verificationTier={evaluation.verificationTier}
            />
          </div>
          <p className="mt-1.5 text-sm text-[#AEB5C0] leading-relaxed">
            {evaluation.headline} — {evaluation.explanation}
          </p>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-white/8 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#AEB5C0]">
          <span>{evaluation.capability.sourceReference}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular">Reviewed {evaluation.capability.lastReviewed}</span>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3F63E8] hover:text-white transition-colors min-h-[36px] px-2 -mr-2 whitespace-nowrap shrink-0"
        >
          <span>Why am I seeing this result?</span>
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {expanded && (
        <div className="mt-3 pt-3 border-t border-white/8 space-y-2.5 text-xs text-[#AEB5C0]">
          <p className="font-medium text-white">Compatibility conditions evaluated</p>
          <ul className="space-y-1.5">
            {evaluation.conditions.map((cond, i) => (
              <li key={i} className="flex items-start gap-2 leading-relaxed">
                <span className="text-[#3F63E8] mt-0.5" aria-hidden="true">•</span>
                <span>{cond}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-[#AEB5C0]/90 pt-1">
            Regional note: {evaluation.capability.regionalRestrictions}
          </p>
        </div>
      )}
    </div>
  );
}
