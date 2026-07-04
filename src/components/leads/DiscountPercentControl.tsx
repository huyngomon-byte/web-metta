import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { normalizeDiscountPercent } from '@/lib/leadFinance';

function discountInputValue(value?: number | string) {
  const normalized = normalizeDiscountPercent(value);
  return Number.isInteger(normalized) ? String(normalized) : String(Number(normalized.toFixed(2)));
}

function parseDiscountDraft(value: string) {
  const normalized = value.trim().replace(',', '.');
  if (!normalized) return { value: 0, valid: true };
  const parsed = Number(normalized);
  return {
    value: parsed,
    valid: Number.isFinite(parsed) && parsed >= 0 && parsed <= 100,
  };
}

export function DiscountPercentControl({
  value,
  disabled,
  onApply,
}: {
  value?: number | string;
  disabled?: boolean;
  onApply: (discountPercent: number) => void;
}) {
  const [draft, setDraft] = useState(discountInputValue(value));
  const parsedDraft = parseDiscountDraft(draft);
  const valid = parsedDraft.valid;

  useEffect(() => {
    setDraft(discountInputValue(value));
  }, [value]);

  function apply() {
    if (disabled || !valid) return;
    const discountPercent = normalizeDiscountPercent(parsedDraft.value);
    setDraft(discountInputValue(discountPercent));
    onApply(discountPercent);
  }

  return (
    <div className="flex min-w-0 gap-1.5">
      <div className="relative min-w-[64px] flex-1">
        <Input
          type="text"
          inputMode="decimal"
          value={draft}
          disabled={disabled}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={() => {
            if (!draft.trim()) setDraft('0');
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              apply();
            }
          }}
          className={`h-9 pr-7 text-right text-xs font-bold tabular-nums ${valid ? '' : 'border-red-300 bg-red-50'}`}
        />
        <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">%</span>
      </div>
      <Button type="button" size="sm" variant="outline" className="shrink-0 px-2.5" disabled={disabled || !valid} onClick={apply}>
        OK
      </Button>
    </div>
  );
}
