import { TrendingUp, Users, Trophy, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface StatCardProps {
  title: string;
  value: string;
  change: string;
  icon: React.ReactNode;
  trend: "up" | "down";
}

const StatCard = ({ title, value, change, icon, trend }: StatCardProps) => (
  <Card className="shadow-card hover:shadow-lg transition-shadow">
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
      <div className="text-league-primary">{icon}</div>
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold text-foreground">{value}</div>
      <p className={`text-xs flex items-center space-x-1 ${
        trend === "up" ? "text-league-success" : "text-destructive"
      }`}>
        <TrendingUp className="w-3 h-3" />
        <span>{change}</span>
      </p>
    </CardContent>
  </Card>
);

export const DashboardStats = () => {
  const stats = [
    {
      title: "Total Teams",
      value: "12",
      change: "+2 from last month",
      icon: <Users className="w-4 h-4" />,
      trend: "up" as const,
    },
    {
      title: "Active Tournaments",
      value: "3",
      change: "+1 from last month",
      icon: <Trophy className="w-4 h-4" />,
      trend: "up" as const,
    },
    {
      title: "Matches This Week",
      value: "8",
      change: "+3 from last week",
      icon: <Calendar className="w-4 h-4" />,
      trend: "up" as const,
    },
    {
      title: "Total Players",
      value: "156",
      change: "+12 from last month",
      icon: <Users className="w-4 h-4" />,
      trend: "up" as const,
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, index) => (
        <StatCard key={index} {...stat} />
      ))}
    </div>
  );
};