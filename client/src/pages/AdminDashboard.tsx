import { useQuery } from "@tanstack/react-query";
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import AppSidebar from '@/components/AppSidebar';
import ThemeToggle from '@/components/ThemeToggle';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, Users, Flag, AlertCircle, Briefcase, CheckCircle, TrendingUp, Clock } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';

interface AdminStats {
  totalUsers: number;
  totalCampaigns: number;
  activeCampaigns: number;
  totalDonations: string;
  donationCount: number;
  pendingKycs: number;
  pendingCampaigns: number;
  pendingWithdrawals: number;
}

export default function AdminDashboard() {
  const style = {
    '--sidebar-width': '16rem',
    '--sidebar-width-icon': '3rem',
  };

  const { data: stats, isLoading } = useQuery<AdminStats>({
    queryKey: ['/api/admin/stats'],
  });

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar role="admin" />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between gap-4 p-4 border-b">
            <div className="flex items-center gap-4">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <div>
                <h1 className="text-2xl font-semibold" data-testid="heading-dashboard">Admin Dashboard</h1>
                <p className="text-sm text-muted-foreground">System overview and management</p>
              </div>
            </div>
            <ThemeToggle />
          </header>
          <main className="flex-1 overflow-y-auto p-6">
            <div className="max-w-7xl mx-auto space-y-6">
              {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[...Array(8)].map((_, i) => (
                    <Card key={i}>
                      <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-4 w-4" />
                      </CardHeader>
                      <CardContent>
                        <Skeleton className="h-8 w-16 mb-2" />
                        <Skeleton className="h-3 w-32" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <Card data-testid="card-total-users">
                      <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold" data-testid="text-total-users">
                          {stats?.totalUsers || 0}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Registered campaign managers
                        </p>
                      </CardContent>
                    </Card>

                    <Card data-testid="card-total-campaigns">
                      <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Campaigns</CardTitle>
                        <Briefcase className="h-4 w-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold" data-testid="text-total-campaigns">
                          {stats?.totalCampaigns || 0}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {stats?.activeCampaigns || 0} active
                        </p>
                      </CardContent>
                    </Card>

                    <Card data-testid="card-total-donations">
                      <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Donations</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold" data-testid="text-total-donations">
                          ${stats?.totalDonations || '0.00'}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {stats?.donationCount || 0} contributions
                        </p>
                      </CardContent>
                    </Card>

                    <Card data-testid="card-active-campaigns">
                      <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Active Campaigns</CardTitle>
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold" data-testid="text-active-campaigns">
                          {stats?.activeCampaigns || 0}
                        </div>
                        <p className="text-xs text-muted-foreground">Currently running</p>
                      </CardContent>
                    </Card>

                    <Card data-testid="card-pending-kycs">
                      <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Pending KYCs</CardTitle>
                        <AlertCircle className="h-4 w-4 text-orange-500" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold" data-testid="text-pending-kycs">
                          {stats?.pendingKycs || 0}
                        </div>
                        <p className="text-xs text-muted-foreground">Awaiting verification</p>
                      </CardContent>
                    </Card>

                    <Card data-testid="card-pending-campaigns">
                      <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Pending Campaigns</CardTitle>
                        <Clock className="h-4 w-4 text-orange-500" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold" data-testid="text-pending-campaigns">
                          {stats?.pendingCampaigns || 0}
                        </div>
                        <p className="text-xs text-muted-foreground">Awaiting approval</p>
                      </CardContent>
                    </Card>

                    <Card data-testid="card-pending-withdrawals">
                      <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Pending Withdrawals</CardTitle>
                        <TrendingUp className="h-4 w-4 text-orange-500" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold" data-testid="text-pending-withdrawals">
                          {stats?.pendingWithdrawals || 0}
                        </div>
                        <p className="text-xs text-muted-foreground">Awaiting processing</p>
                      </CardContent>
                    </Card>

                    <Card data-testid="card-avg-donation">
                      <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Average Donation</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold" data-testid="text-avg-donation">
                          $
                          {stats?.donationCount && parseFloat(stats.totalDonations) > 0
                            ? (parseFloat(stats.totalDonations) / stats.donationCount).toFixed(2)
                            : '0.00'}
                        </div>
                        <p className="text-xs text-muted-foreground">Per contribution</p>
                      </CardContent>
                    </Card>
                  </div>

                  <Card className="p-6">
                    <h3 className="text-lg font-semibold mb-4">Pending Actions</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 border rounded-lg hover-elevate">
                        <div>
                          <p className="font-medium">KYC Reviews</p>
                          <p className="text-sm text-muted-foreground">
                            {stats?.pendingKycs || 0} pending approval
                          </p>
                        </div>
                        <Badge className="bg-yellow-500/10 text-yellow-700 border-yellow-500/20">
                          {stats?.pendingKycs || 0}
                        </Badge>
                      </div>

                      <div className="flex items-center justify-between p-4 border rounded-lg hover-elevate">
                        <div>
                          <p className="font-medium">Campaign Approvals</p>
                          <p className="text-sm text-muted-foreground">
                            {stats?.pendingCampaigns || 0} awaiting review
                          </p>
                        </div>
                        <Badge className="bg-yellow-500/10 text-yellow-700 border-yellow-500/20">
                          {stats?.pendingCampaigns || 0}
                        </Badge>
                      </div>

                      <div className="flex items-center justify-between p-4 border rounded-lg hover-elevate">
                        <div>
                          <p className="font-medium">Withdrawal Requests</p>
                          <p className="text-sm text-muted-foreground">
                            {stats?.pendingWithdrawals || 0} pending approval
                          </p>
                        </div>
                        <Badge className="bg-yellow-500/10 text-yellow-700 border-yellow-500/20">
                          {stats?.pendingWithdrawals || 0}
                        </Badge>
                      </div>
                    </div>
                  </Card>
                </>
              )}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
