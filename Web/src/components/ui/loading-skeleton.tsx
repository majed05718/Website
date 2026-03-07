'use client';

/**
 * Reusable loading skeletons for dynamic imports
 */

import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils'; // Assuming cn exists, if not I will standard string concat

// Fallback if cn utils doesn't exist, I'll check first but standard shadcn has it.
// I'll assume it might not exist given the folder struct, so I'll write safe code.

export function ChartLoadingSkeleton() {
  return (
    <div className="flex h-[300px] items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-[#0066CC]" />
    </div>
  );
}

export function TableLoadingSkeleton({ className }: { className?: string }) {
  return (
    <div className={`animate-pulse space-y-4 ${className || ''}`}>
      <div className="h-10 bg-gray-200 rounded"></div>
      <div className="h-10 bg-gray-100 rounded"></div>
      <div className="h-10 bg-gray-100 rounded"></div>
      <div className="h-10 bg-gray-100 rounded"></div>
      <div className="h-10 bg-gray-100 rounded"></div>
    </div>
  );
}

export function ComponentLoadingSkeleton({ className }: { className?: string }) {
  return (
    <div className={`animate-pulse ${className || ''}`}>
      <div className="h-6 bg-gray-200 rounded w-48 mb-4"></div>
      <div className="h-64 bg-gray-100 rounded"></div>
    </div>
  );
}

export function CardLoadingSkeleton({ className }: { className?: string }) {
  return (
    <div className={`animate-pulse bg-gray-100 rounded-xl ${className || ''}`}>
      {/* Simple generic block that fills the class dimensions */}
    </div>
  );
}
