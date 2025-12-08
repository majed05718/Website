'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart, MapPin, DollarSign, Home, Trash2 } from 'lucide-react';

export default function FavoritesPage() {
    const [favorites, setFavorites] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // TODO: Fetch favorites from API
        // For now, showing placeholder
        setFavorites([]);
        setLoading(false);
    }, []);

    const removeFavorite = (id: string) => {
        setFavorites(favorites.filter(f => f.id !== id));
    };

    if (loading) {
        return <div className="flex items-center justify-center h-96">Loading...</div>;
    }

    return (
        <div className="container mx-auto p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">المفضلة</h1>
                    <p className="text-muted-foreground mt-2">
                        العقارات التي أضفتها إلى المفضلة
                    </p>
                </div>
                <Badge variant="secondary">{favorites.length} عقار</Badge>
            </div>

            {favorites.length === 0 ? (
                <Card className="border-dashed">
                    <CardContent className="flex flex-col items-center justify-center h-96 space-y-4">
                        <Heart className="h-16 w-16 text-muted-foreground" />
                        <div className="text-center">
                            <h3 className="text-lg font-semibold">لا توجد عقارات مفضلة</h3>
                            <p className="text-sm text-muted-foreground mt-2">
                                ابدأ بإضافة عقارات إلى المفضلة لسهولة الوصول إليها لاحقاً
                            </p>
                        </div>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {favorites.map((property) => (
                        <Card key={property.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                            <CardHeader className="p-0">
                                <div className="relative h-48 bg-muted">
                                    {property.image && (
                                        <img src={property.image} alt={property.title} className="w-full h-full object-cover" />
                                    )}
                                    <Button
                                        size="icon"
                                        variant="destructive"
                                        className="absolute top-2 right-2"
                                        onClick={() => removeFavorite(property.id)}
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </CardHeader>
                            <CardContent className="p-4">
                                <CardTitle className="text-lg mb-2">{property.title}</CardTitle>
                                <CardDescription className="space-y-2">
                                    <div className="flex items-center gap-2 text-sm">
                                        <MapPin className="h-4 w-4" />
                                        {property.location}
                                    </div>
                                    <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                                        <DollarSign className="h-4 w-4" />
                                        {property.price?.toLocaleString('ar-SA')} ريال
                                    </div>
                                    <div className="flex items-center gap-2 text-sm">
                                        <Home className="h-4 w-4" />
                                        {property.type}
                                    </div>
                                </CardDescription>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
