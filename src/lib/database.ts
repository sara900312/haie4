// IndexedDB Database for Clinic Management
const DB_NAME = 'clinic_db';
const DB_VERSION = 1;

export interface Customer {
  id?: number;
  name: string;
  phone: string;
  createdAt: string;
}

export interface Service {
  id?: number;
  customerId: number;
  customerName?: string;
  serviceType: 'hair_transplant' | 'plasma_sessions';
  sessions: number;
  price: number;
  notes: string;
  createdAt: string;
}

export interface DatabaseExport {
  customers: Customer[];
  services: Service[];
  exportedAt: string;
  version: string;
}

let db: IDBDatabase | null = null;

export const initDatabase = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    if (db) {
      resolve(db);
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      reject(new Error('فشل في فتح قاعدة البيانات'));
    };

    request.onsuccess = (event) => {
      db = (event.target as IDBOpenDBRequest).result;
      resolve(db);
    };

    request.onupgradeneeded = (event) => {
      const database = (event.target as IDBOpenDBRequest).result;

      // Create customers store
      if (!database.objectStoreNames.contains('customers')) {
        const customersStore = database.createObjectStore('customers', {
          keyPath: 'id',
          autoIncrement: true,
        });
        customersStore.createIndex('name', 'name', { unique: false });
        customersStore.createIndex('phone', 'phone', { unique: false });
      }

      // Create services store
      if (!database.objectStoreNames.contains('services')) {
        const servicesStore = database.createObjectStore('services', {
          keyPath: 'id',
          autoIncrement: true,
        });
        servicesStore.createIndex('customerId', 'customerId', { unique: false });
        servicesStore.createIndex('serviceType', 'serviceType', { unique: false });
      }
    };
  });
};

// Customer operations
export const addCustomer = async (customer: Omit<Customer, 'id'>): Promise<number> => {
  const database = await initDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(['customers'], 'readwrite');
    const store = transaction.objectStore('customers');
    const request = store.add(customer);

    request.onsuccess = () => resolve(request.result as number);
    request.onerror = () => reject(new Error('فشل في إضافة الزبون'));
  });
};

export const getCustomers = async (): Promise<Customer[]> => {
  const database = await initDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(['customers'], 'readonly');
    const store = transaction.objectStore('customers');
    const request = store.getAll();

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new Error('فشل في جلب الزبائن'));
  });
};

export const getCustomerById = async (id: number): Promise<Customer | undefined> => {
  const database = await initDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(['customers'], 'readonly');
    const store = transaction.objectStore('customers');
    const request = store.get(id);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new Error('فشل في جلب الزبون'));
  });
};

export const deleteCustomer = async (id: number): Promise<void> => {
  const database = await initDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(['customers', 'services'], 'readwrite');
    
    // Delete customer
    const customerStore = transaction.objectStore('customers');
    customerStore.delete(id);

    // Delete related services
    const servicesStore = transaction.objectStore('services');
    const index = servicesStore.index('customerId');
    const request = index.openCursor(IDBKeyRange.only(id));

    request.onsuccess = (event) => {
      const cursor = (event.target as IDBRequest<IDBCursorWithValue>).result;
      if (cursor) {
        cursor.delete();
        cursor.continue();
      }
    };

    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(new Error('فشل في حذف الزبون'));
  });
};

// Service operations
export const addService = async (service: Omit<Service, 'id'>): Promise<number> => {
  const database = await initDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(['services'], 'readwrite');
    const store = transaction.objectStore('services');
    const request = store.add(service);

    request.onsuccess = () => resolve(request.result as number);
    request.onerror = () => reject(new Error('فشل في إضافة الخدمة'));
  });
};

export const getServices = async (): Promise<Service[]> => {
  const database = await initDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(['services'], 'readonly');
    const store = transaction.objectStore('services');
    const request = store.getAll();

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new Error('فشل في جلب الخدمات'));
  });
};

export const getServicesByCustomerId = async (customerId: number): Promise<Service[]> => {
  const database = await initDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(['services'], 'readonly');
    const store = transaction.objectStore('services');
    const index = store.index('customerId');
    const request = index.getAll(IDBKeyRange.only(customerId));

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new Error('فشل في جلب خدمات الزبون'));
  });
};

export const deleteService = async (id: number): Promise<void> => {
  const database = await initDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(['services'], 'readwrite');
    const store = transaction.objectStore('services');
    const request = store.delete(id);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(new Error('فشل في حذف الخدمة'));
  });
};

// Export/Import operations
export const exportDatabase = async (): Promise<DatabaseExport> => {
  const customers = await getCustomers();
  const services = await getServices();

  return {
    customers,
    services,
    exportedAt: new Date().toISOString(),
    version: '1.0',
  };
};

export const importDatabase = async (data: DatabaseExport): Promise<void> => {
  const database = await initDatabase();
  
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(['customers', 'services'], 'readwrite');
    
    // Clear existing data
    const customersStore = transaction.objectStore('customers');
    const servicesStore = transaction.objectStore('services');
    
    customersStore.clear();
    servicesStore.clear();

    // Add imported data
    data.customers.forEach((customer) => {
      customersStore.add(customer);
    });

    data.services.forEach((service) => {
      servicesStore.add(service);
    });

    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(new Error('فشل في استيراد البيانات'));
  });
};

// Statistics
export const getStatistics = async () => {
  const customers = await getCustomers();
  const services = await getServices();

  const totalRevenue = services.reduce((sum, s) => sum + s.price, 0);
  const totalSessions = services.reduce((sum, s) => sum + s.sessions, 0);
  const hairTransplants = services.filter(s => s.serviceType === 'hair_transplant').length;
  const plasmaSessions = services.filter(s => s.serviceType === 'plasma_sessions').length;

  return {
    totalCustomers: customers.length,
    totalServices: services.length,
    totalRevenue,
    totalSessions,
    hairTransplants,
    plasmaSessions,
  };
};
