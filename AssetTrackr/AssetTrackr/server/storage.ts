import {
  users,
  assets,
  type User,
  type UpsertUser,
  type Asset,
  type InsertAsset,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, ilike, and } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Asset operations
  getAssets(): Promise<Asset[]>;
  getAsset(id: string): Promise<Asset | undefined>;
  getAssetByAssetId(assetId: string): Promise<Asset | undefined>;
  createAsset(asset: InsertAsset & { createdBy: string }): Promise<Asset>;
  updateAsset(id: string, asset: Partial<InsertAsset>): Promise<Asset>;
  deleteAsset(id: string): Promise<void>;
  searchAssets(query: string): Promise<Asset[]>;
  getAssetStats(): Promise<{
    total: number;
    available: number;
    assigned: number;
    maintenance: number;
  }>;
  generateAssetId(): Promise<string>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Asset operations
  async getAssets(): Promise<Asset[]> {
    return await db.select().from(assets).orderBy(desc(assets.createdAt));
  }

  async getAsset(id: string): Promise<Asset | undefined> {
    const [asset] = await db.select().from(assets).where(eq(assets.id, id));
    return asset;
  }

  async getAssetByAssetId(assetId: string): Promise<Asset | undefined> {
    const [asset] = await db.select().from(assets).where(eq(assets.assetId, assetId));
    return asset;
  }

  async createAsset(assetData: InsertAsset & { createdBy: string }): Promise<Asset> {
    const assetId = await this.generateAssetId();
    const [asset] = await db
      .insert(assets)
      .values({
        ...assetData,
        assetId,
        barcodeData: assetId, // Use asset ID as barcode data
      })
      .returning();
    return asset;
  }

  async updateAsset(id: string, assetData: Partial<InsertAsset>): Promise<Asset> {
    const [asset] = await db
      .update(assets)
      .set({
        ...assetData,
        updatedAt: new Date(),
      })
      .where(eq(assets.id, id))
      .returning();
    return asset;
  }

  async deleteAsset(id: string): Promise<void> {
    await db.delete(assets).where(eq(assets.id, id));
  }

  async searchAssets(query: string): Promise<Asset[]> {
    return await db
      .select()
      .from(assets)
      .where(
        and(
          sql`(
            ${assets.name} ILIKE ${'%' + query + '%'} OR
            ${assets.assetId} ILIKE ${'%' + query + '%'} OR
            ${assets.serialNumber} ILIKE ${'%' + query + '%'} OR
            ${assets.assignedTo} ILIKE ${'%' + query + '%'}
          )`
        )
      )
      .orderBy(desc(assets.createdAt));
  }

  async getAssetStats(): Promise<{
    total: number;
    available: number;
    assigned: number;
    maintenance: number;
  }> {
    const [stats] = await db
      .select({
        total: sql<number>`count(*)`,
        available: sql<number>`count(*) filter (where ${assets.status} = 'available')`,
        assigned: sql<number>`count(*) filter (where ${assets.status} = 'assigned')`,
        maintenance: sql<number>`count(*) filter (where ${assets.status} = 'maintenance')`,
      })
      .from(assets);

    return {
      total: Number(stats.total),
      available: Number(stats.available),
      assigned: Number(stats.assigned),
      maintenance: Number(stats.maintenance),
    };
  }

  async generateAssetId(): Promise<string> {
    const year = new Date().getFullYear();
    const [result] = await db
      .select({
        count: sql<number>`count(*) + 1`
      })
      .from(assets)
      .where(sql`${assets.assetId} LIKE ${'AT-' + year + '-%'}`);

    const sequence = result.count.toString().padStart(3, '0');
    return `AT-${year}-${sequence}`;
  }
}

export const storage = new DatabaseStorage();
