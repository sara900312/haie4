import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UserPlus } from "lucide-react";
import { addCustomer } from "@/lib/database";
import { toast } from "sonner";

interface CustomerFormProps {
  onSuccess: () => void;
}

const CustomerForm = ({ onSuccess }: CustomerFormProps) => {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim() || !phone.trim()) {
      toast.error("يرجى ملء جميع الحقول");
      return;
    }

    setIsLoading(true);
    try {
      await addCustomer({
        name: name.trim(),
        phone: phone.trim(),
        createdAt: new Date().toISOString(),
      });
      toast.success("تم إضافة الزبون بنجاح");
      setName("");
      setPhone("");
      onSuccess();
    } catch (error) {
      toast.error("فشل في إضافة الزبون");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="animate-slide-up">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserPlus className="h-5 w-5 text-primary" />
          إضافة زبون جديد
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">اسم الزبون</Label>
            <Input
              id="name"
              placeholder="أدخل اسم الزبون"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="text-right"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">رقم الهاتف</Label>
            <Input
              id="phone"
              placeholder="أدخل رقم الهاتف"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="text-right"
              dir="ltr"
            />
          </div>
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "جاري الإضافة..." : "إضافة الزبون"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default CustomerForm;
