'use client';

import { useId } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { parseDurationBound } from '@/lib/duration-filter';

interface DurationRangeFilterProps {
    durationFrom: string;
    durationTo: string;
    onDurationChange: (from: string, to: string) => void;
}

export function DurationRangeFilter({ durationFrom, durationTo, onDurationChange }: DurationRangeFilterProps) {
    const id = useId();
    const min = parseDurationBound(durationFrom);
    const max = parseDurationBound(durationTo);
    const invalidRange = min !== undefined && max !== undefined && min > max;

    return (
        <div className="space-y-4">
            <h3 className="text-sm font-semibold">Время салюта, сек.</h3>
            <div className="flex gap-2">
                <div className="flex-1">
                    <Label htmlFor={`${id}-from`} className="text-muted-foreground text-xs">От</Label>
                    <Input
                        id={`${id}-from`}
                        aria-label="Время салюта от"
                        type="text"
                        inputMode="decimal"
                        placeholder="0"
                        value={durationFrom}
                        onChange={event => {
                            const value = event.target.value;
                            if (/^\d*(?:[.,]\d*)?$/.test(value)) onDurationChange(value, durationTo);
                        }}
                        className="h-9 text-sm ym-record-keys"
                    />
                </div>
                <div className="flex-1">
                    <Label htmlFor={`${id}-to`} className="text-muted-foreground text-xs">До</Label>
                    <Input
                        id={`${id}-to`}
                        aria-label="Время салюта до"
                        type="text"
                        inputMode="decimal"
                        placeholder="∞"
                        value={durationTo}
                        onChange={event => {
                            const value = event.target.value;
                            if (/^\d*(?:[.,]\d*)?$/.test(value)) onDurationChange(durationFrom, value);
                        }}
                        className="h-9 text-sm ym-record-keys"
                    />
                </div>
            </div>
            {invalidRange && (
                <div className="rounded border bg-red-50 p-2 text-xs text-red-500" role="alert">
                    Минимальное время не может быть больше максимального
                </div>
            )}
        </div>
    );
}
