import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';

interface CacheEntry { data: any; expiresAt: number }

@Injectable()
export class AnalyticsService {
  private cache = new Map<string, CacheEntry>();

  constructor(
    private readonly supabaseService: SupabaseService,
  ) { }

  private getCache<T>(key: string): T | null {
    const it = this.cache.get(key);
    if (!it) return null;
    if (it.expiresAt < Date.now()) { this.cache.delete(key); return null; }
    return it.data as T;
  }
  private setCache(key: string, data: any, ms: number) { this.cache.set(key, { data, expiresAt: Date.now() + ms }); }

  async dashboard(officeId: string) {
    const key = `dash:${officeId}`;
    const cached = this.getCache<any>(key);
    if (cached) return cached;

    const supabase = this.supabaseService.getClient();

    // Parallel fetch for speed
    const [propsRes, contractsRes, paymentsRes, maintenanceRes] = await Promise.all([
      supabase.from('properties').select('status, price, type, city').eq('office_id', officeId),
      supabase.from('rental_contracts').select('status').eq('office_id', officeId),
      supabase.from('rental_payments').select('amount, amount_paid, status, valid_from').eq('office_id', officeId),
      supabase.from('maintenance_requests').select('status, created_at, priority, title').eq('office_id', officeId).order('created_at', { ascending: false }).limit(10),
    ]);

    // 1. Properties Stats
    const properties = propsRes.data || [];
    const propertiesByStatus = this.aggregateCount(properties, 'status');
    const availableProps = properties.filter(p => p.status === 'available').length;
    const occupancyRate = properties.length ? ((properties.length - availableProps) / properties.length) * 100 : 0;

    // 2. Contracts Stats
    const contracts = contractsRes.data || [];
    const activeContracts = contracts.filter(c => c.status === 'active').length;

    // 3. Financial Stats
    const payments = paymentsRes.data || [];
    const monthlyRevenue = payments
      .filter(p => p.status === 'paid' && this.isCurrentMonth(p.valid_from))
      .reduce((sum, p) => sum + Number(p.amount_paid || 0), 0);

    const pendingPaymentsCount = payments.filter(p => p.status === 'pending').length;
    const outstandingBalance = payments
      .filter(p => p.status === 'pending')
      .reduce((sum, p) => sum + Number(p.amount || 0), 0);

    // 4. Maintenance Stats
    const maintenanceRequests = maintenanceRes.data || [];
    // Need full list for stats, limit was for recent list
    const { data: allMnt } = await supabase.from('maintenance_requests').select('status').eq('office_id', officeId);
    const maintenanceByStatus = this.aggregateCount(allMnt || [], 'status');

    const data = {
      propertiesByStatus: Object.entries(propertiesByStatus).map(([status, count]) => ({ status, count })),
      activeContracts,
      monthlyRevenue,
      pendingPayments: pendingPaymentsCount,
      maintenanceByStatus: Object.entries(maintenanceByStatus).map(([status, count]) => ({ status, count })),
      recentMaintenance: maintenanceRequests,
      outstandingBalance,
      occupancyRate: Math.round(occupancyRate),
      totalProperties: properties.length
    };

    this.setCache(key, data, 5 * 60 * 1000);
    return data;
  }

  async dashboardAggregated() {
    const key = 'dash:system_admin';
    const cached = this.getCache<any>(key);
    if (cached) return cached;

    const supabase = this.supabaseService.getClient();

    const [propsRes, contractsRes, paymentsRes, maintenanceRes] = await Promise.all([
      supabase.from('properties').select('status'),
      supabase.from('rental_contracts').select('status'),
      supabase.from('rental_payments').select('amount_paid, amount, status, valid_from'),
      supabase.from('maintenance_requests').select('*').limit(10),
    ]);

    const propertiesByStatus = this.aggregateCount(propsRes.data || [], 'status');
    const activeContracts = (contractsRes.data || []).filter(c => c.status === 'active').length;
    const monthlyRevenue = (paymentsRes.data || [])
      .filter(p => p.status === 'paid' && this.isCurrentMonth(p.valid_from))
      .reduce((sum, p) => sum + Number(p.amount_paid || 0), 0);

    const data = {
      propertiesByStatus: Object.entries(propertiesByStatus).map(([status, count]) => ({ status, count })),
      activeContracts,
      monthlyRevenue,
      pendingPayments: (paymentsRes.data || []).filter(p => p.status === 'pending').length,
      recentMaintenance: maintenanceRes.data || [],
    };

    this.setCache(key, data, 5 * 60 * 1000);
    return data;
  }

  async propertiesBreakdown(officeId: string) {
    const supabase = this.supabaseService.getClient();
    const { data: properties } = await supabase
      .from('properties')
      .select('status, type, city, price')
      .eq('office_id', officeId);

    const props = properties || [];

    const byType = this.aggregateCount(props, 'type');
    const byStatus = this.aggregateCount(props, 'status');
    const byCity = this.aggregateCount(props, 'city');

    const totalPrice = props.reduce((sum, p) => sum + Number(p.price || 0), 0);
    const avgPrice = props.length ? totalPrice / props.length : 0;

    const available = props.filter(p => p.status === 'available').length;
    const occupancyRate = props.length ? (1 - available / props.length) : 0;

    return {
      byType: Object.entries(byType).map(([type, count]) => ({ type, count })),
      byStatus: Object.entries(byStatus).map(([status, count]) => ({ status, count })),
      byCity: Object.entries(byCity).map(([city, count]) => ({ city, count })),
      avgPrice: Math.round(avgPrice),
      totalPrice,
      occupancyRate
    };
  }

  async financials(officeId: string, reportPeriod?: string) {
    const supabase = this.supabaseService.getClient();

    // Fetch last 12 months payments
    const { data: payments } = await supabase
      .from('rental_payments')
      .select('amount_paid, paid_at, status')
      .eq('office_id', officeId)
      .eq('status', 'paid')
      .order('paid_at', { ascending: true });

    // Calculate trends (Revenue by Month)
    const revenueByMonth = new Map<string, number>();
    (payments || []).forEach(p => {
      if (!p.paid_at) return;
      const month = p.paid_at.substring(0, 7); // YYYY-MM
      const amount = Number(p.amount_paid || 0);
      revenueByMonth.set(month, (revenueByMonth.get(month) || 0) + amount);
    });

    // Fill missing months for last 12 months
    const trends = {
      periods: [] as string[],
      revenue: [] as number[],
      expenses: [] as number[], // Placeholder for now
      profit: [] as number[],   // Placeholder
    };

    const today = new Date();
    for (let i = 11; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const m = d.toISOString().substring(0, 7);
      trends.periods.push(m);
      const rev = revenueByMonth.get(m) || 0;
      trends.revenue.push(rev);
      trends.expenses.push(rev * 0.1); // Estimated 10% expenses for demo
      trends.profit.push(rev * 0.9);
    }

    return { trends, data: [] }; // Detailed rows can be implemented if table exists
  }

  async kpis(officeId: string) {
    // Implement standard KPIs via aggregation
    const dashboard = await this.dashboard(officeId);
    return {
      data: [
        { name: 'Occupancy Rate', current: dashboard.occupancyRate, target: 90, period: 'Current' },
        { name: 'Revenue', current: dashboard.monthlyRevenue, target: 50000, period: 'Month' },
        { name: 'Active Contracts', current: dashboard.activeContracts, target: 20, period: 'Current' },
      ]
    };
  }

  async staffPerformance(officeId: string, staffPhone?: string, reportPeriod?: string) {
    // Placeholder: Need 'staff' linking in payments/contracts to aggregate accurately
    // Returning empty safe array
    return { data: [] };
  }

  async exportFinancials(officeId: string, reportPeriod?: string) {
    const { trends } = await this.financials(officeId, reportPeriod);

    const header = ['Period', 'Revenue (SAR)', 'Expenses (SAR)', 'Profit (SAR)'];
    const rows = trends.periods.map((p, i) => [
      p,
      trends.revenue[i],
      trends.expenses[i],
      trends.profit[i]
    ]);

    return [header.join(','), ...rows.map(r => r.join(','))].join('\n');
  }

  // --- Helpers ---

  private aggregateCount(items: any[], key: string): Record<string, number> {
    return items.reduce((acc, item) => {
      const val = item[key] || 'unknown';
      acc[val] = (acc[val] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }

  private isCurrentMonth(dateStr?: string): boolean {
    if (!dateStr) return false;
    const date = new Date(dateStr);
    const now = new Date();
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  }
}
