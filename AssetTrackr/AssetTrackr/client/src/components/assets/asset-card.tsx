import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Asset } from "@shared/schema";

interface AssetCardProps {
  asset: Asset;
}

const statusColors = {
  available: "bg-green-100 text-green-800",
  assigned: "bg-yellow-100 text-yellow-800",
  maintenance: "bg-red-100 text-red-800",
  retired: "bg-gray-100 text-gray-800",
};

export default function AssetCard({ asset }: AssetCardProps) {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-center space-x-4">
          <div className="h-12 w-12 bg-gray-100 rounded-lg flex items-center justify-center">
            <span className="text-xs font-mono text-gray-600">
              {asset.category.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate" data-testid={`text-asset-name-${asset.id}`}>
              {asset.name}
            </p>
            <p className="text-sm text-gray-500 truncate" data-testid={`text-asset-serial-${asset.id}`}>
              Serial: {asset.serialNumber}
            </p>
          </div>
          <div className="flex-shrink-0">
            <Badge 
              className={statusColors[asset.status as keyof typeof statusColors]}
              data-testid={`badge-asset-status-${asset.id}`}
            >
              {asset.status}
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
