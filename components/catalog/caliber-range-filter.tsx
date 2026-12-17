'use client';

import { useId } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { parseCaliberBound } from '@/lib/caliber-filter';

interface CaliberRangeFilterProps {
    caliberFrom: string;
    caliberTo: string;
    onCaliberChange: (from: string, to: string) => void;
}

export function CaliberRangeFilter({ caliberFrom, caliberTo, onCaliberChange }: CaliberRangeFilterProps) {
    const id = useId();
    const min = parseCaliberBound(caliberFrom);
    const max = parseCaliberBound(caliberTo);
    const invalidRange = min !== undefined && max !== undefined && min > max;

    return (
        <div className="space-y-4">
            <h3 className="text-sm font-semibold">Калибр, дюймы</h3>
            <div className="flex gap-2">
                <div className="flex-1">
                    <Label htmlFor={`${id}-from`} className="text-muted-foreground text-xs">От</Label>
                    <Input
                        id={`${id}-from`}
                        aria-label="Калибр от"
                        type="text"
                        inputMode="decimal"
                        placeholder="0"
                        value={caliberFrom}
                        onChange={event => {
                            const value = event.target.value;
                            if (/^\d*(?:[.,]\d*)?$/.test(value)) onCaliberChange(value, caliberTo);
                        }}
                        className="h-9 text-sm ym-record-keys"
                    />
                </div>
                <div className="flex-1">
                    <Label htmlFor={`${id}-to`} className="text-muted-foreground text-xs">До</Label>
                    <Input
                        id={`${id}-to`}
                        aria-label="Калибр до"
                        type="text"
                        inputMode="decimal"
                        placeholder="∞"
                        value={caliberTo}
                        onChange={event => {
                            const value = event.target.value;
                            if (/^\d*(?:[.,]\d*)?$/.test(value)) onCaliberChange(caliberFrom, value);
                        }}
                        className="h-9 text-sm ym-record-keys"
                    />
                </div>
            </div>
            {invalidRange && (
                <div className="rounded border bg-red-50 p-2 text-xs text-red-500" role="alert">
                    Минимальное значение не может быть больше максимального
                </div>
            )}
        </div>
    );
}
