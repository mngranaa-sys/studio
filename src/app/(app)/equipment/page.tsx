
"use client";

import { useState } from 'react';
import { equipments, equipmentTypes } from '@/lib/data';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useApp } from '@/components/app-layout';
import { AddEquipmentDialog } from '@/components/add-equipment-dialog';
import { Plus } from 'lucide-react';

export default function EquipmentPage() {
  const { userRole } = useApp();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  return (
    <div>
        <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-headline font-bold">Equipment List</h1>
            {userRole === 'Admin' && (
                <Button onClick={() => setIsDialogOpen(true)}>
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
          return (
            <Card key={equipment.id}>
              <CardHeader>
                <CardTitle>{equipment.unitNo}</CardTitle>
              </CardHeader>
              <CardContent>
                <p>Type: {equipmentType?.name}</p>
                <p>Specifications: {equipment.specifications}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <AddEquipmentDialog isOpen={isDialogOpen} onOpenChange={setIsDialogOpen} />
    </div>
  );
}
