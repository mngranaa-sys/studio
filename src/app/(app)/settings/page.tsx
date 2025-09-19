
'use client';

import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Trash2 } from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import { useData } from '@/components/data-provider';
import { useToast } from '@/hooks/use-toast';
import { UserManagement } from '@/components/settings/user-management';
import { useState } from 'react';
import { Section, EquipmentType, BreakdownType } from '@/lib/types';


export default function SettingsPage() {
  const { user } = useAuth();
  const { sections, equipmentTypes, breakdownTypes, deleteSection, deleteEquipmentType, deleteBreakdownType } = useData();
  const { toast } = useToast();

  const [dialogState, setDialogState] = useState<{
    isOpen: boolean;
    item: any | null;
    type: 'section' | 'equipmentType' | 'breakdownType' | null;
  }>({ isOpen: false, item: null, type: null });

  const handleDeleteClick = (item: any, type: 'section' | 'equipmentType' | 'breakdownType') => {
    setDialogState({ isOpen: true, item, type });
  };

  const confirmDelete = async () => {
    const { item, type } = dialogState;
    if (!item || !type) return;

    try {
      if (type === 'section') await deleteSection(item.id);
      if (type === 'equipmentType') await deleteEquipmentType(item.id);
      if (type === 'breakdownType') await deleteBreakdownType(item.id);

      toast({
        title: `${type.charAt(0).toUpperCase() + type.slice(1)} Deleted`,
        description: `"${item.name}" has been removed.`,
      });
    } catch (error) {
       toast({
        variant: "destructive",
        title: "Deletion Failed",
        description: (error as Error).message || "An unexpected error occurred.",
      });
    }

    setDialogState({ isOpen: false, item: null, type: null });
  };
  
  if (user?.role !== 'Admin') {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">
          You do not have permission to view this page.
        </p>
      </div>
    );
  }

  const renderTable = (title: string, data: any[], type: 'section' | 'equipmentType' | 'breakdownType') => (
    <>
      <h2 className="text-xl font-headline font-bold mb-2">{title}</h2>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{item.name}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" onClick={() => handleDeleteClick(item, type)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
             {data.length === 0 && (
                <TableRow>
                    <TableCell colSpan={2} className="h-24 text-center">
                        No {title.toLowerCase()} found.
                    </TableCell>
                </TableRow>
             )}
          </TableBody>
        </Table>
      </div>
    </>
  );

  return (
    <>
        <h1 className="text-2xl font-headline font-bold mb-4">Settings</h1>
        <Tabs defaultValue="users">
            <TabsList className="mb-4">
                <TabsTrigger value="users">User Management</TabsTrigger>
                <TabsTrigger value="sections">Sections</TabsTrigger>
                <TabsTrigger value="equipmentTypes">Equipment Types</TabsTrigger>
                <TabsTrigger value="breakdownTypes">Breakdown Types</TabsTrigger>
            </TabsList>
            <TabsContent value="users">
                <UserManagement />
            </TabsContent>
            <TabsContent value="sections">
                {renderTable('Sections', sections, 'section')}
            </TabsContent>
            <TabsContent value="equipmentTypes">
                {renderTable('Equipment Types', equipmentTypes, 'equipmentType')}
            </TabsContent>
            <TabsContent value="breakdownTypes">
                {renderTable('Breakdown Types', breakdownTypes, 'breakdownType')}
            </TabsContent>
        </Tabs>
        <AlertDialog open={dialogState.isOpen} onOpenChange={(isOpen) => setDialogState(prev => ({...prev, isOpen}))}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the item <span className="font-bold">{dialogState.item?.name}</span>.
              This may affect existing equipment and breakdown reports.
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
