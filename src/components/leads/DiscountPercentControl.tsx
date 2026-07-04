import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { normalizeDiscountPercent } from '@/lib/leadFinance';

function discountInputValue(value?: number | string) {
  const normalized = normalizeDiscountPercent(value);
  return Number.isInteger(normalized) ? String(normalized) : String(Number(normalized.toFixed(2)));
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
  const parsed = Number(String(draft).replace(',', '.'));
  const valid = Number.isFinite(parsed) && parsed >= 0 && parsed <= 100;

  useEffect(() => {
    setDraft(discountInputValue(value));
  }, [value]);

  function apply() {
    if (disabled || !valid) return;
    onApply(normalizeDiscountPercent(parsed));
  }

  return (
    <div className="flex gap-2">
      <div className="relative min-w-0 flex-1">
        <Input
          type="number"
          min={0}
          max={100}
          step={0.1}
          value={draft}
          disabled={disabled}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              apply();
            }
          }}
          className={`h-9 pr-8 text-xs font-bold ${valid ? '' : 'border-red-300 bg-red-50'}`}
        />
        <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">%</span>
      </div>
      <Button type="button" size="sm" variant="outline" disabled={disabled || !valid} onClick={apply}>
        OK
      </Button>
    </div>
  );
}
