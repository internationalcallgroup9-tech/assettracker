import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import StatsCard from "@/components/ui/stats-card";
import AssetCard from "@/components/assets/asset-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "wouter";
import { Plus, FolderOutput, Barcode, Activity } from "lucide-react";
import type { Asset } from "@shared/schema";

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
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
  }, [isAuthenticated, isLoading, toast]);

  const { data: stats } = useQuery<{
    total: number;
    available: number;
    assigned: number;
    maintenance: number;
  }>({
    queryKey: ["/api/assets/stats"],
    enabled: isAuthenticated,
  });

  const { data: assets } = useQuery<Asset[]>({
    queryKey: ["/api/assets"],
    enabled: isAuthenticated,
  });

  const recentAssets = assets?.slice(0, 5) || [];

  if (isLoading || !isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      <div className="lg:pl-64">
        <Header title="Dashboard" />
        
        <main className="py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatsCard
                title="Total Assets"
                value={stats?.total || 0}
                icon="boxes"
                color="blue"
                data-testid="stats-total"
              />
              <StatsCard
                title="Available"
                value={stats?.available || 0}
                icon="check-circle"
                color="green"
                data-testid="stats-available"
              />
              <StatsCard
                title="Assigned"
                value={stats?.assigned || 0}
                icon="user-check"
                color="yellow"
                data-testid="stats-assigned"
              />
              <StatsCard
                title="Maintenance"
                value={stats?.maintenance || 0}
                icon="tools"
                color="red"
                data-testid="stats-maintenance"
              />
            </div>

            {/* Recent Assets and Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Recent Assets */}
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Recent Assets</CardTitle>
                    <Link href="/assets">
                      <Button variant="ghost" size="sm" data-testid="link-view-all">
                        View All
                      </Button>
                    </Link>
                  </CardHeader>
                  <CardContent>
                    {recentAssets.length === 0 ? (
                      <div className="text-center py-8">
                        <p className="text-gray-500" data-testid="text-no-assets">
                          No assets found. Add your first asset to get started.
                        </p>
                        <Link href="/add-asset">
                          <Button className="mt-4" data-testid="button-add-first-asset">
                            <Plus className="mr-2 h-4 w-4" />
                            Add Asset
                          </Button>
                        </Link>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {recentAssets.map((asset) => (
                          <AssetCard key={asset.id} asset={asset} />
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Quick Actions */}
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Link href="/add-asset" className="block">
                      <Button className="w-full" data-testid="button-add-asset">
                        <Plus className="mr-2 h-4 w-4" />
                        Add New Asset
                      </Button>
                    </Link>
                    
                    <Button variant="outline" className="w-full" data-testid="button-scan-barcode">
                      <Barcode className="mr-2 h-4 w-4" />
                      Scan Barcode
                    </Button>
                    
                    <Button variant="outline" className="w-full" data-testid="button-export-data">
                      <FolderOutput className="mr-2 h-4 w-4" />
                      Export Data
                    </Button>
                  </CardContent>
                </Card>

                {/* Integration Status */}
                <Card>
                  <CardHeader>
                    <CardTitle>Integration Status</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center space-x-3">
                      <div className="h-3 w-3 bg-green-500 rounded-full"></div>
                      <span className="text-sm text-gray-600" data-testid="text-integration-status">
                        Google Sheets Connected
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-gray-500">
                      Auto-sync enabled
                    </p>
                    <Button variant="ghost" size="sm" className="mt-3 p-0 h-auto" data-testid="button-sync-now">
                      <Activity className="mr-1 h-3 w-3" />
                      Sync Now
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
