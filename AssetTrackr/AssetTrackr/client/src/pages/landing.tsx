import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Box, ShieldCheck, Users, BarChart3 } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center">
          {/* Logo and Header */}
          <div className="mb-8">
            <div className="mx-auto h-16 w-16 bg-primary-600 rounded-xl flex items-center justify-center mb-4">
              <Box className="text-white text-2xl" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              AssetTracker Pro
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Professional Asset Management System
            </p>
            <Button 
              onClick={handleLogin} 
              size="lg"
              className="bg-primary-600 hover:bg-primary-700"
              data-testid="button-login"
            >
              Sign In to Continue
            </Button>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16">
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col items-center text-center">
                  <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                    <Box className="text-blue-600 text-xl" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Asset Management
                  </h3>
                  <p className="text-gray-600">
                    Track and manage all your company assets with unique IDs and barcodes
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col items-center text-center">
                  <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                    <ShieldCheck className="text-green-600 text-xl" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Secure Access
                  </h3>
                  <p className="text-gray-600">
                    Secure authentication ensures only authorized users can access your data
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col items-center text-center">
                  <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                    <BarChart3 className="text-purple-600 text-xl" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Google Sheets Integration
                  </h3>
                  <p className="text-gray-600">
                    Automatically sync your asset data with Google Sheets for easy sharing
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
