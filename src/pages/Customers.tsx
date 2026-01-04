import { useEffect, useState } from "react";
import CustomerForm from "@/components/CustomerForm";
import CustomerList from "@/components/CustomerList";
import { getCustomers, Customer } from "@/lib/database";

const Customers = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      const data = await getCustomers();
      setCustomers(data);
    } catch (error) {
      console.error("Failed to load customers:", error);
    }
  };

  return (
    <main className="container py-8">
      <div className="mb-8 animate-fade-in">
        <h1 className="text-3xl font-bold text-foreground mb-2">إدارة الزبائن</h1>
        <p className="text-muted-foreground">
          أضف زبائن جدد وأدر بياناتهم
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <CustomerForm onSuccess={loadCustomers} />
        </div>
        <div className="lg:col-span-2">
          <CustomerList customers={customers} onRefresh={loadCustomers} />
        </div>
      </div>
    </main>
  );
};

export default Customers;
