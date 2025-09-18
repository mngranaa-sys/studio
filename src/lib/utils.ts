
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { Breakdown, BreakdownStatus, StatusUpdate } from "./types";
import { formatDistance, formatDistanceToNow } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getBreakdownStatus(breakdown: Breakdown): BreakdownStatus {
  if (breakdown.statusHistory.length === 0) {
    return 'Maintenance not started yet';
  }
  const latestStatus = breakdown.statusHistory.reduce((latest, current) => {
    return new Date(current.timestamp as any) > new Date(latest.timestamp as any) ? current : latest;
  });
  return latestStatus.status;
}

export function getBreakdownDuration(breakdown: Breakdown): string {
    const status = getBreakdownStatus(breakdown);
    const reportedAtDate = new Date(breakdown.reportedAt as any);

    if (status === 'Ready to operate') {
        const readyUpdate = breakdown.statusHistory.find(s => s.status === 'Ready to operate');
        if (readyUpdate) {
            const readyDate = new Date(readyUpdate.timestamp as any);
            return formatDistance(readyDate, reportedAtDate);
        }
    }
    // For all active breakdowns, show the time elapsed since it was reported.
    return formatDistanceToNow(reportedAtDate, { addSuffix: true });
}

