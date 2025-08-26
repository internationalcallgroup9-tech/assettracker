import { Asset } from "@shared/schema";

interface GoogleSheetsConfig {
  spreadsheetId: string;
  apiKey: string;
  range: string;
}

export class GoogleSheetsService {
  private config: GoogleSheetsConfig;

  constructor() {
    this.config = {
      spreadsheetId: process.env.GOOGLE_SHEETS_ID || "",
      apiKey: process.env.GOOGLE_SHEETS_API_KEY || "",
      range: process.env.GOOGLE_SHEETS_RANGE || "Assets!A:M",
    };
  }

  async syncAssets(assets: Asset[]): Promise<void> {
    if (!this.config.spreadsheetId || !this.config.apiKey) {
      console.warn("Google Sheets integration not configured");
      return;
    }

    try {
      const values = [
        [
          "Asset ID",
          "Name",
          "Category",
          "Serial Number",
          "Manufacturer",
          "Model",
          "Status",
          "Assigned To",
          "Department",
          "Location",
          "Purchase Date",
          "Purchase Price",
          "Notes",
        ],
        ...assets.map((asset) => [
          asset.assetId,
          asset.name,
          asset.category,
          asset.serialNumber,
          asset.manufacturer || "",
          asset.model || "",
          asset.status,
          asset.assignedTo || "",
          asset.department || "",
          asset.location || "",
          asset.purchaseDate ? asset.purchaseDate.toISOString().split('T')[0] : "",
          asset.purchasePrice || "",
          asset.notes || "",
        ]),
      ];

      const url = `https://sheets.googleapis.com/v4/spreadsheets/${this.config.spreadsheetId}/values/${this.config.range}?key=${this.config.apiKey}`;
      
      const response = await fetch(url, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          values,
        }),
      });

      if (!response.ok) {
        throw new Error(`Google Sheets API error: ${response.statusText}`);
      }

      console.log("Assets synced to Google Sheets successfully");
    } catch (error) {
      console.error("Error syncing to Google Sheets:", error);
      throw error;
    }
  }

  async getLastSyncTime(): Promise<Date | null> {
    // This could be implemented to track sync status
    // For now, we'll return null
    return null;
  }
}

export const googleSheetsService = new GoogleSheetsService();
