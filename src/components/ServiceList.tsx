import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { FileText, Search, Trash2, Calendar, DollarSign, Hash } from "lucide-react";
import { Service, Customer, deleteService, getCustomerById } from "@/lib/database";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface ServiceListProps {
  services: Service[];
  customers: Customer[];
  onRefresh: () => void;
}

const ServiceList = ({ services, customers, onRefresh }: ServiceListProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [servicesWithNames, setServicesWithNames] = useState<Service[]>([]);

  useEffect(() => {
    const enrichServices = async () => {
      const enriched = await Promise.all(
        services.map(async (service) => {
          const customer = customers.find(c => c.id === service.customerId);
          return {
            ...service,
            customerName: customer?.name || "غير معروف",
          };
        })
      );
      setServicesWithNames(enriched);
    };
    enrichServices();
  }, [services, customers]);

  const filteredServices = servicesWithNames.filter((service) =>
    service.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    service.notes?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = async (id: number) => {
    try {
      await deleteService(id);
      toast.success("تم حذف الخدمة بنجاح");
      onRefresh();
    } catch (error) {
      toast.error("فشل في حذف الخدمة");
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("ar-SA", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getServiceTypeLabel = (type: string) => {
    return type === "hair_transplant" ? "زراعة شعر" : "جلسات بلازما";
  };

  const getServiceTypeColor = (type: string) => {
    return type === "hair_transplant" 
      ? "bg-primary/10 text-primary border-primary/20" 
      : "bg-accent/20 text-accent-foreground border-accent/30";
  };

  return (
    <Card className="animate-slide-up">
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            سجل الخدمات
            <span className="text-sm font-normal text-muted-foreground">
              ({services.length})
            </span>
          </CardTitle>
          <div className="relative max-w-xs w-full">
            <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="بحث في الخدمات..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10"
            />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {filteredServices.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>{searchTerm ? "لا توجد نتائج للبحث" : "لا توجد خدمات مسجلة"}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredServices.map((service, index) => (
              <div
                key={service.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors gap-3"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-foreground">{service.customerName}</h3>
                    <Badge variant="outline" className={getServiceTypeColor(service.serviceType)}>
                      {getServiceTypeLabel(service.serviceType)}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Hash className="h-3 w-3" />
                      {service.sessions} جلسة
                    </span>
                    <span className="flex items-center gap-1">
                      <DollarSign className="h-3 w-3" />
                      {service.price.toLocaleString()} 
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {formatDate(service.createdAt)}
                    </span>
                  </div>
                  {service.notes && (
                    <p className="text-sm text-muted-foreground bg-muted/50 p-2 rounded">
                      {service.notes}
                    </p>
                  )}
                </div>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive hover:bg-destructive/10 shrink-0">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>حذف الخدمة</AlertDialogTitle>
                      <AlertDialogDescription>
                        هل أنت متأكد من حذف هذه الخدمة؟ لا يمكن التراجع عن هذا الإجراء.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="gap-2">
                      <AlertDialogCancel>إلغاء</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => handleDelete(service.id!)}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        حذف
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ServiceList;
