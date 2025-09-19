
"use client"

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useRouter } from "next/navigation"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Check, ChevronsUpDown, Users } from "lucide-react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { cn } from "@/lib/utils";
import { useData } from "@/components/data-provider";
import { useApp } from "@/components/app-layout";
import { BreakdownStatus, Team } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { updateTeamMembers } from "@/services/actions";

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


export default function ReportBreakdownPage() {
  const router = useRouter();
  const { equipments, equipmentTypes, breakdownTypes, addBreakdown, addBreakdownType, teams, addTeam, sections } = useData();
  const { user } = useApp();
  const { toast } = useToast();

  const [sectionId, setSectionId] = useState("");
  const [equipmentId, setEquipmentId] = useState("");
  const [details, setDetails] = useState("");
  const [status, setStatus] = useState<BreakdownStatus>("Maintenance not started yet");
  const [bdTypeId, setBdTypeId] = useState("");
  const [activityLog, setActivityLog] = useState("");
  const [teamId, setTeamId] = useState("");
  const [teamMembers, setTeamMembers] = useState<number | ''>('');
  
  const [bdTypePopoverOpen, setBdTypePopoverOpen] = useState(false);
  const [teamPopoverOpen, setTeamPopoverOpen] = useState(false);

  const filteredEquipments = equipments.filter(eq => eq.sectionId === sectionId);

  useEffect(() => {
    if (teamId) {
      const selectedTeam = teams.find(t => t.id === teamId);
      setTeamMembers(selectedTeam?.members || '');
    } else {
      setTeamMembers('');
    }
  }, [teamId, teams]);
  
  useEffect(() => {
    setEquipmentId('');
  }, [sectionId]);

  const resetForm = () => {
    setSectionId('');
    setEquipmentId('');
    setDetails('');
    setStatus('Maintenance not started yet');
    setBdTypeId('');
    setActivityLog('');
    setTeamId('');
    setTeamMembers('');
  }

  const handleSubmit = async () => {
    if (!equipmentId || !details || !bdTypeId || !user) {
       toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Please fill in all fields.",
      });
      return;
    }
    
    if (teamId) {
        const selectedTeam = teams.find(t => t.id === teamId);
        const currentMembers = selectedTeam?.members || 0;
        const newMembers = teamMembers === '' ? 0 : Number(teamMembers);
        if (currentMembers !== newMembers) {
            await updateTeamMembers(teamId, newMembers);
        }
    }

    await addBreakdown({
      equipmentId,
      breakdownDetails: details,
      breakdownTypeId: bdTypeId,
      reportedBy: user.name,
      status: status,
      initialLog: status === 'Maintenance not started yet' ? activityLog : undefined,
      teamId: teamId || undefined,
    });
    
    toast({
      title: "Breakdown Reported",
      description: "The maintenance team has been notified.",
    });

    resetForm();
    router.push('/dashboard');
  }

  return (
    <div className="flex justify-center items-start pt-8">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle className="font-headline">Report Equipment Breakdown</CardTitle>
          <CardDescription>
            Fill in the details below to report a new breakdown. The maintenance team will be notified.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <div className="grid gap-6">
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="section" className="text-right">
                    Section
                    </Label>
                    <Select value={sectionId} onValueChange={setSectionId}>
                        <SelectTrigger className="col-span-3">
                            <SelectValue placeholder="Select section" />
                        </SelectTrigger>
                        <SelectContent>
                            {sections.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="equipment" className="text-right">
                    Equipment
                    </Label>
                    <Select value={equipmentId} onValueChange={setEquipmentId} disabled={!sectionId}>
                        <SelectTrigger className="col-span-3">
                            <SelectValue placeholder="Select equipment" />
                        </SelectTrigger>
                        <SelectContent>
                            {filteredEquipments.map(eq => {
                                const type = equipmentTypes.find(t => t.id === eq.typeId);
                                return <SelectItem key={eq.id} value={eq.id}>{eq.unitNo} ({type?.name})</SelectItem>
                            })}
                        </SelectContent>
                    </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="breakdown-type" className="text-right">
                    BD Type
                    </Label>
                    <Popover open={bdTypePopoverOpen} onOpenChange={setBdTypePopoverOpen}>
                        <PopoverTrigger asChild>
                            <Button
                            variant="outline"
                            role="combobox"
                            aria-expanded={bdTypePopoverOpen}
                            className="col-span-3 justify-between"
                            >
                            {bdTypeId
                                ? breakdownTypes.find((bt) => bt.id === bdTypeId)?.name
                                : "Select breakdown type..."}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                            <Command>
                                <CommandInput placeholder="Search type or create new..." />
                                <CommandList>
                                    <CommandEmpty>
                                        <Button className="w-full" variant="outline" size="sm" onClick={async () => {
                                            const newTypeName = (document.querySelector(`[cmdk-input]`) as HTMLInputElement).value;
                                            if (!newTypeName) return;
                                            const newType = await addBreakdownType({ name: newTypeName });
                                            setBdTypeId(newType.id);
                                            setBdTypePopoverOpen(false);
                                        }}>
                                            Create and select "{ (document.querySelector(`[cmdk-input]`) as HTMLInputElement)?.value }"
                                        </Button>
                                    </CommandEmpty>
                                    <CommandGroup>
                                    {breakdownTypes.map((bt) => (
                                        <CommandItem
                                        key={bt.id}
                                        value={bt.id}
                                        onSelect={(currentValue) => {
                                            setBdTypeId(currentValue === bdTypeId ? "" : currentValue);
                                            setBdTypePopoverOpen(false);
                                        }}
                                        >
                                        <Check
                                            className={cn(
                                            "mr-2 h-4 w-4",
                                            bdTypeId === bt.id ? "opacity-100" : "opacity-0"
                                            )}
                                        />
                                        {bt.name}
                                        </CommandItem>
                                    ))}
                                    </CommandGroup>
                                </CommandList>
                            </Command>
                        </PopoverContent>
                    </Popover>
                </div>
                {user?.role === 'Admin' && (
                    <>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="team" className="text-right">
                            Assign Team
                            </Label>
                            <Popover open={teamPopoverOpen} onOpenChange={setTeamPopoverOpen}>
                                <PopoverTrigger asChild>
                                    <Button
                                    variant="outline"
                                    role="combobox"
                                    aria-expanded={teamPopoverOpen}
                                    className="col-span-3 justify-between"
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
                        {teamId && (
                           <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="team-size" className="text-right">
                                Team Size
                                </Label>
                                <Input
                                    id="team-size"
                                    type="number"
                                    placeholder="Number of members..."
                                    value={teamMembers}
                                    onChange={(e) => setTeamMembers(e.target.value === '' ? '' : Number(e.target.value))}
                                    className="col-span-3"
                                />
                            </div>
                        )}
                    </>
                )}
                <div className="grid grid-cols-4 items-start gap-4">
                    <Label htmlFor="details" className="text-right pt-2">
                    Details
                    </Label>
                    <Textarea id="details" placeholder="Describe the issue..." className="col-span-3" value={details} onChange={e => setDetails(e.target.value)} />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="initial-status" className="text-right">
                    Status
                    </Label>
                    <Select value={status} onValueChange={(v) => setStatus(v as BreakdownStatus)}>
                        <SelectTrigger className="col-span-3">
                            <SelectValue placeholder="Set initial status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Maintenance not started yet">Maintenance not started yet</SelectItem>
                            <SelectItem value="Maintenance started">Maintenance started</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                {status === 'Maintenance not started yet' && (
                    <div className="grid grid-cols-4 items-start gap-4">
                        <Label htmlFor="activity-log" className="text-right pt-2">
                        Reason
                        </Label>
                        <Textarea id="activity-log" placeholder="Reason for not starting..." className="col-span-3" value={activityLog} onChange={e => setActivityLog(e.target.value)} />
                    </div>
                )}
                {status === 'Maintenance started' && (
                    <div className="grid grid-cols-4 items-start gap-4">
                        <Label htmlFor="activity-log" className="text-right pt-2">
                        Activity Log
                        </Label>
                        <Textarea id="activity-log" placeholder="Initial activity log..." className="col-span-3" value={activityLog} onChange={e => setActivityLog(e.target.value)} />
                    </div>
                )}
            </div>
        </CardContent>
        <CardFooter>
          <Button type="submit" onClick={handleSubmit} className="w-full">Report Breakdown</Button>
        </CardFooter>
      </Card>
    </div>
  )
}
