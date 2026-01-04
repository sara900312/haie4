import { Stethoscope, Download, Upload, Home, Users, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation, useNavigate } from "react-router-dom";

interface HeaderProps {
  onExport: () => void;
  onImport: () => void;
}

const Header = ({ onExport, onImport }: HeaderProps) => {
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { path: "/", label: "الرئيسية", icon: Home },
    { path: "/customers", label: "الزبائن", icon: Users },
    { path: "/services", label: "الخدمات", icon: FileText },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg gradient-primary shadow-soft">
              <Stethoscope className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground">عيادة زراعة الشعر</h1>
              <p className="text-xs text-muted-foreground">نظام إدارة العيادة</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Button
                  key={item.path}
                  variant={isActive ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => navigate(item.path)}
                  className={isActive ? "bg-primary/10 text-primary" : ""}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Button>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={onExport}>
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">تحميل نسخة</span>
          </Button>
          <Button variant="outline" size="sm" onClick={onImport}>
            <Upload className="h-4 w-4" />
            <span className="hidden sm:inline">استعادة</span>
          </Button>
        </div>
      </div>
    </header>
  );
};

export default Header;
