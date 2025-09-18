
"use client";

import { GanttChart, Columns, Calendar } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BreakdownView } from '@/lib/types';
import { getBreakdownDuration, getBreakdownStatus } from '@/lib/utils';
import GridView from '@/components/dashboard/grid-view';
import KanbanView from '@/components/dashboard/kanban-view';
import DateView from '@/components/dashboard/date-view';
import { useData } from '@/components/data-provider';

export default function DashboardPageClient() {
  const { breakdowns, equipments, equipmentTypes, teams, breakdownTypes } = useData();

  const processedBreakdowns: BreakdownView[] = breakdowns.map((bd) => {
    const equipment = equipments.find((eq) => eq.id === bd.equipmentId);
    const eqType = equipmentTypes.find((et) => et.id === equipment?.typeId);
    const bdType = breakdownTypes.find((bt) => bt.id === bd.breakdownTypeId);
    const team = teams.find((t) => t.id === bd.teamId);
    const status = getBreakdownStatus(bd);
    const duration = getBreakdownDuration(bd);

    return {
      id: bd.id,
      unitNo: equipment?.unitNo ?? 'N/A',
      equipmentType: eqType?.name ?? 'N/A',
      breakdownType: bdType?.name ?? 'N/A',
      breakdownDetails: bd.breakdownDetails,
      reportedAt: bd.reportedAt,
      team: team?.name,
      status,
      duration,
      breakdown: bd,
    };
  }).sort((a, b) => b.reportedAt.getTime() - a.reportedAt.getTime());

  return (
    <div className="flex flex-col h-full">
      <Tabs defaultValue="kanban" className="flex flex-col h-full">
        <div className="flex items-center justify-between pb-4">
            <h1 className="text-2xl font-headline font-bold">Equipment Status</h1>
            <TabsList>
                <TabsTrigger value="grid"><GanttChart className="mr-2 h-4 w-4" />Grid</TabsTrigger>
                <TabsTrigger value="kanban"><Columns className="mr-2 h-4 w-4" />Kanban</TabsTrigger>
                <TabsTrigger value="date"><Calendar className="mr-2 h-4 w-4" />Date</TabsTrigger>
            </TabsList>
        </div>
        <div className="flex-grow overflow-y-auto">
            <TabsContent value="grid" className="m-0">
                <GridView data={processedBreakdowns} />
            </TabsContent>
            <TabsContent value="kanban" className="m-0 h-full">
                <KanbanView data={processedBreakdowns} />
            </TabsContent>
            <TabsContent value="date" className="m-0">
                <DateView data={processedBreakdowns} />
            </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
