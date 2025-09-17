
"use client";

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { cn } from '@/lib/utils';
import { Check, ChevronsUpDown } from 'lucide-react';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from './ui/command';
import { useData } from './data-provider';
import { useToast } from '@/hooks/use-toast';

interface AddEquipmentDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function AddEquipmentDialog({ isOpen, onOpenChange }: AddEquipmentDialogProps) {
  const { equipmentTypes, addEquipmentType, addEquipment } = useData();
  const { toast } = useToast();
  
  const [unitNo, setUnitNo] = useState('');
  const [specifications, setSpecifications] = useState('');
  const [typeId, setTypeId] = useState('');

  const [typePopoverOpen, setTypePopoverOpen] = useState(false)
  const [typeValue, setTypeValue] = useState("")

  const resetForm = () => {
    setUnitNo('');
    setSpecifications('');
    setTypeId('');
    setTypeValue('');
  }

  const handleSubmit = () => {
    if (!unitNo || !typeId || !specifications) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Please fill in all fields.",
      });
      return;
    }
    
    addEquipment({ unitNo, typeId, specifications });

    toast({
      title: "Success",
      description: `Equipment "${unitNo}" has been added.`,
    });
    
    resetForm();
    onOpenChange(false);
  };
  
  const handleOpenChange = (open: boolean) => {
    if(!open) {
      resetForm();
    }
    onOpenChange(open);
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add New Equipment</DialogTitle>
          <DialogDescription>
            Fill in the details below to add a new piece of equipment.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="unitNo" className="text-right">
              Unit No.
            </Label>
            <Input id="unitNo" placeholder="e.g., VS-03" className="col-span-3" value={unitNo} onChange={e => setUnitNo(e.target.value)} />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="type" className="text-right">
              Type
            </Label>
            <Popover open={typePopoverOpen} onOpenChange={setTypePopoverOpen}>
                <PopoverTrigger asChild>
                    <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={typePopoverOpen}
                    className="col-span-3 justify-between"
                    >
                    {typeValue
                        ? equipmentTypes.find((type) => type.name.toLowerCase() === typeValue)?.name
                        : "Select equipment type..."}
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
                                    const newType = await addEquipmentType({ name: newTypeName });
                                    setTypeId(newType.id);
                                    setTypeValue(newType.name.toLowerCase())
                                    setTypePopoverOpen(false)
                                }}>
                                    Create and select "{ (document.querySelector(`[cmdk-input]`) as HTMLInputElement)?.value }"
                                </Button>
                            </CommandEmpty>
                            <CommandGroup>
                            {equipmentTypes.map((type) => (
                                <CommandItem
                                key={type.id}
                                value={type.name}
                                onSelect={(currentValue) => {
                                    const selectedType = equipmentTypes.find(t => t.name.toLowerCase() === currentValue);
                                    if(selectedType) {
                                      setTypeId(selectedType.id);
                                      setTypeValue(selectedType.name.toLowerCase());
                                    } else {
                                      setTypeId('');
                                      setTypeValue('');
                                    }
                                    setTypePopoverOpen(false)
                                }}
                                >
                                <Check
                                    className={cn(
                                    "mr-2 h-4 w-4",
                                    typeId === type.id ? "opacity-100" : "opacity-0"
                                    )}
                                />
                                {type.name}
                                </CommandItem>
                            ))}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>
          </div>
          <div className="grid grid-cols-4 items-start gap-4">
            <Label htmlFor="specifications" className="text-right pt-2">
              Specs
            </Label>
            <Textarea
              id="specifications"
              placeholder="Enter specifications..."
              className="col-span-3"
              value={specifications}
              onChange={e => setSpecifications(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" onClick={handleSubmit}>
            Add Equipment
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
