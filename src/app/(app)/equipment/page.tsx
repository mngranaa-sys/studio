
"use client";

import { useState } from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useApp } from '@/components/app-layout';
import { AddEquipmentDialog } from '@/components/add-equipment-dialog';
import { EditEquipmentDialog } from '@/components/edit-equipment-dialog';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { Equipment } from '@/lib/types';
import { useData } from '@/components/data-provider';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { MoreVertical } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function EquipmentPage() {
  const { user } = useApp();
  const { equipments, equipmentTypes, sections, deleteEquipment } = useData();
  const { toast } = useToast();
  const userRole = user?.role;
  
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null);

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [equipmentToDelete, setEquipmentToDelete] = useState<Equipment | null>(null);

  const handleEditClick = (equipment: Equipment) => {
    setSelectedEquipment(equipment);
    setIsEditDialogOpen(true);
  };
  
  const handleDeleteClick = (equipment: Equipment) => {
    setEquipmentToDelete(equipment);
    setIsDeleteDialogOpen(true);
  };
  
  const confirmDelete = async () => {
    if (equipmentToDelete) {
      await deleteEquipment(equipmentToDelete.id);
      toast({
        title: "Equipment Deleted",
        description: `Equipment ${equipmentToDelete.unitNo} has been removed.`,
      });
    }
    setIsDeleteDialogOpen(false);
    setEquipmentToDelete(null);
  };


  return (
    <>
      <div>
          <div className="flex items-center justify-between mb-4">
              <h1 className="text-2xl font-headline font-bold">Equipment List</h1>
              {userRole === 'Admin' && (
                  <Button onClick={() => setIsAddDialogOpen(true)}>
                      <Plus className="mr-2 h-4 w-4" />
                      Add New Equipment
                  </Button>
              )}
          </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {equipments.map((equipment) => {
            const equipmentType = equipmentTypes.find(
              (type) => type.id === equipment.typeId
            );
            const section = sections.find(s => s.id === equipment.sectionId);
            return (
              <Card key={equipment.id} className="flex flex-col">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <CardTitle>{equipment.unitNo}</CardTitle>
                    {userRole === 'Admin' && (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <MoreVertical className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleEditClick(equipment)}>
                                    <Pencil className="mr-2 h-4 w-4" />
                                    Edit
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem 
                                    className="text-destructive focus:text-destructive focus:bg-destructive/10"
                                    onClick={() => handleDeleteClick(equipment)}
                                >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="flex-grow">
                  <p>Section: {section?.name}</p>
                  <p>Type: {equipmentType?.name}</p>
                  <p>Specifications: {equipment.specifications}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <AddEquipmentDialog isOpen={isAddDialogOpen} onOpenChange={setIsAddDialogOpen} />
        <EditEquipmentDialog 
          isOpen={isEditDialogOpen} 
          onOpenChange={setIsEditDialogOpen} 
          equipment={selectedEquipment}
        />
      </div>
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the equipment <span className="font-bold">{equipmentToDelete?.unitNo}</span> and all its associated breakdown history.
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
