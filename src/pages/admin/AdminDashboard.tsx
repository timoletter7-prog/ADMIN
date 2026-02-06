import { useState, useEffect } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Gift, Users, Activity, AlertTriangle, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Giftcard, User, UserPurchase, Purchase, Event, RecentSupporter, OnlinePlayer } from '@/lib/supabase';

interface BackendTestResponse {
  success: boolean;
  message: string;
  timestamp: string;
  tests: any[];
  summary: {
    total_tests: number;
    passed: number;
    failed: number;
    skipped: number;
    health_score: string;
    overall_status: string;
  };
  status: string;
}

interface DashboardStats {
  totalGiftCards: number;
  activeGiftCards: number;
  totalUsers: number;
  pendingPayments: number;
  systemHealth: string;
  activeAlerts: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalGiftCards: 0,
    activeGiftCards: 0,
    totalUsers: 0,
    pendingPayments: 0,
    systemHealth: 'Loading...',
    activeAlerts: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [systemMetrics, setSystemMetrics] = useState<any>(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch data from Supabase
      const [
        giftcardsRes,
        usersRes,
        userPurchasesRes,
        purchasesRes,
        eventsRes,
        recentSupportersRes,
        onlinePlayersRes
      ] = await Promise.all([
        supabase.from('giftcard').select('*'),
        supabase.from('users').select('*'),
        supabase.from('user_purchases').select('*'),
        supabase.from('purchases').select('*'),
        supabase.from('event_create').select('*'),
        supabase.from('recent_supporters').select('*'),
        supabase.from('online_players').select('*')
      ]);

      if (giftcardsRes.error) throw giftcardsRes.error;
      if (usersRes.error) throw usersRes.error;
      if (userPurchasesRes.error) throw userPurchasesRes.error;
      if (purchasesRes.error) throw purchasesRes.error;
      if (eventsRes.error) throw eventsRes.error;
      if (recentSupportersRes.error) throw recentSupportersRes.error;
      if (onlinePlayersRes.error) throw onlinePlayersRes.error;

      const giftcards: Giftcard[] = giftcardsRes.data || [];
      const users: User[] = usersRes.data || [];
      const userPurchases: UserPurchase[] = userPurchasesRes.data || [];
      const purchases: Purchase[] = purchasesRes.data || [];
      const events: Event[] = eventsRes.data || [];
      const recentSupporters: RecentSupporter[] = recentSupportersRes.data || [];
      const onlinePlayers: OnlinePlayer[] = onlinePlayersRes.data || [];

      // Calculate stats
      const totalGiftCards = giftcards.length;
      const activeGiftCards = giftcards.filter(gc => !gc.used).length;
      const totalUsers = users.length;
      const totalRevenue = userPurchases.reduce((sum, up) => sum + parseFloat(up.price), 0);
      const pendingPayments = purchases.filter(p => !p.executed).length;

      // Fetch backend health
      let systemHealth = 'Unknown';
      let activeAlerts = 0;
      try {
        const backendRes = await fetch('https://deltamc.nl/api/tebex-status');
        if (backendRes.ok) {
          const backendData = await backendRes.json();
          systemHealth = backendData.success ? 'Good' : 'Issues Detected';
          activeAlerts = backendData.success ? 0 : 1;
          setSystemMetrics(backendData);
        }
      } catch (backendError) {
        console.error('Failed to fetch backend health:', backendError);
        systemHealth = 'Backend Unreachable';
        activeAlerts = 1;
      }

      // Build recent activity from recent supporters
      const activity = recentSupporters.slice(0, 10).map(supporter => ({
        type: 'purchase',
        title: `${supporter.name} purchased ${supporter.item}`,
        timestamp: new Date(supporter.created_at),
        color: 'bg-green-500'
      }));

      setStats({
        totalGiftCards,
        activeGiftCards,
        totalUsers,
        pendingPayments,
        systemHealth,
        activeAlerts,
      });

      setRecentActivity(activity);

    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError(err instanceof Error ? err.message : 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">Loading dashboard data...</span>
        </div>
      </AdminLayout>
    );
  }

  if (error) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <AlertTriangle className="h-8 w-8 text-red-500 mx-auto mb-2" />
            <p className="text-red-600">Error loading dashboard: {error}</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Admin Dashboard">
      <div className="space-y-6">

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Gift Cards</CardTitle>
              <Gift className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalGiftCards}</div>
              <p className="text-xs text-muted-foreground">
                {stats.activeGiftCards} active
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalUsers}</div>
              <p className="text-xs text-muted-foreground">
                Registered players
              </p>
            </CardContent>
          </Card>
        </div>

        {/* System Status */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                System Health
              </CardTitle>
              <CardDescription>Current system status and metrics</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {systemMetrics ? (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Tebex API Connectivity</span>
                    <Badge
                      variant="secondary"
                      className={
                        systemMetrics.success
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }
                    >
                      {systemMetrics.success ? 'PASS' : 'FAIL'}
                    </Badge>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Health Score: {systemMetrics.health_score}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Mode: {systemMetrics.mode}
                  </div>
                </>
              ) : (
                <div className="text-center py-4 text-gray-500">
                  Backend health data not available
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Active Alerts ({stats.activeAlerts})
              </CardTitle>
              <CardDescription>Issues requiring attention</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {stats.activeAlerts > 0 ? (
                systemMetrics && !systemMetrics.success ? (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-red-600" />
                      <span className="text-sm font-medium text-red-800">Tebex API Connectivity Failed</span>
                    </div>
                    <p className="text-xs text-red-700 mt-1">
                      {systemMetrics.message || 'API connectivity test failed'}
                    </p>
                  </div>
                ) : (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-red-600" />
                      <span className="text-sm font-medium text-red-800">Backend Unreachable</span>
                    </div>
                    <p className="text-xs text-red-700 mt-1">
                      Unable to fetch backend health data
                    </p>
                  </div>
                )
              ) : (
                <div className="text-center py-8 text-gray-500">
                  No active alerts
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="text-white">Recent Activity</CardTitle>
            <CardDescription className="text-gray-400">Latest purchases and supporter activities</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.length > 0 ? (
                recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                    <div className={`w-2 h-2 ${activity.color} rounded-full`}></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-black">{activity.title}</p>
                      <p className="text-xs text-black">Purchase completed</p>
                    </div>
                    <span className="text-xs text-black">
                      {activity.timestamp.toLocaleString()}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-black">
                  No recent activity to display
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
