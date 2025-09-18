
"use client";

import React, { useState } from 'react';
import { BreakdownStatus, BreakdownView } from '@/lib/types';
import BreakdownCard from './breakdown-card';
import { BreakdownDetailsSheet } from '../breakdown-details-sheet';
import { ScrollArea, ScrollBar } from '../ui/scroll-area';

const statusOrder: BreakdownStatus[] = [
  'Maintenance not started yet',
  'Maintenance started',
  'Under Progress',
  'Pending',
  'Ready to operate',
];

interface KanbanViewProps {
  data: BreakdownView[];
}

export default function KanbanView({ data }: KanbanViewProps) {
  const [selectedBreakdown, setSelectedBreakdown] = useState<BreakdownView | null>(null);

  const columns = statusOrder.map((status) => ({
    status,
    breakdowns: data.filter((bd) => bd.status === status),
  }));

  const handleCardClick = (breakdown: BreakdownView) => {
    setSelectedBreakdown(breakdown);
  };

  return (
    <>
      <ScrollArea className="h-full">
        <div className="flex gap-4 pb-4 h-full">
          {columns.map(({ status, breakdowns }) => (
            <div key={status} className="w-72 shrink-0 flex flex-col">
              <div className="flex items-center justify-between p-2 mb-2">
                <h3 className="font-semibold text-md">{status}</h3>
                <span className="text-sm font-bold text-muted-foreground bg-card-foreground/5 py-1 px-2 rounded-md">{breakdowns.length}</span>
              </div>
              <ScrollArea className="flex-grow">
                <div className="flex flex-col gap-3 pr-4">
                  {breakdowns.length > 0 ? (
                    breakdowns.map((bd) => (
                      <BreakdownCard key={bd.id} breakdown={bd} onClick={() => handleCardClick(bd)} />
                    ))
                  ) : (
                    <div className="text-center text-sm text-muted-foreground py-10 border-2 border-dashed rounded-lg">
                      No breakdowns
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
      <BreakdownDetailsSheet
        breakdownView={selectedBreakdown}
        isOpen={!!selectedBreakdown}
        onOpenChange={(isOpen) => !isOpen && setSelectedBreakdown(null)}
      />
    </>
  );
}
