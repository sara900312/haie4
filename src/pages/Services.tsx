import { useEffect, useState } from "react";
import ServiceForm from "@/components/ServiceForm";
import ServiceList from "@/components/ServiceList";
import { getServices, getCustomers, Service, Customer } from "@/lib/database";

const Services = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [servicesData, customersData] = await Promise.all([
        getServices(),
        getCustomers(),
      ]);
      setServices(servicesData);
      setCustomers(customersData);
    } catch (error) {
      console.error("Failed to load data:", error);
    }
  };

  return (
    <main className="container py-8">
      <div className="mb-8 animate-fade-in">
        <h1 className="text-3xl font-bold text-foreground mb-2">إدارة الخدمات</h1>
        <p className="text-muted-foreground">
          سجل الخدمات والجلسات للزبائن
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <ServiceForm customers={customers} onSuccess={loadData} />
        </div>
        <div className="lg:col-span-2">
          <ServiceList services={services} customers={customers} onRefresh={loadData} />
        </div>
      </div>
    </main>
  );
};

export default Services;
