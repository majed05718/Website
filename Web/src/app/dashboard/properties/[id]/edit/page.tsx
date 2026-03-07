'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PropertyForm } from '@/components/properties/PropertyForm';
import { propertiesApi } from '@/lib/api/properties';

export default function EditPropertyPage() {
    const params = useParams();
    const router = useRouter();
    const [property, setProperty] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProperty = async () => {
            try {
                const data = await propertiesApi.getPropertyById(params.id as string);
                setProperty(data);
            } catch (error) {
                console.error('Failed to load property:', error);
            } finally {
                setLoading(false);
            }
        };

        if (params.id) {
            fetchProperty();
        }
    }, [params.id]);

    if (loading) {
        return <div className="p-8 text-center">جاري التحميل...</div>;
    }

    if (!property) {
        return (
            <div className="p-8 text-center">
                <p className="text-red-500 mb-4">لم يتم العثور على العقار</p>
                <Button onClick={() => router.back()}>
                    <ArrowRight className="ml-2 h-4 w-4" />
                    العودة
                </Button>
            </div>
        );
    }

    return (
        <div className="container mx-auto py-8">
            <PropertyForm property={property} />
        </div>
    );
}
