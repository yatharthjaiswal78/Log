/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Role = 'Admin' | 'Warehouse Staff' | 'Customer';

export type ShipmentStatus =
  | 'Manifested'
  | 'Arrived'
  | 'Custom Clearance'
  | 'Last mile partner assigned'
  | 'In Transit'
  | 'Out For Delivery'
  | 'Delivered';

export interface StatusEvent {
  status: ShipmentStatus;
  timestamp: string;
  updatedBy: string;
  remarks?: string;
}

export interface POD {
  deliveryConfirmation: boolean;
  receiverName: string;
  deliveryDate: string;
  deliveryTime: string;
  signatureImage?: string; // base64 or SVG data
  proofImage?: string; // base64 or url
  branding: string;
  otpVerified?: boolean;
  otpReceiverMobile?: string;
  driverName?: string;
  driverPhone?: string;
  vehicleNumber?: string;
  courierName?: string;
}

export interface DocumentFile {
  id: string;
  name: string;
  size: string;
  addedAt: string;
  addedBy: string;
}

export interface Shipment {
  id: string; // Platform AWB (e.g. IND2506040001)
  assignedUserId: string; // The Customer ID
  receiverName: string;
  receiverMobile: string;
  receiverAddress: string;
  senderAddress?: string; // Origin distribution node
  senderName?: string; // Client designated sender name
  origin?: string; // Client designated origin
  senderCountry?: string; // Client designated sender country
  city: string;
  state: string;
  pincode: string;
  weight: number; // in kg
  packageCount: number;
  
  // Optional Fields
  referenceNumber?: string;
  commodityDescription?: string;
  dimensions?: string; // "L x W x H"
  declaredValue?: number;
  remarks?: string;
  photos: string[]; // List of base64 photos
  documents: DocumentFile[];
  
  // Core Operational States
  priority: 'Standard' | 'Priority' | 'Express';
  status: ShipmentStatus;
  statusHistory: StatusEvent[];
  
  // Dispatch details (hidden from customer)
  dispatchMethod?: 'Shiprocket' | 'Porter' | 'Manual';
  carrierTrackingNumber?: string; // Hidden from customer, shown to Admin
  
  // Costs (hidden from customer & warehouse staff)
  courierCharge?: number;
  storageCharge?: number;
  fulfillmentCharge?: number;
  profitMargin?: number;
  
  // Proof of Delivery
  pod?: POD;
  
  // Consolidation metadata
  isConsolidated?: boolean;
  consolidatedAWBs?: string[]; // IDs of child shipments that were combined
  consolidatedInto?: string; // ID of the parent shipment (if this was consolidated)
  
  createdAt: string;
}

export interface ClientBranding {
  brandName?: string;
  brandLogoText?: string;
  brandAccentColor?: string; // string representing color e.g., 'blue' | 'indigo' | 'emerald' | 'orange' | 'rose' | 'violet'
  brandHeroTitle?: string;
  brandHeroSub?: string;
  podTemplateStyle?: 'standard' | 'premium_glass' | 'elegant_terminal';
  podHeaderNote?: string;
  podFooterNote?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  showBilling: boolean; // Managed by Admin per Customer
  companyName?: string;
  businessCountry?: string; // Client business country
  branding?: ClientBranding;
}

export interface Warehouse {
  id: string;
  name: string;
  code: string;
  city: string;
  state: string;
  address: string;
  status: 'Active' | 'Inactive';
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: Role;
  action: string;
  targetId?: string;
  details: string;
}

export interface CourierIntegration {
  id: 'shiprocket' | 'porter';
  name: string;
  enabled: boolean;
  apiKey: string;
  apiSecret?: string;
  endpoint: string;
  syncFrequency: string;
}
