'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { CustomerForm } from '@/components/customers/CustomerForm';
import { getCustomer } from '@/lib/api/customers';
import type { Customer } from '@/types/customer';

export default function EditCustomerPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCustomer = async () => {
      setIsLoading(true);
      try {
        const response = await getCustomer(params.id);
        // API returns the customer object directly, or wrapped in data depending on implementation.
        // Based on controller, it returns the object directly.
        // However, let's allow for both just in case.
        setCustomer('customer' in response ? (response as any).customer : response);
      } catch (error) {
        console.error('Error fetching customer:', error);
        toast.error('حدث خطأ في تحميل بيانات العميل');
        router.push('/dashboard/customers');
      } finally {
        setIsLoading(false);
      }
    };

    fetchCustomer();
  }, [params.id, router]);

  // Show loading while fetching customer data
  if (isLoading) {
    return (
      <div className="p-6">
        <div className="max-w-4xl mx-auto text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">جاري تحميل بيانات العميل...</p>
        </div>
      </div>
    );
  }

  // Only render form when customer data is loaded
  return <CustomerForm customer={customer} />;
}
