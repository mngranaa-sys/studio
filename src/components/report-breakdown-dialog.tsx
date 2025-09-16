"use client"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "./ui/button"
import { Label } from "./ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select"
import { Textarea } from "./ui/textarea"
import { equipments, equipmentTypes, breakdownTypes } from "@/lib/data"
import { BreakdownStatus } from "@/lib/types"

interface ReportBreakdownDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function ReportBreakdownDialog({ open, onOpenChange }: ReportBreakdownDialogProps) {
  const handleSubmit = () => {
    // Logic to submit the new breakdown
    console.log("Submitting new breakdown...");
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-headline">Report Equipment Breakdown</DialogTitle>
          <DialogDescription>
            Fill in the details below to report a new breakdown. The maintenance team will be notified.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="equipment" className="text-right">
              Equipment
            </Label>
            <Select>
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
            <Select>
                <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select breakdown type" />
                </SelectTrigger>
                <SelectContent>
                    {breakdownTypes.map(bt => <SelectItem key={bt.id} value={bt.id}>{bt.name}</SelectItem>)}
                </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-4 items-start gap-4">
            <Label htmlFor="details" className="text-right pt-2">
              Details
            </Label>
            <Textarea id="details" placeholder="Describe the issue..." className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="initial-status" className="text-right">
              Status
            </Label>
            <Select defaultValue="Not started yet">
                <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Set initial status" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="Not started yet">Not started yet</SelectItem>
                    <SelectItem value="Started">Started</SelectItem>
                </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button type="submit" onClick={handleSubmit}>Report Breakdown</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
