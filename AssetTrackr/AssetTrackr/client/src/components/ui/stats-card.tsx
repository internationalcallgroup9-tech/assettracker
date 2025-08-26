import { Card, CardContent } from "@/components/ui/card";
import { Box, CheckCircle, UserCheck, Wrench } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: number;
  icon: "boxes" | "check-circle" | "user-check" | "tools";
  color: "blue" | "green" | "yellow" | "red";
}

const iconMap = {
  boxes: Box,
  "check-circle": CheckCircle,
  "user-check": UserCheck,
  tools: Wrench,
};

const colorMap = {
  blue: {
    bg: "bg-blue-100",
    text: "text-blue-600",
  },
  green: {
    bg: "bg-green-100",
    text: "text-green-600",
  },
  yellow: {
    bg: "bg-yellow-100",
    text: "text-yellow-600",
  },
  red: {
    bg: "bg-red-100",
    text: "text-red-600",
  },
};

export default function StatsCard({ title, value, icon, color }: StatsCardProps) {
  const Icon = iconMap[icon];
  const colors = colorMap[color];

  return (
    <Card className="overflow-hidden shadow-sm border border-gray-200">
      <CardContent className="p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className={`h-12 w-12 ${colors.bg} rounded-lg flex items-center justify-center`}>
              <Icon className={`${colors.text} text-xl`} />
            </div>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-3xl font-bold text-gray-900">{value}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
