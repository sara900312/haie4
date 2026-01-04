import { useEffect, useRef } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { toast } from "sonner";
import Header from "@/components/Header";
import Index from "./pages/Index";
import Customers from "./pages/Customers";
import Services from "./pages/Services";
import NotFound from "./pages/NotFound";
import { initDatabase, exportDatabase, importDatabase, DatabaseExport } from "@/lib/database";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useState } from "react";

const queryClient = new QueryClient();

const App = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [pendingImportData, setPendingImportData] = useState<DatabaseExport | null>(null);

  useEffect(() => {
    initDatabase().catch((error) => {
      console.error("Failed to initialize database:", error);
      toast.error("فشل في تهيئة قاعدة البيانات");
    });
  }, []);

  const handleExport = async () => {
    try {
      const data = await exportDatabase();
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const date = new Date().toISOString().split("T")[0];
      const a = document.createElement("a");
      a.href = url;
      a.download = `clinic-backup-${date}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success("تم تحميل النسخة الاحتياطية بنجاح");
    } catch (error) {
      toast.error("فشل في تحميل البيانات");
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const data = JSON.parse(text) as DatabaseExport;
      
      if (!data.customers || !data.services) {
        throw new Error("Invalid backup file format");
      }

      setPendingImportData(data);
      setShowImportDialog(true);
    } catch (error) {
      toast.error("ملف غير صالح. يرجى اختيار ملف نسخة احتياطية صحيح.");
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const confirmImport = async () => {
    if (!pendingImportData) return;

    try {
      await importDatabase(pendingImportData);
      toast.success("تم استعادة البيانات بنجاح");
      window.location.reload();
    } catch (error) {
      toast.error("فشل في استعادة البيانات");
    } finally {
      setShowImportDialog(false);
      setPendingImportData(null);
    }
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner position="top-center" />
        <BrowserRouter>
          <div className="min-h-screen gradient-hero">
            <Header onExport={handleExport} onImport={handleImportClick} />
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/customers" element={<Customers />} />
              <Route path="/services" element={<Services />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleFileChange}
            className="hidden"
          />
          <AlertDialog open={showImportDialog} onOpenChange={setShowImportDialog}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>استعادة البيانات</AlertDialogTitle>
                <AlertDialogDescription>
                  سيتم استبدال جميع البيانات الحالية بالبيانات من الملف المختار. لا يمكن التراجع عن هذا الإجراء.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="gap-2">
                <AlertDialogCancel>إلغاء</AlertDialogCancel>
                <AlertDialogAction onClick={confirmImport}>
                  استعادة
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
