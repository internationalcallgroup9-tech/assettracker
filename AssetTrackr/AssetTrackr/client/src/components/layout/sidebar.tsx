import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Box, BarChart3, Package, Plus, QrCode, FileOutput, Settings, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

const navigation = [
  { name: "Dashboard", href: "/", icon: BarChart3 },
  { name: "All Assets", href: "/assets", icon: Package },
  { name: "Add Asset", href: "/add-asset", icon: Plus },
];

export default function Sidebar() {
  const [location] = useLocation();
  
  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  return (
    <div className="fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform -translate-x-full lg:translate-x-0 transition-transform duration-300">
      {/* Logo */}
      <div className="flex items-center justify-center h-16 px-4 bg-primary-600">
        <div className="flex items-center">
          <div className="h-8 w-8 bg-white rounded-lg flex items-center justify-center mr-3">
            <Box className="text-primary-600" />
          </div>
          <span className="text-white font-bold text-lg">AssetTracker</span>
        </div>
      </div>
      
      {/* Navigation */}
      <nav className="mt-8">
        <div className="px-4 space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            
            return (
              <Link 
                key={item.name} 
                href={item.href}
                className={cn(
                  "group flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors",
                  isActive
                    ? "bg-primary-50 text-primary-700 border-r-2 border-primary-600"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                )}
                data-testid={`nav-${item.name.toLowerCase().replace(' ', '-')}`}
              >
                <Icon
                  className={cn(
                    "mr-3 h-5 w-5",
                    isActive ? "text-primary-600" : "text-gray-400 group-hover:text-gray-600"
                  )}
                />
                {item.name}
              </Link>
            );
          })}
        </div>
        
        {/* Additional Actions */}
        <div className="mt-8 pt-8 border-t border-gray-200">
          <div className="px-4 space-y-2">
            <Button variant="ghost" className="w-full justify-start" data-testid="button-scan-barcode">
              <QrCode className="mr-3 h-5 w-5 text-gray-400" />
              Scan Barcode
            </Button>
            <Button variant="ghost" className="w-full justify-start" data-testid="button-export">
              <FileOutput className="mr-3 h-5 w-5 text-gray-400" />
              Export Data
            </Button>
            <Button variant="ghost" className="w-full justify-start" data-testid="button-settings">
              <Settings className="mr-3 h-5 w-5 text-gray-400" />
              Settings
            </Button>
            <Button
              variant="ghost"
              className="w-full justify-start"
              onClick={handleLogout}
              data-testid="button-logout"
            >
              <LogOut className="mr-3 h-5 w-5 text-gray-400" />
              Sign Out
            </Button>
          </div>
        </div>
      </nav>
    </div>
  );
}
