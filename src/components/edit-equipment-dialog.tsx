
"use client";

import { useEffect, useState } from 'react';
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
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Textarea } from './ui/textarea';
import { equipmentTypes } from '@/lib/data';
import { Equipment } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Check, ChevronsUpDown } from 'lucide-react';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from './ui/command';

interface EditEquipmentDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  equipment: Equipment | null;
}

export function EditEquipmentDialog({ isOpen, onOpenChange, equipment }: EditEquipmentDialogProps) {
  const [unitNo, setUnitNo] = useState('');
  const [typeId, setTypeId] = useState('');
  const [specifications, setSpecifications] = useState('');
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState("")

  useEffect(() => {
    if (equipment) {
      setUnitNo(equipment.unitNo);
      setTypeId(equipment.typeId);
      const typeName = equipmentTypes.find(t => t.id === equipment.typeId)?.name || ""
      setValue(typeName.toLowerCase())
      setSpecifications(equipment.specifications);
    }
  }, [equipment]);

  const handleSubmit = () => {
    // In a real app, you would handle form submission to an API
    console.log('Updating equipment...', { id: equipment?.id, unitNo, typeId, specifications });
    onOpenChange(false);
  };
  
  if (!equipment) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Equipment</DialogTitle>
          <DialogDescription>
            Update the details for this piece of equipment.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="unitNo" className="text-right">
              Unit No.
            </Label>
            <Input id="unitNo" value={unitNo} onChange={(e) => setUnitNo(e.target.value)} className="col-span-3" />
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
                                    const newTypeName = (document.querySelector(`[cmdk-input]`) as HTMLInputElement).value
                                    const newType = { id: `et-${Date.now()}`, name: newTypeName };
                                    equipmentTypes.push(newType);
                                    setTypeId(newType.id);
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
                                value={type.name.toLowerCase()}
                                onSelect={(currentValue) => {
                                    setValue(currentValue === value ? "" : currentValue)
                                    const selectedType = equipmentTypes.find(t => t.name.toLowerCase() === currentValue);
                                    if(selectedType) setTypeId(selectedType.id);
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
              value={specifications}
              onChange={(e) => setSpecifications(e.target.value)}
              className="col-span-3"
            />
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" onClick={handleSubmit}>
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
