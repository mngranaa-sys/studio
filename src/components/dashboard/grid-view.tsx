
"use client";

import * as React from "react"
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getPaginationRowModel,
} from "@tanstack/react-table"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { BreakdownView, BreakdownStatus } from "@/lib/types"
import { Badge } from "@/components/ui/badge"
import { Clock, Users, Wrench } from "lucide-react"
import { format } from "date-fns"
import { BreakdownDetailsSheet } from "../breakdown-details-sheet";
import { useState } from "react";

const getStatusBadgeVariant = (status: BreakdownStatus) => {
  switch (status) {
    case 'Ready to operate':
      return 'bg-green-500/20 text-green-400 border-green-500/30 hover:bg-green-500/30';
    case 'Under Progress':
      return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30 hover:bg-yellow-500/30';
    case 'Pending':
      return 'bg-orange-500/20 text-orange-400 border-orange-500/30 hover:bg-orange-500/30';
    case 'Maintenance started':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30 hover:bg-blue-500/30';
    case 'Maintenance not started yet':
      return 'bg-gray-500/20 text-gray-400 border-gray-500/30 hover:bg-gray-500/30';
    default:
      return 'default';
  }
};


export const columns: ColumnDef<BreakdownView>[] = [
  {
    accessorKey: "unitNo",
    header: "Equipment",
    cell: ({ row }) => {
      const { unitNo, equipmentType } = row.original;
      return (
        <div className="flex flex-col">
          <span className="font-medium">{unitNo}</span>
          <span className="text-xs text-muted-foreground">{equipmentType}</span>
        </div>
      );
    },
  },
  {
    accessorKey: "breakdownType",
    header: "BD Type",
  },
  {
    accessorKey: "breakdownDetails",
    header: "Breakdown Details",
    cell: ({ row }) => <div className="max-w-xs truncate">{row.getValue("breakdownDetails")}</div>,
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.getValue("status") as BreakdownStatus;
      return <Badge variant="outline" className={getStatusBadgeVariant(status)}>{status}</Badge>;
    },
  },
  {
    accessorKey: "reportedAt",
    header: "Reported At",
    cell: ({ row }) => format(row.getValue("reportedAt"), "dd MMM, hh:mm a"),
  },
  {
    accessorKey: "duration",
    header: "Duration",
    cell: ({ row }) => (
        <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="w-4 h-4" />
            <span>{row.getValue("duration")}</span>
        </div>
    ),
  },
  {
    accessorKey: "team",
    header: "Team",
    cell: ({ row }) => {
        const team = row.getValue("team");
        return team ? (
            <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-muted-foreground" />
                <span>{team as string}</span>
            </div>
        ) : <span className="text-muted-foreground">Unassigned</span>;
    },
  },
];

interface GridViewProps {
  data: BreakdownView[];
}

export default function GridView({ data }: GridViewProps) {
  const [selectedBreakdown, setSelectedBreakdown] = useState<BreakdownView | null>(null);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  onClick={() => setSelectedBreakdown(row.original)}
                  className="cursor-pointer"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No active breakdowns.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <BreakdownDetailsSheet
        breakdownView={selectedBreakdown}
        isOpen={!!selectedBreakdown}
        onOpenChange={(isOpen) => !isOpen && setSelectedBreakdown(null)}
      />
    </>
  );
}
