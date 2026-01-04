import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FileText } from "lucide-react";
import { addService, Customer } from "@/lib/database";
import { toast } from "sonner";

interface ServiceFormProps {
  customers: Customer[];
  onSuccess: () => void;
}

const ServiceForm = ({ customers, onSuccess }: ServiceFormProps) => {
  const [customerId, setCustomerId] = useState("");
  const [serviceType, setServiceType] = useState<"hair_transplant" | "plasma_sessions" | "">("");
  const [sessions, setSessions] = useState("");
  const [price, setPrice] = useState("");
  const [notes, setNotes] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!customerId || !serviceType || !sessions || !price) {
      toast.error("يرجى ملء جميع الحقول المطلوبة");
      return;
    }

    setIsLoading(true);
    try {
      await addService({
        customerId: parseInt(customerId),
        serviceType: serviceType as "hair_transplant" | "plasma_sessions",
        sessions: parseInt(sessions),
        price: parseFloat(price),
        notes: notes.trim(),
        createdAt: new Date().toISOString(),
      });
      toast.success("تم إضافة الخدمة بنجاح");
      setCustomerId("");
      setServiceType("");
      setSessions("");
      setPrice("");
      setNotes("");
      onSuccess();
    } catch (error) {
      toast.error("فشل في إضافة الخدمة");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="animate-slide-up">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" />
          إضافة خدمة جديدة
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="customer">الزبون</Label>
            <Select value={customerId} onValueChange={setCustomerId}>
              <SelectTrigger>
                <SelectValue placeholder="اختر الزبون" />
              </SelectTrigger>
              <SelectContent>
                {customers.map((customer) => (
                  <SelectItem key={customer.id} value={customer.id!.toString()}>
                    {customer.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="serviceType">نوع الخدمة</Label>
            <Select value={serviceType} onValueChange={(value: "hair_transplant" | "plasma_sessions") => setServiceType(value)}>
              <SelectTrigger>
                <SelectValue placeholder="اختر نوع الخدمة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="hair_transplant">زراعة شعر</SelectItem>
                <SelectItem value="plasma_sessions">جلسات بلازما</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="sessions">عدد الجلسات</Label>
              <Input
                id="sessions"
                type="number"
                min="1"
                placeholder="1"
                value={sessions}
                onChange={(e) => setSessions(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="price">السعر</Label>
              <Input
                id="price"
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">ملاحظات</Label>
            <Textarea
              id="notes"
              placeholder="أدخل ملاحظات إضافية..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="text-right min-h-[80px]"
            />
          </div>

          <Button type="submit" className="w-full" disabled={isLoading || customers.length === 0}>
            {isLoading ? "جاري الإضافة..." : "إضافة الخدمة"}
          </Button>
          {customers.length === 0 && (
            <p className="text-sm text-muted-foreground text-center">
              يجب إضافة زبون أولاً
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  );
};

export default ServiceForm;
