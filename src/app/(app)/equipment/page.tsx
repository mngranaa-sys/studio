
"use client";

import { useState } from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useApp } from '@/components/app-layout';
import { AddEquipmentDialog } from '@/components/add-equipment-dialog';
import { EditEquipmentDialog } from '@/components/edit-equipment-dialog';
import { Plus, Pencil } from 'lucide-react';
import { Equipment } from '@/lib/types';
import { useData } from '@/components/data-provider';

export default function EquipmentPage() {
  const { user } = useApp();
  const { equipments, equipmentTypes, sections } = useData();
  const userRole = user?.role;
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null);

  const handleEditClick = (equipment: Equipment) => {
    setSelectedEquipment(equipment);
    setIsEditDialogOpen(true);
  };

  return (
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
                <CardTitle>{equipment.unitNo}</CardTitle>
              </CardHeader>
              <CardContent className="flex-grow">
                <p>Section: {section?.name}</p>
                <p>Type: {equipmentType?.name}</p>
                <p>Specifications: {equipment.specifications}</p>
              </CardContent>
              {userRole === 'Admin' && (
                <CardFooter>
                    <Button variant="outline" className="w-full" onClick={() => handleEditClick(equipment)}>
                        <Pencil className="mr-2 h-4 w-4" />
                        Edit
                    </Button>
                </CardFooter>
              )}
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
  );
}
