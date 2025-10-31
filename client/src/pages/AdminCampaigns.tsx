import { useQuery, useMutation } from "@tanstack/react-query";
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import AppSidebar from '@/components/AppSidebar';
import ThemeToggle from '@/components/ThemeToggle';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, CheckCircle, XCircle, Eye } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useState } from 'react';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

interface Campaign {
  id: string;
  title: string;
  description: string;
  goalAmount: string;
  currentAmount: string;
  category: string;
  imageUrl: string | null;
  status: string;
  managerEmail: string;
  managerName: string;
  managerKycStatus: string;
  donorCount: number;
  withdrawalCount: number;
  createdAt: string;
}

export default function AdminCampaigns() {
  const { toast } = useToast();
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const style = {
    '--sidebar-width': '16rem',
    '--sidebar-width-icon': '3rem',
  };

  const { data: campaigns = [], isLoading } = useQuery<Campaign[]>({
    queryKey: ['/api/admin/campaigns'],
  });

  const updateCampaignMutation = useMutation({
    mutationFn: async ({ id, status, notes }: { id: string; status: string; notes: string }) => {
      return apiRequest('PATCH', `/api/admin/campaigns/${id}/status`, { status, adminNotes: notes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/campaigns'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      toast({
        title: 'Campaign Updated',
        description: 'Campaign status has been updated successfully.',
      });
      setSelectedCampaign(null);
      setAdminNotes('');
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to update campaign status. Please try again.',
        variant: 'destructive',
      });
    },
  });

  const statusColors = {
    approved: 'bg-green-500/10 text-green-700 border-green-500/20',
    pending: 'bg-yellow-500/10 text-yellow-700 border-yellow-500/20',
    paused: 'bg-gray-500/10 text-gray-700 border-gray-500/20',
    rejected: 'bg-red-500/10 text-red-700 border-red-500/20',
    deleted: 'bg-red-500/10 text-red-700 border-red-500/20',
  };

  const handleApprove = () => {
    if (!selectedCampaign) return;
    updateCampaignMutation.mutate({
      id: selectedCampaign.id,
      status: 'approved',
      notes: adminNotes,
    });
  };

  const handleReject = () => {
    if (!selectedCampaign) return;
    updateCampaignMutation.mutate({
      id: selectedCampaign.id,
      status: 'rejected',
      notes: adminNotes,
    });
  };

  const filteredCampaigns = campaigns.filter(campaign =>
    campaign.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    campaign.managerName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar role="admin" />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between gap-4 p-4 border-b">
            <div className="flex items-center gap-4">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <div>
                <h1 className="text-2xl font-semibold">Campaign Oversight</h1>
                <p className="text-sm text-muted-foreground">Review and approve campaigns</p>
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
                      placeholder="Search campaigns..."
                      className="pl-10"
                      data-testid="input-search"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  {isLoading ? (
                    <div className="text-center py-8 text-muted-foreground">
                      Loading campaigns...
                    </div>
                  ) : filteredCampaigns.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      No campaigns found
                    </div>
                  ) : (
                    filteredCampaigns.map((campaign) => (
                      <Card key={campaign.id} className="p-6" data-testid={`card-campaign-${campaign.id}`}>
                        <div className="flex flex-col md:flex-row gap-6">
                          {campaign.imageUrl && (
                            <img
                              src={campaign.imageUrl}
                              alt={campaign.title}
                              className="w-full md:w-32 h-32 object-cover rounded-lg"
                            />
                          )}
                          <div className="flex-1 space-y-3">
                            <div className="flex items-start justify-between gap-4 flex-wrap">
                              <div>
                                <h3 className="text-lg font-semibold">{campaign.title}</h3>
                                <p className="text-sm text-muted-foreground">
                                  Created by {campaign.managerName}
                                </p>
                              </div>
                              <Badge className={statusColors[campaign.status as keyof typeof statusColors]}>
                                {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
                              </Badge>
                            </div>

                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {campaign.description}
                            </p>

                            <div className="flex flex-wrap items-center gap-4 text-sm">
                              <span>
                                <span className="font-medium">Goal:</span> ${parseFloat(campaign.goalAmount).toLocaleString()}
                              </span>
                              <span>
                                <span className="font-medium">Raised:</span> ${parseFloat(campaign.currentAmount).toLocaleString()}
                              </span>
                              <span>
                                <span className="font-medium">Donors:</span> {campaign.donorCount}
                              </span>
                              <Badge variant="outline">{campaign.category}</Badge>
                              <Badge variant="outline">
                                KYC: {campaign.managerKycStatus}
                              </Badge>
                            </div>

                            <div className="flex gap-2 pt-2">
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setSelectedCampaign(campaign)}
                                    data-testid={`button-review-${campaign.id}`}
                                  >
                                    <Eye className="w-4 h-4 mr-1" />
                                    Review
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-2xl">
                                  <DialogHeader>
                                    <DialogTitle>Review Campaign</DialogTitle>
                                    <DialogDescription>
                                      Review campaign details and KYC information before approval
                                    </DialogDescription>
                                  </DialogHeader>
                                  <div className="space-y-4">
                                    <div>
                                      <h4 className="font-semibold mb-2">Campaign Details</h4>
                                      <div className="space-y-2 text-sm">
                                        <p><span className="font-medium">Title:</span> {selectedCampaign?.title}</p>
                                        <p><span className="font-medium">Manager:</span> {selectedCampaign?.managerName} ({selectedCampaign?.managerEmail})</p>
                                        <p><span className="font-medium">Category:</span> {selectedCampaign?.category}</p>
                                        <p><span className="font-medium">Goal:</span> ${selectedCampaign?.goalAmount && parseFloat(selectedCampaign.goalAmount).toLocaleString()}</p>
                                        <p><span className="font-medium">Manager KYC:</span> {selectedCampaign?.managerKycStatus}</p>
                                        <p><span className="font-medium">Description:</span> {selectedCampaign?.description}</p>
                                      </div>
                                    </div>

                                    <div>
                                      <Label htmlFor="notes">Admin Notes (Internal)</Label>
                                      <Textarea
                                        id="notes"
                                        placeholder="Add notes about this review..."
                                        value={adminNotes}
                                        onChange={(e) => setAdminNotes(e.target.value)}
                                        rows={3}
                                        data-testid="input-notes"
                                      />
                                    </div>
                                  </div>
                                  <DialogFooter>
                                    <Button
                                      variant="outline"
                                      onClick={handleReject}
                                      disabled={updateCampaignMutation.isPending}
                                      data-testid="button-reject"
                                    >
                                      <XCircle className="w-4 h-4 mr-2" />
                                      Reject
                                    </Button>
                                    <Button
                                      onClick={handleApprove}
                                      disabled={updateCampaignMutation.isPending}
                                      data-testid="button-approve"
                                    >
                                      <CheckCircle className="w-4 h-4 mr-2" />
                                      {updateCampaignMutation.isPending ? 'Processing...' : 'Approve'}
                                    </Button>
                                  </DialogFooter>
                                </DialogContent>
                              </Dialog>
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))
                  )}
                </div>
              </Card>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
