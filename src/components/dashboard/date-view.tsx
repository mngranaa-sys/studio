"use client";

import React, { useState } from 'react';
import { BreakdownView } from '@/lib/types';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import BreakdownCard from './breakdown-card';
import { BreakdownDetailsSheet } from '../breakdown-details-sheet';
import { format, isToday, isYesterday } from 'date-fns';

interface DateViewProps {
  data: BreakdownView[];
}

const formatDateGroup = (dateStr: string) => {
    const date = new Date(dateStr);
    if (isToday(date)) return 'Today';
    if (isYesterday(date)) return 'Yesterday';
    return format(date, 'EEEE, dd MMMM yyyy');
}

export default function DateView({ data }: DateViewProps) {
  const [selectedBreakdown, setSelectedBreakdown] = useState<BreakdownView | null>(null);

  const groupedByDate = data.reduce((acc, breakdown) => {
    const date = breakdown.reportedAt.toISOString().split('T')[0];
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(breakdown);
    return acc;
  }, {} as Record<string, BreakdownView[]>);

  const handleCardClick = (breakdown: BreakdownView) => {
    setSelectedBreakdown(breakdown);
  };

  const sortedDates = Object.keys(groupedByDate).sort((a,b) => new Date(b).getTime() - new Date(a).getTime());
  
  if (sortedDates.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">No active breakdowns to display.</p>
      </div>
    );
  }

  return (
    <>
      <Accordion type="single" collapsible defaultValue={sortedDates[0]} className="w-full space-y-2">
        {sortedDates.map((date) => (
          <AccordionItem value={date} key={date} className="border-b-0">
            <AccordionTrigger className="px-4 py-2 rounded-md bg-card border hover:no-underline">
                <div className='flex items-center gap-4'>
                    <span className="font-semibold">{formatDateGroup(date)}</span>
                    <span className="text-sm font-bold text-muted-foreground bg-card-foreground/5 py-1 px-2 rounded-md">{groupedByDate[date].length} issues</span>
                </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pt-4">
                {groupedByDate[date].map((bd) => (
                  <BreakdownCard key={bd.id} breakdown={bd} onClick={() => handleCardClick(bd)} />
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <BreakdownDetailsSheet
        breakdownView={selectedBreakdown}
        isOpen={!!selectedBreakdown}
        onOpenChange={(isOpen) => !isOpen && setSelectedBreakdown(null)}
      />
    </>
  );
}
