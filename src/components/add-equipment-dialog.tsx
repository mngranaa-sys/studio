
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
import { equipmentTypes } from '@/lib/data';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { cn } from '@/lib/utils';
import { Check, ChevronsUpDown } from 'lucide-react';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from './ui/command';

interface AddEquipmentDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function AddEquipmentDialog({ isOpen, onOpenChange }: AddEquipmentDialogProps) {
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState("")

  const handleSubmit = () => {
    // In a real app, you would handle form submission to an API
    console.log('Adding new equipment...');
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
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
            <Input id="unitNo" placeholder="e.g., VS-03" className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="type" className="text-right">
              Type
            </Label>
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="col-span-3 justify-between"
                    >
                    {value
                        ? equipmentTypes.find((type) => type.name.toLowerCase() === value)?.name
                        : "Select equipment type..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                    <Command>
                        <CommandInput placeholder="Search type or create new..." />
                        <CommandList>
                            <CommandEmpty>
                                <Button className="w-full" variant="outline" size="sm" onClick={() => {
                                    // In a real app, you'd also save this to your backend
                                    const newType = { id: `et-${Date.now()}`, name: (document.querySelector(`[cmdk-input]`) as HTMLInputElement).value };
                                    equipmentTypes.push(newType);
                                    setValue(newType.name.toLowerCase())
                                    setOpen(false)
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
                                    setValue(currentValue === value ? "" : currentValue)
                                    setOpen(false)
                                }}
                                >
                                <Check
                                    className={cn(
                                    "mr-2 h-4 w-4",
                                    value === type.name.toLowerCase() ? "opacity-100" : "opacity-0"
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
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="specifications" className="text-right">
              Specs
            </Label>
            <Textarea
              id="specifications"
              placeholder="Enter specifications..."
              className="col-span-3"
            />
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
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
