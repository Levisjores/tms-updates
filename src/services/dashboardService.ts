import api from './api';

export interface DashboardStats {
  today_travels: number;
  active_reservations: number;
  pending_handling: number;
  revenue_today: number;
}

export interface DetailedStats {
  today: {
    revenue: number;
    reservations: number;
    handling: number;
    travels: number;
  };
  month: {
    revenue: number;
    reservations: number;
    handling: number;
    travels: number;
  };
}

class DashboardService {
  /**
   * Récupérer les statistiques du dashboard
   */
  async getStats(): Promise<DashboardStats> {
    try {
      const response = await api.get('/dashboard/stats');
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des statistiques:', error);
      throw error;
    }
  }

  /**
   * Récupérer les statistiques détaillées
   */
  async getDetailedStats(): Promise<DetailedStats> {
    try {
      const response = await api.get('/dashboard/detailed-stats');
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des statistiques détaillées:', error);
      throw error;
    }
  }
}

// Export d'une instance unique du service
export const dashboardService = new DashboardService();
export default dashboardService;









