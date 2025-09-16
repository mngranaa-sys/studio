import { equipments, equipmentTypes } from '@/lib/data';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function EquipmentPage() {
  return (
    <div>
      <h1 className="text-2xl font-headline font-bold mb-4">Equipment List</h1>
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
    </div>
  );
}
