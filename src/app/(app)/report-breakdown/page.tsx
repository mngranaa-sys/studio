"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { equipments, equipmentTypes, breakdownTypes } from "@/lib/data"
import { useRouter } from "next/navigation"


export default function ReportBreakdownPage() {
  const router = useRouter();
  const handleSubmit = () => {
    // Logic to submit the new breakdown
    console.log("Submitting new breakdown...");
    // In a real app, you would handle form data and API submission here
    // For now, just navigate back to the dashboard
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
        </CardContent>
        <CardFooter>
          <Button type="submit" onClick={handleSubmit} className="w-full">Report Breakdown</Button>
        </CardFooter>
      </Card>
    </div>
  )
}
