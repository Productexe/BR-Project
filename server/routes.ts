import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertWithdrawalSchema } from "@shared/schema";
import { z } from "zod";

interface AuthRequest extends Request {
  user?: { id: string; role: string };
}

const isAdmin = (req: AuthRequest, res: Response): boolean => {
  if (!req.user || req.user.role !== "admin") {
    res.status(403).json({ message: "Admin access required" });
    return false;
  }
  return true;
};

export async function registerRoutes(app: Express): Promise<Server> {
  app.use((req: AuthRequest, _res, next) => {
    const mockUser = req.headers["x-user-id"]
      ? { id: req.headers["x-user-id"] as string, role: req.headers["x-user-role"] as string || "campaign_manager" }
      : undefined;
    req.user = mockUser;
    next();
  });

  app.get("/api/admin/stats", async (req: AuthRequest, res: Response) => {
    if (!isAdmin(req, res)) return;

    try {
      const users = await storage.getAllUsers();
      const campaigns = await storage.getAllCampaigns();
      const donations = await storage.getAllDonations();
      const kycs = await storage.getAllKycSubmissions();
      const withdrawals = await storage.getAllWithdrawals();

      const totalDonations = donations.reduce(
        (sum, d) => sum + parseFloat(d.amount),
        0
      );
      const pendingKycs = kycs.filter((k) => k.status === "pending").length;
      const pendingCampaigns = campaigns.filter(
        (c) => c.status === "pending"
      ).length;
      const pendingWithdrawals = withdrawals.filter(
        (w) => w.status === "pending"
      ).length;
      const activeCampaigns = campaigns.filter(
        (c) => c.status === "approved"
      ).length;

      res.json({
        totalUsers: users.length,
        totalCampaigns: campaigns.length,
        activeCampaigns,
        totalDonations: totalDonations.toFixed(2),
        donationCount: donations.length,
        pendingKycs,
        pendingCampaigns,
        pendingWithdrawals,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/users", async (req: AuthRequest, res: Response) => {
    if (!isAdmin(req, res)) return;

    try {
      const users = await storage.getAllUsers();
      const usersWithKyc = await Promise.all(
        users.map(async (user) => {
          const kyc = await storage.getKycByUserId(user.id);
          return {
            ...user,
            password: undefined,
            kycStatus: kyc?.status || "not_submitted",
            kycId: kyc?.id,
          };
        })
      );

      res.json(usersWithKyc);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.patch(
    "/api/admin/users/:id/status",
    async (req: AuthRequest, res: Response) => {
      if (!isAdmin(req, res)) return;

      try {
        const { id } = req.params;
        const { status } = req.body;

        if (!["active", "suspended"].includes(status)) {
          return res.status(400).json({ message: "Invalid status" });
        }

        await storage.updateUserStatus(id, status);
        res.json({ message: "User status updated" });
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    }
  );

  app.delete(
    "/api/admin/users/:id",
    async (req: AuthRequest, res: Response) => {
      if (!isAdmin(req, res)) return;

      try {
        const { id } = req.params;
        await storage.deleteUser(id);
        res.json({ message: "User deleted" });
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    }
  );

  app.get("/api/admin/kyc", async (req: AuthRequest, res: Response) => {
    if (!isAdmin(req, res)) return;

    try {
      const kycs = await storage.getAllKycSubmissions();
      const kycsWithUser = await Promise.all(
        kycs.map(async (kyc) => {
          const user = await storage.getUser(kyc.userId);
          return {
            ...kyc,
            userEmail: user?.email,
            userName: user?.fullName,
          };
        })
      );

      res.json(kycsWithUser);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.patch(
    "/api/admin/kyc/:id/status",
    async (req: AuthRequest, res: Response) => {
      if (!isAdmin(req, res)) return;

      try {
        const { id } = req.params;
        const { status, adminNotes } = req.body;

        if (!["approved", "rejected"].includes(status)) {
          return res.status(400).json({ message: "Invalid status" });
        }

        await storage.updateKycStatus(id, status, adminNotes);
        res.json({ message: "KYC status updated" });
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    }
  );

  app.get("/api/admin/campaigns", async (req: AuthRequest, res: Response) => {
    if (!isAdmin(req, res)) return;

    try {
      const campaigns = await storage.getAllCampaigns();
      const campaignsWithDetails = await Promise.all(
        campaigns.map(async (campaign) => {
          const manager = await storage.getUser(campaign.managerId);
          const donations = await storage.getDonationsByCampaign(campaign.id);
          const withdrawals = await storage.getWithdrawalsByCampaign(
            campaign.id
          );
          const kyc = await storage.getKycByUserId(campaign.managerId);

          return {
            ...campaign,
            managerEmail: manager?.email,
            managerName: manager?.fullName,
            managerKycStatus: kyc?.status,
            donorCount: donations.length,
            withdrawalCount: withdrawals.length,
          };
        })
      );

      res.json(campaignsWithDetails);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.patch(
    "/api/admin/campaigns/:id/status",
    async (req: AuthRequest, res: Response) => {
      if (!isAdmin(req, res)) return;

      try {
        const { id } = req.params;
        const { status, adminNotes } = req.body;

        if (!["approved", "rejected", "paused"].includes(status)) {
          return res.status(400).json({ message: "Invalid status" });
        }

        await storage.updateCampaignStatus(id, status, adminNotes);
        res.json({ message: "Campaign status updated" });
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    }
  );

  app.get(
    "/api/admin/campaigns/:id",
    async (req: AuthRequest, res: Response) => {
      if (!isAdmin(req, res)) return;

      try {
        const { id } = req.params;
        const campaign = await storage.getCampaign(id);

        if (!campaign) {
          return res.status(404).json({ message: "Campaign not found" });
        }

        const manager = await storage.getUser(campaign.managerId);
        const kyc = await storage.getKycByUserId(campaign.managerId);
        const donations = await storage.getDonationsByCampaign(id);
        const withdrawals = await storage.getWithdrawalsByCampaign(id);

        res.json({
          ...campaign,
          manager: {
            id: manager?.id,
            email: manager?.email,
            fullName: manager?.fullName,
          },
          kyc: kyc
            ? {
                status: kyc.status,
                bankName: kyc.bankName,
                accountNumber: kyc.accountNumber.slice(-4),
              }
            : null,
          donations,
          withdrawals,
        });
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    }
  );

  app.get(
    "/api/admin/withdrawals",
    async (req: AuthRequest, res: Response) => {
      if (!isAdmin(req, res)) return;

      try {
        const withdrawals = await storage.getAllWithdrawals();
        const withdrawalsWithDetails = await Promise.all(
          withdrawals.map(async (withdrawal) => {
            const campaign = await storage.getCampaign(withdrawal.campaignId);
            const manager = await storage.getUser(withdrawal.managerId);

            return {
              ...withdrawal,
              campaignTitle: campaign?.title,
              managerEmail: manager?.email,
              managerName: manager?.fullName,
            };
          })
        );

        res.json(withdrawalsWithDetails);
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    }
  );

  app.patch(
    "/api/admin/withdrawals/:id/status",
    async (req: AuthRequest, res: Response) => {
      if (!isAdmin(req, res)) return;

      try {
        const { id } = req.params;
        const { status, adminNotes } = req.body;

        if (!["approved", "rejected"].includes(status)) {
          return res.status(400).json({ message: "Invalid status" });
        }

        await storage.updateWithdrawalStatus(id, status, adminNotes);
        res.json({ message: "Withdrawal status updated" });
      } catch (error: any) {
        res.status(500).json({ message: error.message });
      }
    }
  );

  const httpServer = createServer(app);
  return httpServer;
}
