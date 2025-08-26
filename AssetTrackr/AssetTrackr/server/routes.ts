import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertAssetSchema } from "@shared/schema";
import { googleSheetsService } from "./services/googleSheets";
import { barcodeGenerator } from "./services/barcodeGenerator";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Asset routes
  app.get("/api/assets", isAuthenticated, async (req, res) => {
    try {
      const assets = await storage.getAssets();
      res.json(assets);
    } catch (error) {
      console.error("Error fetching assets:", error);
      res.status(500).json({ message: "Failed to fetch assets" });
    }
  });

  app.get("/api/assets/stats", isAuthenticated, async (req, res) => {
    try {
      const stats = await storage.getAssetStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching asset stats:", error);
      res.status(500).json({ message: "Failed to fetch asset stats" });
    }
  });

  app.get("/api/assets/search", isAuthenticated, async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query) {
        return res.status(400).json({ message: "Query parameter 'q' is required" });
      }
      const assets = await storage.searchAssets(query);
      res.json(assets);
    } catch (error) {
      console.error("Error searching assets:", error);
      res.status(500).json({ message: "Failed to search assets" });
    }
  });

  app.get("/api/assets/:id", isAuthenticated, async (req, res) => {
    try {
      const asset = await storage.getAsset(req.params.id);
      if (!asset) {
        return res.status(404).json({ message: "Asset not found" });
      }
      res.json(asset);
    } catch (error) {
      console.error("Error fetching asset:", error);
      res.status(500).json({ message: "Failed to fetch asset" });
    }
  });

  app.post("/api/assets", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const assetData = insertAssetSchema.parse(req.body);
      
      const asset = await storage.createAsset({
        ...assetData,
        createdBy: userId,
      });

      // Sync to Google Sheets in background
      try {
        const allAssets = await storage.getAssets();
        await googleSheetsService.syncAssets(allAssets);
      } catch (syncError) {
        console.error("Error syncing to Google Sheets:", syncError);
        // Don't fail the request if sync fails
      }

      res.status(201).json(asset);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors 
        });
      }
      console.error("Error creating asset:", error);
      res.status(500).json({ message: "Failed to create asset" });
    }
  });

  app.patch("/api/assets/:id", isAuthenticated, async (req, res) => {
    try {
      const assetData = insertAssetSchema.partial().parse(req.body);
      const asset = await storage.updateAsset(req.params.id, assetData);

      // Sync to Google Sheets in background
      try {
        const allAssets = await storage.getAssets();
        await googleSheetsService.syncAssets(allAssets);
      } catch (syncError) {
        console.error("Error syncing to Google Sheets:", syncError);
      }

      res.json(asset);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors 
        });
      }
      console.error("Error updating asset:", error);
      res.status(500).json({ message: "Failed to update asset" });
    }
  });

  app.delete("/api/assets/:id", isAuthenticated, async (req, res) => {
    try {
      await storage.deleteAsset(req.params.id);

      // Sync to Google Sheets in background
      try {
        const allAssets = await storage.getAssets();
        await googleSheetsService.syncAssets(allAssets);
      } catch (syncError) {
        console.error("Error syncing to Google Sheets:", syncError);
      }

      res.status(204).send();
    } catch (error) {
      console.error("Error deleting asset:", error);
      res.status(500).json({ message: "Failed to delete asset" });
    }
  });

  app.get("/api/assets/:id/barcode", isAuthenticated, async (req, res) => {
    try {
      const asset = await storage.getAsset(req.params.id);
      if (!asset) {
        return res.status(404).json({ message: "Asset not found" });
      }

      const barcode = barcodeGenerator.generateBarcode(asset.assetId);
      res.json(barcode);
    } catch (error) {
      console.error("Error generating barcode:", error);
      res.status(500).json({ message: "Failed to generate barcode" });
    }
  });

  app.post("/api/sync/google-sheets", isAuthenticated, async (req, res) => {
    try {
      const assets = await storage.getAssets();
      await googleSheetsService.syncAssets(assets);
      res.json({ message: "Synced successfully", count: assets.length });
    } catch (error) {
      console.error("Error syncing to Google Sheets:", error);
      res.status(500).json({ message: "Failed to sync to Google Sheets" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
