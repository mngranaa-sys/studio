
'use client';

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from '@/components/ui/sheet';
import { BreakdownStatus, BreakdownView } from '@/lib/types';
import { useApp } from './app-layout';
import { Badge } from './ui/badge';
import {
  Clock,
  Wrench,
  FileText,
  MessageSquare,
  CheckCircle2,
  Loader,
  CircleOff,
  PauseCircle,
  PlayCircle,
  ChevronsUpDown,
  Check
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { Separator } from './ui/separator';
import { ScrollArea } from './ui/scroll-area';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';
import { Button } from './ui/button';
import { SuggestUpdateButton } from './suggest-update-button';
import { useEffect, useState } from 'react';
import { Popover, PopoverTrigger, PopoverContent } from './ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from './ui/command';
import { cn } from '@/lib/utils';
import { useAuth } from './auth-provider';
import { useData } from './data-provider';
import { useToast } from '@/hooks/use-toast';

interface BreakdownDetailsSheetProps {
  breakdownView: BreakdownView | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

const statusOrder: BreakdownStatus[] = [
  'Maintenance not started yet',
  'Maintenance started',
  'Under Progress',
  'Pending',
  'Ready to operate',
];

const StatusIcon: React.FC<{ status: BreakdownStatus; className?: string }> = ({ status, className }) => {
  const props = { className: `w-4 h-4 ${className}` };
  switch (status) {
    case 'Ready to operate': return <CheckCircle2 {...props} />;
    case 'Under Progress': return <Loader {...props} />;
    case 'Pending': return <PauseCircle {...props} />;
    case 'Maintenance started': return <PlayCircle {...props} />;
    case 'Maintenance not started yet': return <CircleOff {...props} />;
    default: return null;
  }
};

export function BreakdownDetailsSheet({ breakdownView, isOpen, onOpenChange }: BreakdownDetailsSheetProps) {
  const { user } = useAuth();
  const { teams, addTeam, updateBreakdown } = useData();
  const { toast } = useToast();
  
  const userRole = user?.role;
  const [teamPopoverOpen, setTeamPopoverOpen] = useState(false);
  const [teamValue, setTeamValue] = useState("");
  const [statusValue, setStatusValue] = useState<BreakdownStatus>('Maintenance not started yet');
  const [updateDetails, setUpdateDetails] = useState('');
  const [newLogText, setNewLogText] = useState('');
  
  useEffect(() => {
    if (breakdownView) {
      setStatusValue(breakdownView.status);
      setTeamValue(breakdownView.breakdown.teamId || "");
      setUpdateDetails('');
      setNewLogText('');
    }
  }, [breakdownView]);

  if (!breakdownView) return null;

  const { breakdown } = breakdownView;

  const handleUpdate = async () => {
    if (!user) return;
    
    await updateBreakdown(breakdown, statusValue, updateDetails, teamValue, newLogText, user.name);

    toast({
        title: "Breakdown Updated",
        description: `Changes to ${breakdownView.unitNo} have been saved.`,
    });
    onOpenChange(false);
  };
  
  const handleNewLog = async () => {
    if (!user || !newLogText) return;
    
    await updateBreakdown(breakdown, statusValue, '', teamValue, newLogText, user.name);
    
    setNewLogText('');
    
    toast({
        title: "Log Added",
        description: "New activity log has been added.",
    });
    // We could keep the sheet open here if desired, for now we close it.
    // onOpenChange(false);
  };

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-xl w-full flex flex-col">
        <SheetHeader>
          <SheetTitle className="font-headline text-2xl">{breakdownView.unitNo}</SheetTitle>
          <SheetDescription className="flex items-center gap-4 text-sm">
            <span className="flex items-center gap-2">
              <Wrench className="w-4 h-4" /> {breakdownView.equipmentType}
            </span>
            <span className="flex items-center gap-2">
              <Clock className="w-4 h-4" /> Reported {formatDistanceToNow(breakdown.reportedAt, { addSuffix: true })}
            </span>
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className="flex-grow pr-6 -mr-6">
          <div className="space-y-6 mt-4">
            {/* Breakdown Details */}
            <div>
              <h4 className="font-semibold text-md mb-2 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Breakdown Details
              </h4>
              <p className="text-sm text-muted-foreground bg-card p-3 rounded-md border">
                {breakdown.breakdownDetails}
              </p>
            </div>

            {/* Status History */}
            <div>
              <h4 className="font-semibold text-md mb-3 flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Status History
              </h4>
              <div className="space-y-4">
                {[...breakdown.statusHistory].reverse().map((statusUpdate, index) => (
                  <div key={statusUpdate.id} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <StatusIcon status={statusUpdate.status} />
                      {index < breakdown.statusHistory.length - 1 && <div className="w-px h-full bg-border mt-1"></div>}
                    </div>
                    <div>
                      <p className="font-medium text-sm">
                        {statusUpdate.status}
                        <span className="text-xs text-muted-foreground ml-2">
                          ({formatDistanceToNow(statusUpdate.timestamp as Date, { addSuffix: true })})
                        </span>
                      </p>
                      <p className="text-xs text-muted-foreground">by {statusUpdate.updatedBy}</p>
                      {statusUpdate.details && <p className="text-sm mt-1 bg-background p-2 rounded-md">{statusUpdate.details}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <Separator />
            
            {/* Activity Logs */}
            {userRole === 'Admin' && (
              <div>
                <h4 className="font-semibold text-md mb-3">Activity Log</h4>
                <div className="space-y-3 mb-4">
                    {breakdown.activityLogs.length > 0 ? [...breakdown.activityLogs].reverse().map(log => (
                        <div key={log.id}>
                            <p className="text-sm bg-card p-2 rounded-md border">{log.logText}</p>
                            <p className="text-xs text-muted-foreground mt-1 text-right">{log.loggedBy} - {format(log.timestamp as Date, "dd MMM, hh:mm a")}</p>
                        </div>
                    )) : <p className="text-sm text-muted-foreground text-center py-4">No activity logs yet.</p>}
                </div>
                 <div className="space-y-2">
                    <Textarea placeholder="Add a new activity log..." value={newLogText} onChange={e => setNewLogText(e.target.value)} />
                    <Button size="sm" onClick={handleNewLog} className="w-full" disabled={!newLogText}>Add Log</Button>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
        {userRole === 'Admin' && (
          <SheetFooter className="mt-auto pt-4 border-t">
            <div className="w-full space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="status">Update Status</Label>
                        <Select value={statusValue} onValueChange={(v) => setStatusValue(v as BreakdownStatus)}>
                            <SelectTrigger id="status">
                                <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                            <SelectContent>
                                {statusOrder.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="team">Assign Team</Label>
                        <Popover open={teamPopoverOpen} onOpenChange={setTeamPopoverOpen}>
                            <PopoverTrigger asChild>
                                <Button
                                variant="outline"
                                role="combobox"
                                aria-expanded={teamPopoverOpen}
                                className="w-full justify-between"
                                >
                                {teamValue
                                    ? teams.find((team) => team.id === teamValue)?.name
                                    : "Select team..."}
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                                <Command>
                                    <CommandInput placeholder="Search team or create new..." />
                                    <CommandList>
                                        <CommandEmpty>
                                            <Button className="w-full" variant="outline" size="sm" onClick={async () => {
                                                const newTeamName = (document.querySelector(`[cmdk-input]`) as HTMLInputElement).value;
                                                const newTeam = await addTeam({ name: newTeamName });
                                                setTeamValue(newTeam.id);
                                                setTeamPopoverOpen(false);
                                            }}>
                                                Create and select "{ (document.querySelector(`[cmdk-input]`) as HTMLInputElement)?.value }"
                                            </Button>
                                        </CommandEmpty>
                                        <CommandGroup>
                                        {teams.map((team) => (
                                            <CommandItem
                                            key={team.id}
                                            value={team.name}
                                            onSelect={(currentValue) => {
                                                const selectedTeam = teams.find(t => t.name.toLowerCase() === currentValue);
                                                setTeamValue(selectedTeam ? selectedTeam.id : "");
                                                setTeamPopoverOpen(false);
                                            }}
                                            >
                                            <Check
                                                className={cn(
                                                "mr-2 h-4 w-4",
                                                teamValue === team.id ? "opacity-100" : "opacity-0"
                                                )}
                                            />
                                            {team.name}
                                            </CommandItem>
                                        ))}
                                        </CommandGroup>
                                    </CommandList>
                                </Command>
                            </PopoverContent>
                        </Popover>
                    </div>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="update-details">Update Details</Label>
                    <div className="relative">
                        <Textarea id="update-details" placeholder="Provide details about the status update..." className="pr-10" value={updateDetails} onChange={e => setUpdateDetails(e.target.value)} />
                        <SuggestUpdateButton breakdown={breakdown}/>
                    </div>
                </div>
                <Button onClick={handleUpdate} className="w-full">Save Changes</Button>
            </div>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}
