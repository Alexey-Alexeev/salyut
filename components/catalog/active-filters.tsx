'use client';

import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
import { EVENT_TYPE_NAMES, type EventType } from '@/lib/schema-constants';

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface ActiveFiltersProps {
  categories: Category[];
  selectedCategories: string[];
  priceFrom: string;
  priceTo: string;
  shotsFrom: string;
  shotsTo: string;
  caliberFrom: string;
  caliberTo: string;
  durationFrom: string;
  durationTo: string;
  search: string;
  eventType: EventType | null;
  onRemoveCategory: (categorySlug: string) => void;
  onClearPrice: () => void;
  onClearShots: () => void;
  onClearCaliber: () => void;
  onClearDuration: () => void;
  onClearSearch: () => void;
  onClearEventType: () => void;
  onClearAll: () => void;
}

export const ActiveFilters = React.memo<ActiveFiltersProps>(
  ({
    categories,
    selectedCategories,
    priceFrom,
    priceTo,
    shotsFrom,
    shotsTo,
    caliberFrom,
    caliberTo,
    durationFrom,
    durationTo,
    search,
    eventType,
    onRemoveCategory,
    onClearPrice,
    onClearShots,
    onClearCaliber,
    onClearDuration,
    onClearSearch,
    onClearEventType,
    onClearAll,
  }) => {
    const hasActiveFilters =
      selectedCategories.length > 0 || priceFrom || priceTo || shotsFrom || shotsTo || caliberFrom || caliberTo || durationFrom || durationTo || search || eventType;

    if (!hasActiveFilters) return null;

    return (
      <div className="mb-4 flex flex-wrap gap-2">
        {selectedCategories.map(categorySlug => {
          const category = categories.find(c => c.slug === categorySlug);
          if (!category) return null;

          return (
            <Badge key={categorySlug} variant="secondary" className="gap-1">
              {category.name}
              <X
                className="size-3 cursor-pointer"
                onClick={() => onRemoveCategory(categorySlug)}
              />
            </Badge>
          );
        })}

        {search && (
          <Badge variant="secondary" className="gap-1">
            Поиск: "{search}"
            <X className="size-3 cursor-pointer" onClick={onClearSearch} />
          </Badge>
        )}

        {(priceFrom || priceTo) && (
          <Badge variant="secondary" className="gap-1">
            Цена: {priceFrom || '0'} - {priceTo || '∞'} ₽
            <X className="size-3 cursor-pointer" onClick={onClearPrice} />
          </Badge>
        )}

        {(shotsFrom || shotsTo) && (
          <Badge variant="secondary" className="gap-1">
            Залпы: {shotsFrom || '0'} - {shotsTo || '∞'}
            <X className="size-3 cursor-pointer" onClick={onClearShots} />
          </Badge>
        )}

        {(caliberFrom || caliberTo) && (
          <Badge variant="secondary" className="gap-1">
            Калибр: {caliberFrom || '0'} - {caliberTo || '∞'}
            <X className="size-3 cursor-pointer" onClick={onClearCaliber} />
          </Badge>
        )}

        {(durationFrom || durationTo) && (
          <Badge variant="secondary" className="gap-1">
            Время: {durationFrom || '0'} - {durationTo || '∞'} сек.
            <button type="button" aria-label="Сбросить фильтр по времени" onClick={onClearDuration}>
              <X className="size-3" />
            </button>
          </Badge>
        )}

        {eventType && (
          <Badge variant="secondary" className="gap-1">
            {EVENT_TYPE_NAMES[eventType]}
            <X className="size-3 cursor-pointer" onClick={onClearEventType} />
          </Badge>
        )}

        <Button
          variant="ghost"
          size="sm"
          onClick={onClearAll}
          className="h-6 px-2 text-xs"
        >
          Очистить все
        </Button>
      </div>
    );
  }
);

ActiveFilters.displayName = 'ActiveFilters';
