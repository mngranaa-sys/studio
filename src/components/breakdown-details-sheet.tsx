
'use client';

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from '@/components/ui/sheet';
import { BreakdownStatus, BreakdownView, Team } from '@/lib/types';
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
  Check,
  Users,
  Trash2,
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { Separator } from './ui/separator';
import { ScrollArea } from './ui/scroll-area';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';
import { Button } from './ui/button';
import { useEffect, useState } from 'react';
import { Popover, PopoverTrigger, PopoverContent } from './ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from './ui/command';
import { cn } from '@/lib/utils';
import { useAuth } from './auth-provider';
import { useData } from './data-provider';
import { useToast } from '@/hooks/use-toast';
import { Input } from './ui/input';
import { updateTeamMembers } from '@/services/actions';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from './ui/alert-dialog';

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

const CreateTeamForm = ({ onCreate }: { onCreate: (team: Omit<Team, 'id'>) => void }) => {
    const [teamName, setTeamName] = useState('');
    const [teamMembers, setTeamMembers] = useState<number | ''>('');

    const handleCreate = () => {
        if (teamName) {
            onCreate({ name: teamName, members: teamMembers === '' ? undefined : Number(teamMembers) });
        }
    };

    const newTeamName = (document.querySelector(`[cmdk-input]`) as HTMLInputElement)?.value;
    useEffect(() => {
        setTeamName(newTeamName);
    }, [newTeamName])

    return (
        <div className="p-2 space-y-2">
            <Input
                placeholder="New team name..."
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
            />
            <Input
                type="number"
                placeholder="Number of members..."
                value={teamMembers}
                onChange={(e) => setTeamMembers(e.target.value === '' ? '' : Number(e.target.value))}
            />
            <Button className="w-full" variant="outline" size="sm" onClick={handleCreate} disabled={!teamName}>
                Create and select team
            </Button>
        </div>
    );
};


export function BreakdownDetailsSheet({ breakdownView, isOpen, onOpenChange }: BreakdownDetailsSheetProps) {
  const { user } = useAuth();
  const { teams, addTeam, updateBreakdown, deleteBreakdown } = useData();
  const { toast } = useToast();
  
  const userRole = user?.role;
  const [teamPopoverOpen, setTeamPopoverOpen] = useState(false);
  const [teamId, setTeamId] = useState("");
  const [statusValue, setStatusValue] = useState<BreakdownStatus>('Maintenance not started yet');
  const [newLogText, setNewLogText] = useState('');
  const [teamMembers, setTeamMembers] = useState<number | ''>('');
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  
  useEffect(() => {
    if (breakdownView) {
      setStatusValue(breakdownView.status);
      setTeamId(breakdownView.breakdown.teamId || "");
      const selectedTeam = teams.find(t => t.id === breakdownView.breakdown.teamId);
      setTeamMembers(selectedTeam?.members || '');
      setNewLogText('');
    }
  }, [breakdownView, teams]);
  
  useEffect(() => {
      const selectedTeam = teams.find(t => t.id === teamId);
      setTeamMembers(selectedTeam?.members || '');
  }, [teamId, teams]);

  if (!breakdownView) return null;

  const { breakdown } = breakdownView;

  const handleUpdate = async () => {
    if (!user) return;
    
    if (teamId) {
        const selectedTeam = teams.find(t => t.id === teamId);
        const currentMembers = selectedTeam?.members || 0;
        const newMembers = teamMembers === '' ? 0 : Number(teamMembers);
        if (currentMembers !== newMembers) {
            await updateTeamMembers(teamId, newMembers);
        }
    }

    await updateBreakdown(breakdown, statusValue, teamId, newLogText, user.name);

    toast({
        title: "Breakdown Updated",
        description: `Changes to ${breakdownView.unitNo} have been saved.`,
    });
    onOpenChange(false);
  };
  
  const handleNewLog = async () => {
    if (!user || !newLogText) return;
    
    await updateBreakdown(breakdown, statusValue, teamId, newLogText, user.name);
    
    setNewLogText('');
    
    toast({
        title: "Log Added",
        description: "New activity log has been added.",
    });
  };

  const confirmDelete = async () => {
    if (breakdown) {
      await deleteBreakdown(breakdown.id);
      toast({
        title: "Breakdown Deleted",
        description: `The breakdown for ${breakdownView.unitNo} has been removed.`,
      });
    }
    setIsDeleteDialogOpen(false);
    onOpenChange(false);
  };


  return (
    <>
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-xl w-full flex flex-col">
        <SheetHeader>
          <div className="flex justify-between items-start">
            <div>
              <SheetTitle className="font-headline text-2xl">{breakdownView.unitNo}</SheetTitle>
              <SheetDescription className="flex items-center gap-4 text-sm mt-1">
                <span className="flex items-center gap-2">
                  <Wrench className="w-4 h-4" /> {breakdownView.equipmentType}
                </span>
                <span className="flex items-center gap-2">
                  <Clock className="w-4 h-4" /> Reported {formatDistanceToNow(new Date(breakdown.reportedAt as any), { addSuffix: true })}
                </span>
              </SheetDescription>
            </div>
            {userRole === 'Admin' && (
                <Button variant="destructive" size="icon" onClick={() => setIsDeleteDialogOpen(true)}>
                    <Trash2 className="w-4 h-4" />
                </Button>
            )}
          </div>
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
                          ({formatDistanceToNow(new Date(statusUpdate.timestamp as any), { addSuffix: true })})
                        </span>
                      </p>
                      <p className="text-xs text-muted-foreground">by {statusUpdate.updatedBy}</p>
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
                            <p className="text-xs text-muted-foreground mt-1 text-right">{log.loggedBy} - {format(new Date(log.timestamp as any), "dd MMM, hh:mm a")}</p>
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
                                {teamId
                                    ? teams.find((team) => team.id === teamId)?.name
                                    : "Select team..."}
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                                <Command>
                                    <CommandInput placeholder="Search team or create new..." />
                                    <CommandList>
                                        <CommandEmpty>
                                           <CreateTeamForm onCreate={async (teamData) => {
                                                const newTeam = await addTeam(teamData);
                                                setTeamId(newTeam.id);
                                                setTeamPopoverOpen(false);
                                           }} />
                                        </CommandEmpty>
                                        <CommandGroup>
                                        {teams.map((team) => (
                                            <CommandItem
                                            key={team.id}
                                            value={team.id}
                                            onSelect={(currentValue) => {
                                                setTeamId(currentValue === teamId ? "" : currentValue);
                                                setTeamPopoverOpen(false);
                                            }}
                                            >
                                                <Check
                                                    className={cn(
                                                    "mr-2 h-4 w-4",
                                                    teamId === team.id ? "opacity-100" : "opacity-0"
                                                    )}
                                                />
                                                <div className="flex justify-between w-full items-center">
                                                  <span>{team.name}</span>
                                                  {team.members && (
                                                    <div className="flex items-center text-xs text-muted-foreground">
                                                      <Users className="w-3 h-3 mr-1" />
                                                      {team.members}
                                                    </div>
                                                  )}
                                                </div>
                                            </CommandItem>
                                        ))}
                                        </CommandGroup>
                                    </CommandList>
                                </Command>
                            </PopoverContent>
                        </Popover>
                    </div>
                </div>
                 {teamId && (
                    <div className="space-y-2">
                        <Label htmlFor="team-size">Team Size</Label>
                        <Input
                            id="team-size"
                            type="number"
                            placeholder="Number of members..."
                            value={teamMembers}
                            onChange={(e) => setTeamMembers(e.target.value === '' ? '' : Number(e.target.value))}
                        />
                    </div>
                )}
                <Button onClick={handleUpdate} className="w-full">Save Changes</Button>
            </div>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
    <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the breakdown report for <span className="font-bold">{breakdownView?.unitNo}</span>.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
