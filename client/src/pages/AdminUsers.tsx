import { useQuery, useMutation } from "@tanstack/react-query";
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import AppSidebar from '@/components/AppSidebar';
import ThemeToggle from '@/components/ThemeToggle';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Search, MoreVertical, CheckCircle, XCircle, Ban } from 'lucide-react';
import { useState } from 'react';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

interface User {
  id: string;
  email: string;
  fullName: string;
  role: string;
  status: string;
  createdAt: string;
  kycStatus: string;
  kycId?: string;
}

export default function AdminUsers() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedKyc, setSelectedKyc] = useState<string | null>(null);
  const [kycAction, setKycAction] = useState<'approve' | 'reject' | null>(null);
  const [adminNotes, setAdminNotes] = useState('');

  const style = {
    '--sidebar-width': '16rem',
    '--sidebar-width-icon': '3rem',
  };

  const { data: users = [], isLoading } = useQuery<User[]>({
    queryKey: ['/api/admin/users'],
  });

  const updateKycMutation = useMutation({
    mutationFn: async ({ kycId, status, notes }: { kycId: string; status: string; notes: string }) => {
      return apiRequest('PATCH', `/api/admin/kyc/${kycId}/status`, { status, adminNotes: notes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      toast({
        title: 'KYC Updated',
        description: `KYC has been ${kycAction === 'approve' ? 'approved' : 'rejected'} successfully.`,
      });
      setSelectedKyc(null);
      setKycAction(null);
      setAdminNotes('');
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to update KYC status. Please try again.',
        variant: 'destructive',
      });
    },
  });

  const suspendUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      return apiRequest('PATCH', `/api/admin/users/${userId}/status`, { status: 'suspended' });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      toast({
        title: 'User Suspended',
        description: 'User account has been suspended successfully.',
      });
    },
  });

  const filteredUsers = users.filter(user =>
    user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const statusColors = {
    active: 'bg-green-500/10 text-green-700 border-green-500/20',
    suspended: 'bg-red-500/10 text-red-700 border-red-500/20',
    pending: 'bg-yellow-500/10 text-yellow-700 border-yellow-500/20',
  };

  const kycColors = {
    approved: 'bg-green-500/10 text-green-700 border-green-500/20',
    pending: 'bg-yellow-500/10 text-yellow-700 border-yellow-500/20',
    rejected: 'bg-red-500/10 text-red-700 border-red-500/20',
    not_submitted: 'bg-gray-500/10 text-gray-700 border-gray-500/20',
  };

  const handleKycAction = (kycId: string, action: 'approve' | 'reject') => {
    setSelectedKyc(kycId);
    setKycAction(action);
  };

  const confirmKycAction = () => {
    if (!selectedKyc || !kycAction) return;
    updateKycMutation.mutate({
      kycId: selectedKyc,
      status: kycAction === 'approve' ? 'approved' : 'rejected',
      notes: adminNotes,
    });
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar role="admin" />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between gap-4 p-4 border-b">
            <div className="flex items-center gap-4">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <div>
                <h1 className="text-2xl font-semibold">User Management</h1>
                <p className="text-sm text-muted-foreground">Manage campaign managers and accounts</p>
              </div>
            </div>
            <ThemeToggle />
          </header>
          <main className="flex-1 overflow-y-auto p-6">
            <div className="max-w-7xl mx-auto space-y-6">
              <Card className="p-6">
                <div className="flex gap-4 mb-6">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search users..."
                      className="pl-10"
                      data-testid="input-search"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>KYC Status</TableHead>
                        <TableHead>Joined</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isLoading ? (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                            Loading users...
                          </TableCell>
                        </TableRow>
                      ) : filteredUsers.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                            No users found
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredUsers.map((user) => (
                          <TableRow key={user.id} data-testid={`row-user-${user.id}`}>
                            <TableCell className="font-medium">{user.fullName}</TableCell>
                            <TableCell className="text-muted-foreground">{user.email}</TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {user.role === 'campaign_manager' ? 'Campaign Manager' : user.role === 'admin' ? 'Admin' : user.role}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge className={statusColors[user.status as keyof typeof statusColors]}>
                                {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge className={kycColors[user.kycStatus as keyof typeof kycColors]}>
                                {user.kycStatus === 'not_submitted' ? 'Not Submitted' : user.kycStatus.charAt(0).toUpperCase() + user.kycStatus.slice(1)}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              {new Date(user.createdAt).toLocaleDateString()}
                            </TableCell>
                            <TableCell>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    data-testid={`button-actions-${user.id}`}
                                  >
                                    <MoreVertical className="w-4 h-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  {user.kycStatus === 'pending' && user.kycId && (
                                    <>
                                      <DropdownMenuItem onClick={() => handleKycAction(user.kycId!, 'approve')}>
                                        <CheckCircle className="w-4 h-4 mr-2" />
                                        Approve KYC
                                      </DropdownMenuItem>
                                      <DropdownMenuItem onClick={() => handleKycAction(user.kycId!, 'reject')}>
                                        <XCircle className="w-4 h-4 mr-2" />
                                        Reject KYC
                                      </DropdownMenuItem>
                                    </>
                                  )}
                                  {user.role !== 'admin' && user.status === 'active' && (
                                    <DropdownMenuItem
                                      onClick={() => suspendUserMutation.mutate(user.id)}
                                      className="text-destructive"
                                    >
                                      <Ban className="w-4 h-4 mr-2" />
                                      Suspend Account
                                    </DropdownMenuItem>
                                  )}
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </Card>
            </div>
          </main>
        </div>
      </div>

      <Dialog open={!!selectedKyc} onOpenChange={() => {
        setSelectedKyc(null);
        setKycAction(null);
        setAdminNotes('');
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {kycAction === 'approve' ? 'Approve' : 'Reject'} KYC Submission
            </DialogTitle>
            <DialogDescription>
              Please add any notes about this decision (optional).
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="admin-notes">Admin Notes</Label>
              <Textarea
                id="admin-notes"
                placeholder="Add notes about your decision..."
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                rows={4}
                data-testid="input-admin-notes"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setSelectedKyc(null);
                setKycAction(null);
                setAdminNotes('');
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={confirmKycAction}
              disabled={updateKycMutation.isPending}
              data-testid="button-confirm-kyc"
            >
              {updateKycMutation.isPending ? 'Processing...' : 'Confirm'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SidebarProvider>
  );
}
