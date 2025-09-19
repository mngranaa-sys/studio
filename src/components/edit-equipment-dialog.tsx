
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
import { Equipment } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Check, ChevronsUpDown } from 'lucide-react';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from './ui/command';
import { useData } from './data-provider';
import { useToast } from '@/hooks/use-toast';

interface EditEquipmentDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  equipment: Equipment | null;
}

export function EditEquipmentDialog({ isOpen, onOpenChange, equipment }: EditEquipmentDialogProps) {
  const { equipmentTypes, sections, addEquipmentType, addSection, updateEquipment } = useData();
  const { toast } = useToast();

  const [unitNo, setUnitNo] = useState('');
  const [typeId, setTypeId] = useState('');
  const [sectionId, setSectionId] = useState('');
  const [specifications, setSpecifications] = useState('');
  const [typePopoverOpen, setTypePopoverOpen] = useState(false);
  const [sectionPopoverOpen, setSectionPopoverOpen] = useState(false);

  useEffect(() => {
    if (equipment) {
      setUnitNo(equipment.unitNo);
      setTypeId(equipment.typeId);
      setSectionId(equipment.sectionId);
      setSpecifications(equipment.specifications);
    }
  }, [equipment]);

  const handleSubmit = () => {
    if (!equipment) return;
    if (!unitNo || !typeId || !specifications || !sectionId) {
       toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Please fill in all fields.",
      });
      return;
    }

    updateEquipment({ id: equipment.id, unitNo, typeId, sectionId, specifications });
    
    toast({
      title: "Success",
      description: `Equipment "${unitNo}" has been updated.`,
    });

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
            <Label htmlFor="section" className="text-right">
              Section
            </Label>
            <Popover open={sectionPopoverOpen} onOpenChange={setSectionPopoverOpen}>
                <PopoverTrigger asChild>
                    <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={sectionPopoverOpen}
                    className="col-span-3 justify-between"
                    >
                    {sectionId
                        ? sections.find((s) => s.id === sectionId)?.name
                        : "Select section..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                    <Command>
                        <CommandInput placeholder="Search section or create new..." />
                        <CommandList>
                            <CommandEmpty>
                                <Button className="w-full" variant="outline" size="sm" onClick={async () => {
                                    const newName = (document.querySelector(`[cmdk-input]`) as HTMLInputElement).value;
                                    if (!newName) return;
                                    const newSection = await addSection({ name: newName });
                                    setSectionId(newSection.id);
                                    setSectionPopoverOpen(false)
                                }}>
                                    Create and select "{ (document.querySelector(`[cmdk-input]`) as HTMLInputElement)?.value }"
                                </Button>
                            </CommandEmpty>
                            <CommandGroup>
                            {sections.map((s) => (
                                <CommandItem
                                key={s.id}
                                value={s.id}
                                onSelect={(currentValue) => {
                                    setSectionId(currentValue === sectionId ? "" : currentValue);
                                    setSectionPopoverOpen(false)
                                }}
                                >
                                <Check
                                    className={cn(
                                    "mr-2 h-4 w-4",
                                    sectionId === s.id ? "opacity-100" : "opacity-0"
                                    )}
                                />
                                {s.name}
                                </CommandItem>
                            ))}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>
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
                    {typeId
                        ? equipmentTypes.find((type) => type.id === typeId)?.name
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
                                    if (!newTypeName) return;
                                    const newType = await addEquipmentType({ name: newTypeName });
                                    setTypeId(newType.id);
                                    setTypePopoverOpen(false)
                                }}>
                                    Create and select "{ (document.querySelector(`[cmdk-input]`) as HTMLInputElement)?.value }"
                                </Button>
                            </CommandEmpty>
                            <CommandGroup>
                            {equipmentTypes.map((type) => (
                                <CommandItem
                                key={type.id}
                                value={type.id}
                                onSelect={(currentValue) => {
                                    setTypeId(currentValue === typeId ? "" : currentValue);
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
