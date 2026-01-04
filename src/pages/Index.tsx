import { useEffect, useState } from "react";
import { Users, FileText, DollarSign, Activity } from "lucide-react";
import StatsCard from "@/components/StatsCard";
import { getStatistics } from "@/lib/database";

const Index = () => {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalServices: 0,
    totalRevenue: 0,
    totalSessions: 0,
    hairTransplants: 0,
    plasmaSessions: 0,
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const data = await getStatistics();
      setStats(data);
    } catch (error) {
      console.error("Failed to load statistics:", error);
    }
  };

  return (
    <main className="container py-8">
      <div className="mb-8 animate-fade-in">
        <h1 className="text-3xl font-bold text-foreground mb-2">
          مرحباً بك في نظام إدارة العيادة
        </h1>
        <p className="text-muted-foreground">
          تابع إحصائيات العيادة وأداء الخدمات
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="إجمالي الزبائن"
          value={stats.totalCustomers}
          icon={Users}
          description="جميع الزبائن المسجلين"
        />
        <StatsCard
          title="إجمالي الخدمات"
          value={stats.totalServices}
          icon={FileText}
          description={`${stats.hairTransplants} زراعة شعر • ${stats.plasmaSessions} بلازما`}
        />
        <StatsCard
          title="إجمالي الإيرادات"
          value={stats.totalRevenue.toLocaleString()}
          icon={DollarSign}
          description="جميع المدفوعات"
        />
        <StatsCard
          title="إجمالي الجلسات"
          value={stats.totalSessions}
          icon={Activity}
          description="جميع الجلسات المنفذة"
        />
      </div>

      <div className="mt-12 p-8 rounded-2xl gradient-card border shadow-card animate-slide-up">
        <div className="text-center max-w-2xl mx-auto">
          <div className="w-16 h-16 rounded-2xl gradient-primary shadow-glow mx-auto mb-6 flex items-center justify-center">
            <Activity className="h-8 w-8 text-primary-foreground" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-3">
            ابدأ بإدارة عيادتك
          </h2>
          <p className="text-muted-foreground mb-6">
            أضف زبائن جدد، سجل الخدمات والجلسات، وتابع الإحصائيات. جميع البيانات محفوظة محلياً على جهازك ويمكنك تصديرها في أي وقت.
          </p>
          <div className="flex flex-wrap justify-center gap-3 text-sm text-muted-foreground">
            <span className="px-3 py-1 rounded-full bg-primary/10 text-primary">
              يعمل بدون إنترنت
            </span>
            <span className="px-3 py-1 rounded-full bg-success/10 text-success">
              بيانات محمية
            </span>
            <span className="px-3 py-1 rounded-full bg-accent/20 text-accent-foreground">
              نسخ احتياطي سهل
            </span>
          </div>
        </div>
      </div>
    </main>
  );
};

export default Index;
