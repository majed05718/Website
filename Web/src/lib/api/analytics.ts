import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3031/api';

export interface DashboardData {
  propertiesByStatus: { status: string; count: number }[];
  activeContracts: number;
  monthlyRevenue: number;
  pendingPayments: number;
  outstandingBalance: number;
  maintenanceByStatus: { status: string; count: number }[];
  recentMaintenance: any[];
}

export interface FinancialsData {
  data: any[];
  trends: {
    revenue: number[];
    expenses: number[];
    profit: number[];
    periods: string[];
  };
}

export interface KPIData {
  data: {
    name: string;
    current: number;
    target: number;
    period: string;
  }[];
}

class AnalyticsAPI {
  private getHeaders() {
    const token = localStorage.getItem('auth_token');
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  }

  async getDashboard(): Promise<DashboardData> {
    const response = await axios.get(`${API_URL}/analytics/dashboard`, {
      headers: this.getHeaders(),
    });
    return response.data;
  }

  async getPropertiesBreakdown(): Promise<any> {
    const response = await axios.get(`${API_URL}/analytics/properties`, {
      headers: this.getHeaders(),
    });
    return response.data;
  }

  async getFinancials(period?: string): Promise<FinancialsData> {
    const response = await axios.get(`${API_URL}/analytics/financials`, {
      headers: this.getHeaders(),
      params: { report_period: period },
    });
    return response.data;
  }

  async getKPIs(): Promise<KPIData> {
    const response = await axios.get(`${API_URL}/analytics/kpis`, {
      headers: this.getHeaders(),
    });
    return response.data;
  }

  async getStaffPerformance(phone?: string, period?: string): Promise<any> {
    const response = await axios.get(`${API_URL}/analytics/staff-performance`, {
      headers: this.getHeaders(),
      params: { staff_phone: phone, report_period: period },
    });
    return response.data;
  }

  async exportFinancials(period?: string): Promise<void> {
    const response = await axios.get(`${API_URL}/analytics/export`, {
      headers: this.getHeaders(),
      params: { report_period: period },
    });

    // Handle CSV download
    const csvContent = response.data.csv;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `financial_report_${period || 'all'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  async getUserPreferences(): Promise<any> {
    const response = await axios.get(`${API_URL}/user-preferences`, {
      headers: this.getHeaders(),
    });
    return response.data;
  }

  async updateUserPreferences(preferences: any): Promise<any> {
    const response = await axios.put(`${API_URL}/user-preferences`, preferences, {
      headers: this.getHeaders(),
    });
    return response.data;
  }
}

export const analyticsApi = new AnalyticsAPI();
