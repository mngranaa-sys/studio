
"use client";

import { useData } from "@/components/data-provider";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Team, Breakdown } from "@/lib/types";
import { eachDayOfInterval, format, startOfDay, isWithinInterval, max, min, parseISO } from "date-fns";

type DailyManpower = {
  [date: string]: {
    teams: {
      [teamId: string]: {
        name: string;
        members: number;
      };
    };
    totalMembers: number;
  };
};

export default function ManpowerReportPage() {
  const { breakdowns, teams } = useData();

  const getBreakdownIntervals = (breakdowns: Breakdown[]) => {
    return breakdowns.map(bd => {
      const start = startOfDay(new Date(bd.reportedAt as any));
      const readyUpdate = bd.statusHistory.find(sh => sh.status === 'Ready to operate');
      const end = readyUpdate ? startOfDay(new Date(readyUpdate.timestamp as any)) : startOfDay(new Date());
      return {
        ...bd,
        interval: { start, end },
      };
    });
  }

  const calculateManpower = (): DailyManpower => {
    if (breakdowns.length === 0) return {};
    
    const breakdownIntervals = getBreakdownIntervals(breakdowns);

    const allDates = breakdownIntervals.flatMap(bd => [bd.interval.start, bd.interval.end]);
    const minDate = min(allDates);
    const maxDate = max(allDates);

    const dateRange = eachDayOfInterval({ start: minDate, end: maxDate });

    const dailyManpower: DailyManpower = {};

    dateRange.forEach(day => {
      const dayStr = format(day, 'yyyy-MM-dd');
      dailyManpower[dayStr] = { teams: {}, totalMembers: 0 };

      const activeBreakdowns = breakdownIntervals.filter(bd => 
        isWithinInterval(day, bd.interval)
      );

      const activeTeamsToday = new Map<string, Team>();

      activeBreakdowns.forEach(bd => {
        if (bd.teamId && !activeTeamsToday.has(bd.teamId)) {
          const team = teams.find(t => t.id === bd.teamId);
          if (team) {
            activeTeamsToday.set(team.id, team);
          }
        }
      });
      
      activeTeamsToday.forEach(team => {
        const members = team.members || 0;
        dailyManpower[dayStr].teams[team.id] = { name: team.name, members };
        dailyManpower[dayStr].totalMembers += members;
      });
    });

    return dailyManpower;
  };

  const manpowerData = calculateManpower();
  const sortedDates = Object.keys(manpowerData).sort((a, b) => b.localeCompare(a));

  return (
    <div>
      <h1 className="text-2xl font-headline font-bold mb-4">Manpower Report</h1>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Teams Involved</TableHead>
              <TableHead className="text-right">Total Members</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedDates.length > 0 ? (
              sortedDates.map((dateStr) => {
                const dayData = manpowerData[dateStr];
                const teamEntries = Object.values(dayData.teams);
                if (teamEntries.length === 0) return null;

                return (
                  <TableRow key={dateStr}>
                    <TableCell className="font-medium">
                      {format(parseISO(dateStr), "do MMMM yyyy")}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-2">
                        {teamEntries.map((team) => (
                          <Badge key={team.name} variant="secondary">
                            {team.name} ({team.members})
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-bold">
                      {dayData.totalMembers}
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={3} className="h-24 text-center">
                  No manpower data available.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
