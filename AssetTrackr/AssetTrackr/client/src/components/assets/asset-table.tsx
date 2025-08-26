import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Eye, Edit, Trash2, QrCode } from "lucide-react";
import { Link } from "wouter";
import type { Asset } from "@shared/schema";

interface AssetTableProps {
  assets: Asset[];
}

const statusColors = {
  available: "bg-green-100 text-green-800",
  assigned: "bg-yellow-100 text-yellow-800",
  maintenance: "bg-red-100 text-red-800",
  retired: "bg-gray-100 text-gray-800",
};

export default function AssetTable({ assets }: AssetTableProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/assets/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/assets"] });
      queryClient.invalidateQueries({ queryKey: ["/api/assets/stats"] });
      toast({
        title: "Success",
        description: "Asset deleted successfully",
      });
      setDeletingId(null);
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to delete asset",
        variant: "destructive",
      });
      setDeletingId(null);
    },
  });

  const handleDelete = (asset: Asset) => {
    if (confirm(`Are you sure you want to delete "${asset.name}"?`)) {
      setDeletingId(asset.id);
      deleteMutation.mutate(asset.id);
    }
  };

  const generateBarcode = async (asset: Asset) => {
    try {
      const response = await fetch(`/api/assets/${asset.id}/barcode`);
      const barcode = await response.json();
      
      // Create a new window to display the barcode
      const newWindow = window.open("", "_blank");
      if (newWindow) {
        newWindow.document.write(`
          <html>
            <head>
              <title>Barcode - ${asset.assetId}</title>
              <style>
                body { font-family: Arial, sans-serif; text-align: center; padding: 20px; }
                .barcode { margin: 20px 0; }
              </style>
            </head>
            <body>
              <h2>${asset.name}</h2>
              <p>Asset ID: ${asset.assetId}</p>
              <div class="barcode">${barcode.svg}</div>
              <p>Serial Number: ${asset.serialNumber}</p>
              <button onclick="window.print()">Print</button>
            </body>
          </html>
        `);
        newWindow.document.close();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate barcode",
        variant: "destructive",
      });
    }
  };

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead>Asset</TableHead>
              <TableHead>Asset ID</TableHead>
              <TableHead>Serial Number</TableHead>
              <TableHead>Assigned To</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {assets.map((asset) => (
              <TableRow key={asset.id} className="hover:bg-gray-50">
                <TableCell>
                  <div className="flex items-center">
                    <div className="h-10 w-10 bg-gray-100 rounded-lg flex items-center justify-center mr-4">
                      <span className="text-xs font-mono text-gray-600">
                        {asset.category.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-900" data-testid={`text-asset-name-${asset.id}`}>
                        {asset.name}
                      </div>
                      <div className="text-sm text-gray-500" data-testid={`text-asset-category-${asset.id}`}>
                        {asset.category}
                      </div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="text-sm text-gray-900 font-mono" data-testid={`text-asset-id-${asset.id}`}>
                    {asset.assetId}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="text-sm text-gray-900 font-mono" data-testid={`text-serial-number-${asset.id}`}>
                    {asset.serialNumber}
                  </div>
                </TableCell>
                <TableCell>
                  {asset.assignedTo ? (
                    <div>
                      <div className="text-sm text-gray-900" data-testid={`text-assigned-to-${asset.id}`}>
                        {asset.assignedTo}
                      </div>
                      {asset.department && (
                        <div className="text-sm text-gray-500" data-testid={`text-department-${asset.id}`}>
                          {asset.department}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-sm text-gray-500">Unassigned</div>
                  )}
                </TableCell>
                <TableCell>
                  <Badge 
                    className={statusColors[asset.status as keyof typeof statusColors]}
                    data-testid={`badge-status-${asset.id}`}
                  >
                    {asset.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center space-x-2">
                    <Button variant="ghost" size="sm" data-testid={`button-view-${asset.id}`}>
                      <Eye className="h-4 w-4 text-indigo-600" />
                    </Button>
                    <Link href={`/edit-asset/${asset.id}`}>
                      <Button variant="ghost" size="sm" data-testid={`button-edit-${asset.id}`}>
                        <Edit className="h-4 w-4 text-green-600" />
                      </Button>
                    </Link>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => generateBarcode(asset)}
                      data-testid={`button-barcode-${asset.id}`}
                    >
                      <QrCode className="h-4 w-4 text-blue-600" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(asset)}
                      disabled={deletingId === asset.id}
                      data-testid={`button-delete-${asset.id}`}
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
