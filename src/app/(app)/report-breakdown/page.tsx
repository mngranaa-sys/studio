"use client"

import { useState } from "react";
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useRouter } from "next/navigation"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Check, ChevronsUpDown } from "lucide-react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { cn } from "@/lib/utils";
import { useData } from "@/components/data-provider";
import { useApp } from "@/components/app-layout";
import { BreakdownStatus } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";


export default function ReportBreakdownPage() {
  const router = useRouter();
  const { equipments, equipmentTypes, breakdownTypes, addBreakdown, addBreakdownType } = useData();
  const { user } = useApp();
  const { toast } = useToast();

  const [equipmentId, setEquipmentId] = useState("");
  const [details, setDetails] = useState("");
  const [status, setStatus] = useState<BreakdownStatus>("Not started yet");
  const [bdTypeId, setBdTypeId] = useState("");
  
  const [bdTypePopoverOpen, setBdTypePopoverOpen] = useState(false);
  const [bdTypeValue, setBdTypeValue] = useState("");

  const resetForm = () => {
    setEquipmentId('');
    setDetails('');
    setStatus('Not started yet');
    setBdTypeId('');
    setBdTypeValue('');
  }

  const handleSubmit = () => {
    if (!equipmentId || !details || !bdTypeId || !user) {
       toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Please fill in all fields.",
      });
      return;
    }

    addBreakdown({
      equipmentId,
      breakdownDetails: details,
      breakdownTypeId: bdTypeId,
      reportedBy: user.name,
      status: status,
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
                    <Label htmlFor="equipment" className="text-right">
                    Equipment
                    </Label>
                    <Select value={equipmentId} onValueChange={setEquipmentId}>
                        <SelectTrigger className="col-span-3">
                            <SelectValue placeholder="Select equipment" />
                        </SelectTrigger>
                        <SelectContent>
                            {equipments.map(eq => {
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
                            {bdTypeValue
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
                                        <Button className="w-full" variant="outline" size="sm" onClick={() => {
                                            const newTypeName = (document.querySelector(`[cmdk-input]`) as HTMLInputElement).value;
                                            const newType = addBreakdownType({ name: newTypeName });
                                            setBdTypeId(newType.id);
                                            setBdTypeValue(newType.id);
                                            setBdTypePopoverOpen(false);
                                        }}>
                                            Create and select "{ (document.querySelector(`[cmdk-input]`) as HTMLInputElement)?.value }"
                                        </Button>
                                    </CommandEmpty>
                                    <CommandGroup>
                                    {breakdownTypes.map((bt) => (
                                        <CommandItem
                                        key={bt.id}
                                        value={bt.name}
                                        onSelect={(currentValue) => {
                                            const selectedBt = breakdownTypes.find(b => b.name.toLowerCase() === currentValue);
                                            setBdTypeId(selectedBt ? selectedBt.id : "");
                                            setBdTypeValue(selectedBt ? selectedBt.id : "");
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
                            <SelectItem value="Not started yet">Not started yet</SelectItem>
                            <SelectItem value="Started">Maintenance started</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>
        </CardContent>
        <CardFooter>
          <Button type="submit" onClick={handleSubmit} className="w-full">Report Breakdown</Button>
        </CardFooter>
      </Card>
    </div>
  )
}
