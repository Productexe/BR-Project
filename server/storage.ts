import {
  type User,
  type InsertUser,
  type KycSubmission,
  type InsertKyc,
  type Campaign,
  type InsertCampaign,
  type Donation,
  type InsertDonation,
  type Withdrawal,
  type InsertWithdrawal,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;
  updateUserStatus(id: string, status: string): Promise<void>;
  deleteUser(id: string): Promise<void>;

  createKyc(kyc: InsertKyc): Promise<KycSubmission>;
  getKycByUserId(userId: string): Promise<KycSubmission | undefined>;
  getAllKycSubmissions(): Promise<KycSubmission[]>;
  updateKycStatus(
    id: string,
    status: string,
    adminNotes?: string
  ): Promise<void>;

  createCampaign(campaign: InsertCampaign): Promise<Campaign>;
  getCampaign(id: string): Promise<Campaign | undefined>;
  getCampaignsByManager(managerId: string): Promise<Campaign[]>;
  getAllCampaigns(): Promise<Campaign[]>;
  updateCampaignStatus(
    id: string,
    status: string,
    adminNotes?: string
  ): Promise<void>;
  updateCampaignAmount(id: string, amount: string): Promise<void>;
  deleteCampaign(id: string): Promise<void>;

  createDonation(donation: InsertDonation): Promise<Donation>;
  getDonationsByCampaign(campaignId: string): Promise<Donation[]>;
  getAllDonations(): Promise<Donation[]>;

  createWithdrawal(withdrawal: InsertWithdrawal): Promise<Withdrawal>;
  getWithdrawalsByCampaign(campaignId: string): Promise<Withdrawal[]>;
  getWithdrawalsByManager(managerId: string): Promise<Withdrawal[]>;
  getAllWithdrawals(): Promise<Withdrawal[]>;
  updateWithdrawalStatus(
    id: string,
    status: string,
    adminNotes?: string
  ): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private kycs: Map<string, KycSubmission>;
  private campaigns: Map<string, Campaign>;
  private donations: Map<string, Donation>;
  private withdrawals: Map<string, Withdrawal>;

  constructor() {
    this.users = new Map();
    this.kycs = new Map();
    this.campaigns = new Map();
    this.donations = new Map();
    this.withdrawals = new Map();

    const adminId = randomUUID();
    this.users.set(adminId, {
      id: adminId,
      email: "admin@blueroots.com",
      password: "$2a$10$jZhH8nMqV7PL1WjKCy7WxuCmS0yQJ5g.xhF3qXq5hZL2LvN5FqI9C",
      fullName: "Admin User",
      role: "admin",
      status: "active",
      createdAt: new Date(),
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find((user) => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      id,
      email: insertUser.email,
      password: insertUser.password,
      fullName: insertUser.fullName,
      role: insertUser.role || "campaign_manager",
      status: insertUser.status || "active",
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async updateUserStatus(id: string, status: string): Promise<void> {
    const user = this.users.get(id);
    if (user) {
      this.users.set(id, { ...user, status });
    }
  }

  async deleteUser(id: string): Promise<void> {
    this.users.delete(id);
  }

  async createKyc(insertKyc: InsertKyc): Promise<KycSubmission> {
    const id = randomUUID();
    const kyc: KycSubmission = {
      ...insertKyc,
      id,
      status: "pending",
      adminNotes: null,
      submittedAt: new Date(),
      reviewedAt: null,
    };
    this.kycs.set(id, kyc);
    return kyc;
  }

  async getKycByUserId(userId: string): Promise<KycSubmission | undefined> {
    return Array.from(this.kycs.values()).find((kyc) => kyc.userId === userId);
  }

  async getAllKycSubmissions(): Promise<KycSubmission[]> {
    return Array.from(this.kycs.values());
  }

  async updateKycStatus(
    id: string,
    status: string,
    adminNotes?: string
  ): Promise<void> {
    const kyc = this.kycs.get(id);
    if (kyc) {
      this.kycs.set(id, {
        ...kyc,
        status,
        adminNotes: adminNotes || kyc.adminNotes,
        reviewedAt: new Date(),
      });
    }
  }

  async createCampaign(insertCampaign: InsertCampaign): Promise<Campaign> {
    const id = randomUUID();
    const campaign: Campaign = {
      id,
      managerId: insertCampaign.managerId,
      title: insertCampaign.title,
      description: insertCampaign.description,
      goalAmount: insertCampaign.goalAmount,
      category: insertCampaign.category,
      imageUrl: insertCampaign.imageUrl || null,
      deadline: insertCampaign.deadline || null,
      currentAmount: "0",
      status: "pending",
      adminNotes: null,
      createdAt: new Date(),
      approvedAt: null,
    };
    this.campaigns.set(id, campaign);
    return campaign;
  }

  async getCampaign(id: string): Promise<Campaign | undefined> {
    return this.campaigns.get(id);
  }

  async getCampaignsByManager(managerId: string): Promise<Campaign[]> {
    return Array.from(this.campaigns.values()).filter(
      (campaign) => campaign.managerId === managerId
    );
  }

  async getAllCampaigns(): Promise<Campaign[]> {
    return Array.from(this.campaigns.values());
  }

  async updateCampaignStatus(
    id: string,
    status: string,
    adminNotes?: string
  ): Promise<void> {
    const campaign = this.campaigns.get(id);
    if (campaign) {
      this.campaigns.set(id, {
        ...campaign,
        status,
        adminNotes: adminNotes || campaign.adminNotes,
        approvedAt: status === "approved" ? new Date() : campaign.approvedAt,
      });
    }
  }

  async updateCampaignAmount(id: string, amount: string): Promise<void> {
    const campaign = this.campaigns.get(id);
    if (campaign) {
      this.campaigns.set(id, { ...campaign, currentAmount: amount });
    }
  }

  async deleteCampaign(id: string): Promise<void> {
    this.campaigns.delete(id);
  }

  async createDonation(insertDonation: InsertDonation): Promise<Donation> {
    const id = randomUUID();
    const donation: Donation = {
      ...insertDonation,
      id,
      createdAt: new Date(),
    };
    this.donations.set(id, donation);

    const campaign = this.campaigns.get(insertDonation.campaignId);
    if (campaign) {
      const newAmount = (
        parseFloat(campaign.currentAmount) + parseFloat(insertDonation.amount)
      ).toFixed(2);
      await this.updateCampaignAmount(insertDonation.campaignId, newAmount);
    }

    return donation;
  }

  async getDonationsByCampaign(campaignId: string): Promise<Donation[]> {
    return Array.from(this.donations.values()).filter(
      (donation) => donation.campaignId === campaignId
    );
  }

  async getAllDonations(): Promise<Donation[]> {
    return Array.from(this.donations.values());
  }

  async createWithdrawal(
    insertWithdrawal: InsertWithdrawal
  ): Promise<Withdrawal> {
    const id = randomUUID();
    const withdrawal: Withdrawal = {
      ...insertWithdrawal,
      id,
      status: "pending",
      adminNotes: null,
      requestedAt: new Date(),
      processedAt: null,
    };
    this.withdrawals.set(id, withdrawal);
    return withdrawal;
  }

  async getWithdrawalsByCampaign(campaignId: string): Promise<Withdrawal[]> {
    return Array.from(this.withdrawals.values()).filter(
      (withdrawal) => withdrawal.campaignId === campaignId
    );
  }

  async getWithdrawalsByManager(managerId: string): Promise<Withdrawal[]> {
    return Array.from(this.withdrawals.values()).filter(
      (withdrawal) => withdrawal.managerId === managerId
    );
  }

  async getAllWithdrawals(): Promise<Withdrawal[]> {
    return Array.from(this.withdrawals.values());
  }

  async updateWithdrawalStatus(
    id: string,
    status: string,
    adminNotes?: string
  ): Promise<void> {
    const withdrawal = this.withdrawals.get(id);
    if (withdrawal) {
      this.withdrawals.set(id, {
        ...withdrawal,
        status,
        adminNotes: adminNotes || withdrawal.adminNotes,
        processedAt: new Date(),
      });
    }
  }
}

export const storage = new MemStorage();
