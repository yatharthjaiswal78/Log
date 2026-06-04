/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Shipment, User, Warehouse, ActivityLog, CourierIntegration, ShipmentStatus, POD, DocumentFile, StatusEvent, ClientBranding } from '../types';

// Keys for LocalStorage
const STORE_KEY = 'warehousing_platform_v2';

interface PlatformStore {
  users: User[];
  warehouses: Warehouse[];
  shipments: Shipment[];
  integrations: CourierIntegration[];
  logs: ActivityLog[];
}

// Initial mock data to ensure the platform feels alive & ready out-of-the-box
const INITIAL_USERS: User[] = [
  { 
    id: 'usr-001', 
    name: 'John Doe', 
    email: 'john@techcorp.com', 
    role: 'Customer', 
    showBilling: true, 
    companyName: 'TechCorp Solutions',
    businessCountry: 'India',
    branding: {
      brandName: 'TechCorp Express',
      brandLogoText: '⚡ TECHCORP',
      brandAccentColor: 'emerald',
      brandHeroTitle: 'TechCorp Live Shipments',
      brandHeroSub: 'Track custom hardware deliveries and firmware units dispatch',
      podTemplateStyle: 'premium_glass',
      podHeaderNote: 'Secure Hardware Delivery Node Verification',
      podFooterNote: 'Verify seal is intact upon receipt. Contact support@techcorp.com if broken.'
    }
  },
  { 
    id: 'usr-002', 
    name: 'Jane Smith', 
    email: 'jane@retailhub.io', 
    role: 'Customer', 
    showBilling: false, 
    companyName: 'RetailHub Global',
    businessCountry: 'United States',
    branding: {
      brandName: 'RetailHub Logistics',
      brandLogoText: '🛍️ RETAILHUB',
      brandAccentColor: 'rose',
      brandHeroTitle: 'RetailHub Distribution Cargo Tracking',
      brandHeroSub: 'Real-time fashion and retail apparel inventory dispatch map',
      podTemplateStyle: 'standard',
      podHeaderNote: 'Retail Hub Distribution E-Receipt Checked v2',
      podFooterNote: 'Scan garment barcodes upon box opening. Happy selling!'
    }
  },
  { 
    id: 'usr-003', 
    name: 'Mark Evans', 
    email: 'mark@vintageapparel.co', 
    role: 'Customer', 
    showBilling: false, 
    companyName: 'Vintage Apparel Co.',
    businessCountry: 'United Kingdom',
    branding: {
      brandName: 'Vintage Express',
      brandLogoText: '🧵 VINTAGE_CO',
      brandAccentColor: 'orange',
      brandHeroTitle: 'Vintage Cargo Pipeline',
      brandHeroSub: 'Eco-conscious artisanal textile dispatch maps',
      podTemplateStyle: 'elegant_terminal',
      podHeaderNote: 'Vintage Textile Co. Ledger Docket Verification',
      podFooterNote: 'Pure organic cotton. Reusable parcel packaging verified.'
    }
  },
  { id: 'usr-004', name: 'Alice Walker', email: 'alice.w@warehouse.com', role: 'Warehouse Staff', showBilling: false },
  { id: 'usr-005', name: 'Carlos Vance', email: 'carlos.v@warehouse.com', role: 'Warehouse Staff', showBilling: false },
  { id: 'usr-006', name: 'Devon Admin', email: 'admin@logistics.com', role: 'Admin', showBilling: true },
];

const INITIAL_WAREHOUSES: Warehouse[] = [
  { id: 'wh-01', name: 'Mumbai Central Gateway', code: 'BOM-01', city: 'Mumbai', state: 'Maharashtra', address: 'Plot 42, Sector 2, Kopar Khairane', status: 'Active' },
  { id: 'wh-02', name: 'Delhi NCR Hub', code: 'DEL-02', city: 'Gurugram', state: 'Haryana', address: 'Warehouse Block C, Sector 82', status: 'Active' },
  { id: 'wh-03', name: 'Bengaluru Logistics Park', code: 'BLR-01', city: 'Bengaluru', state: 'Karnataka', address: 'Unit A, Whitefield Industrial Area', status: 'Active' },
];

const INITIAL_SHIPMENTS: Shipment[] = [
  {
    id: 'IND2606040005',
    assignedUserId: 'usr-001',
    receiverName: 'Rohan Deshmukh',
    receiverMobile: '+91 98901 23456',
    receiverAddress: 'Gaur City 2, 14th Avenue, Tower J-1201',
    city: 'Noida',
    state: 'Uttar Pradesh',
    pincode: '201301',
    weight: 2.4,
    packageCount: 1,
    referenceNumber: 'REF-SR-7023',
    commodityDescription: 'Premium leather goods & smart fitness wearables',
    dimensions: '25x20x10 cm',
    declaredValue: 12500,
    remarks: 'Prepaid order. Deliver with original invoice copy.',
    photos: [],
    documents: [
      { id: 'doc-sr-1', name: 'shiprocket_shipping_label_7023.pdf', size: '185 KB', addedAt: '2026-06-03T14:30:00Z', addedBy: 'Devon Admin' }
    ],
    priority: 'Express',
    status: 'Delivered',
    statusHistory: [
      { status: 'Manifested', timestamp: '2026-06-03T11:00:00Z', updatedBy: 'John Doe', remarks: 'Order pushed from vendor store API' },
      { status: 'Arrived', timestamp: '2026-06-03T13:45:00Z', updatedBy: 'Alice Walker', remarks: 'Dimension checked & verified' },
      { status: 'Custom Clearance', timestamp: '2026-06-03T14:00:00Z', updatedBy: 'Devon Admin', remarks: 'Allocated to client company TechCorp Solutions' },
      { status: 'Last mile partner assigned', timestamp: '2026-06-03T14:30:00Z', updatedBy: 'Devon Admin', remarks: 'Pushed to Shiprocket API. Courier partner: BlueDart Air Express' },
      { status: 'In Transit', timestamp: '2026-06-03T20:30:00Z', updatedBy: 'Shiprocket Integration', remarks: 'Arrived at Shiprocket Master Sorting Hub, Delhi NCR' },
      { status: 'Out For Delivery', timestamp: '2026-06-04T07:15:00Z', updatedBy: 'Shiprocket Integration', remarks: 'Out with delivery agent Amit Singh (+91 93214-56789)' },
      { status: 'Delivered', timestamp: '2026-06-04T09:30:00Z', updatedBy: 'Shiprocket Integration', remarks: 'Delivered at doorstep. High-resolution receiver verification code checked.' }
    ],
    dispatchMethod: 'Shiprocket',
    carrierTrackingNumber: 'SR991823901A',
    courierCharge: 180,
    storageCharge: 40,
    fulfillmentCharge: 50,
    profitMargin: 70,
    pod: {
      deliveryConfirmation: true,
      receiverName: 'Rohan Deshmukh (Self)',
      deliveryDate: '2026-06-04',
      deliveryTime: '09:30 AM',
      signatureImage: 'M 20 40 Q 60 10, 85 45 T 135 45 T 185 25',
      branding: 'Shiprocket Integrated Platform Verified POD',
      otpVerified: true,
      otpReceiverMobile: '+91 98901 23456',
      courierName: 'Shiprocket (Delhivery)'
    },
    createdAt: '2026-06-03T11:00:00Z'
  },
  {
    id: 'IND2606040006',
    assignedUserId: 'usr-002',
    receiverName: 'Shruti Hegde',
    receiverMobile: '+91 88701 98765',
    receiverAddress: 'No 45, Koramangala 4th Block, 10th Main Road',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560034',
    weight: 34.0,
    packageCount: 6,
    referenceNumber: 'REF-PRT-4091',
    commodityDescription: 'Bulk designer catalog apparel & winter cardigans',
    dimensions: '100x60x50 cm',
    declaredValue: 62000,
    remarks: 'Heavy consignment. Deliver using heavy loader. Dock code: B-02',
    photos: [],
    documents: [
      { id: 'doc-prt-1', name: 'porter_eway_cargo_bill.pdf', size: '310 KB', addedAt: '2026-06-04T08:00:00Z', addedBy: 'Carlos Vance' }
    ],
    priority: 'Priority',
    status: 'In Transit',
    statusHistory: [
      { status: 'Manifested', timestamp: '2026-06-04T06:00:00Z', updatedBy: 'Jane Smith', remarks: 'Consignment declared' },
      { status: 'Arrived', timestamp: '2026-06-04T07:30:00Z', updatedBy: 'Carlos Vance', remarks: 'Scanned & loaded on hydraulic scale' },
      { status: 'Custom Clearance', timestamp: '2026-06-04T07:45:00Z', updatedBy: 'Devon Admin', remarks: 'Approved for client RetailHub Global' },
      { status: 'Last mile partner assigned', timestamp: '2026-06-04T08:10:00Z', updatedBy: 'Devon Admin', remarks: 'Dispatched via Porter local delivery. Driver Rajesh Kumar mapped (+91 91100-22334)' },
      { status: 'In Transit', timestamp: '2026-06-04T09:15:00Z', updatedBy: 'Porter Integration', remarks: 'Vehicle currently en-route, reaching Koramangala gateway.' }
    ],
    dispatchMethod: 'Porter',
    carrierTrackingNumber: 'PRT5582910QA',
    courierCharge: 850,
    storageCharge: 150,
    fulfillmentCharge: 120,
    profitMargin: 200,
    createdAt: '2026-06-04T06:00:00Z'
  },
  {
    id: 'IND2606040001',
    assignedUserId: 'usr-001',
    receiverName: 'Sanjay Sharma',
    receiverMobile: '+91 98765 43210',
    receiverAddress: 'Flat 405, Heights Residency, Andheri West',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400053',
    weight: 4.8,
    packageCount: 2,
    referenceNumber: 'REF-TECH-9011',
    commodityDescription: 'High-end PC spares & memory modules',
    dimensions: '30x20x15 cm',
    declaredValue: 24500,
    remarks: 'Fragile. Handle with absolute care.',
    photos: [],
    documents: [
      { id: 'doc-1', name: 'commercial_invoice_9011.pdf', size: '245 KB', addedAt: '2026-06-03T11:40:00Z', addedBy: 'Admin' }
    ],
    priority: 'Priority',
    status: 'Custom Clearance',
    statusHistory: [
      { status: 'Manifested', timestamp: '2026-06-03T09:00:00Z', updatedBy: 'Admin', remarks: 'Order parsed' },
      { status: 'Arrived', timestamp: '2026-06-03T11:30:00Z', updatedBy: 'Alice Walker', remarks: 'Unloaded & inspected' },
      { status: 'Custom Clearance', timestamp: '2026-06-03T11:45:00Z', updatedBy: 'Devon Admin', remarks: 'Allocated to TechCorp Solutions and cleared custom audits.' }
    ],
    courierCharge: 350,
    storageCharge: 120,
    fulfillmentCharge: 80,
    profitMargin: 150,
    createdAt: '2026-06-03T09:00:00Z'
  },
  {
    id: 'IND2606040002',
    assignedUserId: 'usr-002',
    receiverName: 'Megha Gupta',
    receiverMobile: '+91 91234 56789',
    receiverAddress: '12, Greenfield Colony, Sector 15',
    city: 'Gurugram',
    state: 'Haryana',
    pincode: '122001',
    weight: 12.5,
    packageCount: 5,
    referenceNumber: 'REF-RH-3342',
    commodityDescription: 'Eco-friendly organic linen dresses',
    dimensions: '45x45x40 cm',
    declaredValue: 18000,
    remarks: 'Keep dry.',
    photos: [],
    documents: [],
    priority: 'Standard',
    status: 'Custom Clearance',
    statusHistory: [
      { status: 'Manifested', timestamp: '2026-06-03T10:15:00Z', updatedBy: 'Jane Smith', remarks: 'Uploaded via CSV bulk upload' },
      { status: 'Arrived', timestamp: '2026-06-03T15:00:00Z', updatedBy: 'Carlos Vance', remarks: 'Scanned at gate' },
      { status: 'Custom Clearance', timestamp: '2026-06-04T08:30:00Z', updatedBy: 'Carlos Vance', remarks: 'Approved assignment and set to custom checking floor' }
    ],
    courierCharge: 800,
    storageCharge: 300,
    fulfillmentCharge: 150,
    profitMargin: 250,
    createdAt: '2026-06-03T10:15:00Z'
  },
  {
    id: 'IND2606040003',
    assignedUserId: 'usr-001',
    receiverName: 'Ashok Ley',
    receiverMobile: '+91 99887 76655',
    receiverAddress: 'Sipcot Industrial Complex, Phase 2',
    city: 'Chennai',
    state: 'Tamil Nadu',
    pincode: '635109',
    weight: 1.2,
    packageCount: 1,
    referenceNumber: 'REF-TECH-9012',
    commodityDescription: 'Embedded testing microcontrollers',
    dimensions: '15x15x10 cm',
    declaredValue: 5400,
    remarks: 'Electrostatic-sensitive devices.',
    photos: [],
    documents: [],
    priority: 'Express',
    status: 'Delivered',
    statusHistory: [
      { status: 'Manifested', timestamp: '2026-06-01T08:00:00Z', updatedBy: 'Admin' },
      { status: 'Arrived', timestamp: '2026-06-01T10:30:00Z', updatedBy: 'Alice Walker' },
      { status: 'Custom Clearance', timestamp: '2026-06-01T11:05:00Z', updatedBy: 'Devon Admin' },
      { status: 'Last mile partner assigned', timestamp: '2026-06-01T16:00:00Z', updatedBy: 'Devon Admin', remarks: 'Pushed to Porter' },
      { status: 'In Transit', timestamp: '2026-06-02T04:20:00Z', updatedBy: 'Porter Integration' },
      { status: 'Out For Delivery', timestamp: '2026-06-02T09:15:00Z', updatedBy: 'Porter Integration' },
      { status: 'Delivered', timestamp: '2026-06-02T11:45:00Z', updatedBy: 'Porter Driver' }
    ],
    dispatchMethod: 'Porter',
    carrierTrackingNumber: 'PRT-887192A',
    courierCharge: 250,
    storageCharge: 50,
    fulfillmentCharge: 40,
    profitMargin: 90,
    pod: {
      deliveryConfirmation: true,
      receiverName: 'Ashok Ley (Security Desk)',
      deliveryDate: '2026-06-02',
      deliveryTime: '11:45 AM',
      signatureImage: 'M10 80 Q 52.5 10, 95 80 T 180 80', // Vector signature mockup path
      branding: 'Porter Hyperlocal POD',
      driverName: 'Rajesh Kumar',
      driverPhone: '+91 91100 22334',
      vehicleNumber: 'KA-03-HL-9011',
      courierName: 'Porter'
    },
    createdAt: '2026-06-01T08:00:00Z'
  },
  {
    id: 'IND2606040004',
    assignedUserId: 'usr-003',
    receiverName: 'Aditya Birla Store',
    receiverMobile: '+91 88776 65544',
    receiverAddress: 'Brigade Road, Opposite Metro Station',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560001',
    weight: 22.1,
    packageCount: 8,
    referenceNumber: 'REF-VA-881',
    commodityDescription: 'Woven cotton fabrics and yarn rolls',
    dimensions: '120x40x40 cm',
    declaredValue: 42000,
    remarks: 'Heavy package.',
    photos: [],
    documents: [],
    priority: 'Standard',
    status: 'Arrived',
    statusHistory: [
      { status: 'Manifested', timestamp: '2026-06-04T07:15:00Z', updatedBy: 'Carlos Vance' },
      { status: 'Arrived', timestamp: '2026-06-04T09:00:00Z', updatedBy: 'Carlos Vance', remarks: 'Unloaded and barcoded' }
    ],
    createdAt: '2026-06-04T07:15:00Z'
  }
];

const INITIAL_INTEGRATIONS: CourierIntegration[] = [
  { id: 'shiprocket', name: 'Shiprocket Pro', enabled: true, apiKey: 'SR_API_KEY_77a98dbcc2', apiSecret: 'SR_SEC_993fbc91', endpoint: 'https://api.shiprocket.in/v1/external', syncFrequency: 'Real-time (Webhooks)' },
  { id: 'porter', name: 'Porter Enterprise', enabled: true, apiKey: 'PRT_API_KEY_bc662dda11', endpoint: 'https://api.porter.in/v2/dispatch', syncFrequency: 'On-Demand Events' },
];

const INITIAL_LOGS: ActivityLog[] = [
  { id: 'log-001', timestamp: '2026-06-03T09:05:00Z', userId: 'usr-006', userName: 'Devon Admin', userRole: 'Admin', action: 'Create Shipment', targetId: 'IND2606040001', details: 'Added new incoming shipment record.' },
  { id: 'log-002', timestamp: '2026-06-03T11:45:00Z', userId: 'usr-006', userName: 'Devon Admin', userRole: 'Admin', action: 'Assign Shipment', targetId: 'IND2606040001', details: 'Assigned shipment IND2606040001 to customer TechCorp Solutions.' },
  { id: 'log-003', timestamp: '2026-06-03T17:01:00Z', userId: 'usr-004', userName: 'Alice Walker', userRole: 'Warehouse Staff', action: 'Status Update', targetId: 'IND2606040001', details: 'Marked shipment ready for dispatch after verifying contents.' },
  { id: 'log-004', timestamp: '2026-06-04T08:35:00Z', userId: 'usr-005', userName: 'Carlos Vance', userRole: 'Warehouse Staff', action: 'Sort Cargo', targetId: 'IND2606040002', details: 'Moved to sorting floor, sorted by postal zone.' }
];

export function getStore(): PlatformStore {
  const data = localStorage.getItem(STORE_KEY);
  if (!data) {
    const store = {
      users: INITIAL_USERS,
      warehouses: INITIAL_WAREHOUSES,
      shipments: INITIAL_SHIPMENTS,
      integrations: INITIAL_INTEGRATIONS,
      logs: INITIAL_LOGS,
    };
    saveStore(store);
    return store;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    console.error('Failed to parse database, resetting to initial', e);
    const store = {
      users: INITIAL_USERS,
      warehouses: INITIAL_WAREHOUSES,
      shipments: INITIAL_SHIPMENTS,
      integrations: INITIAL_INTEGRATIONS,
      logs: INITIAL_LOGS,
    };
    saveStore(store);
    return store;
  }
}

export function saveStore(store: PlatformStore): void {
  localStorage.setItem(STORE_KEY, JSON.stringify(store));
}

// Sequence generators
export function generateAWB(): string {
  const store = getStore();
  const date = new Date();
  const yy = String(date.getFullYear()).slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const datePrefix = `IND${yy}${mm}${dd}`;

  // Find all shipments from today
  const todaysShipments = store.shipments.filter(s => s.id.startsWith(datePrefix));
  let seq = 1;
  if (todaysShipments.length > 0) {
    // Extract sequences
    const sequences = todaysShipments.map(s => {
      const parts = s.id.replace(datePrefix, '');
      const parsed = parseInt(parts, 10);
      return isNaN(parsed) ? 0 : parsed;
    });
    seq = Math.max(...sequences) + 1;
  }
  
  return `${datePrefix}${String(seq).padStart(4, '0')}`;
}

export function logActivity(userId: string, action: string, targetId: string | undefined, details: string) {
  const store = getStore();
  const user = store.users.find(u => u.id === userId) || store.users[0];
  const newLog: ActivityLog = {
    id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    action,
    targetId,
    details
  };
  store.logs.unshift(newLog); // Put newly created log at top
  saveStore(store);
}

// Add a shipment
export function createShipment(shipmentData: Omit<Shipment, 'id' | 'statusHistory' | 'photos' | 'documents' | 'createdAt'>, actorId: string): Shipment {
  const store = getStore();
  const newId = generateAWB();
  
  const creator = store.users.find(u => u.id === actorId) || store.users[0];
  const initialHistory: StatusEvent[] = [
    {
      status: 'Manifested',
      timestamp: new Date().toISOString(),
      updatedBy: creator.name,
      remarks: 'Declaration created in platform.'
    }
  ];

  // If status is Arrived
  if (shipmentData.status === 'Arrived') {
    initialHistory.push({
      status: 'Arrived',
      timestamp: new Date().toISOString(),
      updatedBy: creator.name,
      remarks: 'Physically checked into the warehouse facility.'
    });
  }

  // Auto assign triggers "Custom Clearance" status
  if (shipmentData.assignedUserId && shipmentData.assignedUserId !== 'unassigned') {
    initialHistory.push({
      status: 'Custom Clearance',
      timestamp: new Date().toISOString(),
      updatedBy: creator.name,
      remarks: `Assigned automatically on creation.`
    });
  }

  // Calculate some random business cost numbers for mockup
  const baseWeight = shipmentData.weight || 1;
  const courierCharge = Math.round(150 + baseWeight * 50);
  const storageCharge = Math.round(50 + baseWeight * 20);
  const fulfillmentCharge = 60;
  const profitMargin = Math.round((courierCharge + storageCharge + fulfillmentCharge) * 0.25);

  // Find assigned customer to pre-fill sender details if omitted
  const assignedCustomer = store.users.find(u => u.id === shipmentData.assignedUserId);
  const defaultSenderCountry = assignedCustomer?.businessCountry || 'India';
  const defaultSenderName = assignedCustomer?.companyName || assignedCustomer?.name || '';
  const defaultOrigin = assignedCustomer?.branding?.brandName || 'Mumbai Central Warehouse';

  const newShipment: Shipment = {
    ...shipmentData,
    senderCountry: shipmentData.senderCountry || defaultSenderCountry,
    senderName: shipmentData.senderName || defaultSenderName,
    origin: shipmentData.origin || defaultOrigin,
    id: newId,
    photos: [],
    documents: [],
    statusHistory: initialHistory,
    courierCharge,
    storageCharge,
    fulfillmentCharge,
    profitMargin,
    createdAt: new Date().toISOString()
  };

  store.shipments.unshift(newShipment);
  saveStore(store);

  logActivity(actorId, 'Create Shipment', newId, `Shipment with tracking AWB ${newId} was registered.`);
  return newShipment;
}

// Update Shipment Status
export function updateShipmentStatus(awb: string, status: ShipmentStatus, actorId: string, remarks?: string): void {
  const store = getStore();
  const shipmentIndex = store.shipments.findIndex(s => s.id === awb);
  if (shipmentIndex === -1) return;

  const actor = store.users.find(u => u.id === actorId) || store.users[0];
  const shipment = store.shipments[shipmentIndex];

  shipment.status = status;
  shipment.statusHistory.push({
    status,
    timestamp: new Date().toISOString(),
    updatedBy: actor.name,
    remarks
  });

  // If newly transition into "Delivered", auto-trigger POD generation!
  if (status === 'Delivered' && !shipment.pod) {
    const isShiprocket = shipment.dispatchMethod === 'Shiprocket';
    const isPorter = shipment.dispatchMethod === 'Porter';
    
    shipment.pod = {
      deliveryConfirmation: true,
      receiverName: shipment.receiverName || 'Signed on delivery',
      deliveryDate: new Date().toISOString().split('T')[0],
      deliveryTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      signatureImage: 'M15 45 C 35 15, 60 55, 95 30 S 145 65, 185 35', // Premium looking flowy SVG trail path mock
      branding: isShiprocket ? 'Shiprocket Verified Delivery' : (isPorter ? 'Porter Hyperlocal Verification' : 'Platform Internal Courier'),
      otpVerified: isShiprocket ? true : undefined,
      otpReceiverMobile: isShiprocket ? (shipment.receiverMobile || '+91 98765 43210') : undefined,
      driverName: isPorter ? 'Rajesh Kumar' : undefined,
      driverPhone: isPorter ? '+91 91100 22334' : undefined,
      vehicleNumber: isPorter ? 'KA-03-HL-9011' : undefined,
      courierName: isShiprocket ? 'Shiprocket (Delhivery)' : (isPorter ? 'Porter' : 'Platform Local Partner')
    };
  }

  store.shipments[shipmentIndex] = shipment;
  saveStore(store);

  logActivity(actorId, 'Update Status', awb, `Status transitioned to "${status}"  - ${remarks || 'No remarks'}`);
}

// Edit Shipment Details (Admin Only or Warehouse Specific)
export function editShipmentDetails(awb: string, updates: Partial<Shipment>, actorId: string): void {
  const store = getStore();
  const index = store.shipments.findIndex(s => s.id === awb);
  if (index === -1) return;

  const original = store.shipments[index];
  
  // Guard values, especially priority which is Admin only
  const actor = store.users.find(u => u.id === actorId);
  const isAdmin = actor?.role === 'Admin';

  const finalUpdates = { ...updates };
  if (!isAdmin && finalUpdates.priority !== undefined) {
    // Non-admin can't change priority. Revert
    delete finalUpdates.priority;
  }
  if (!isAdmin && (finalUpdates.courierCharge !== undefined || finalUpdates.storageCharge !== undefined)) {
    // Non-admin can't touch financial values
    delete finalUpdates.courierCharge;
    delete finalUpdates.storageCharge;
    delete finalUpdates.fulfillmentCharge;
    delete finalUpdates.profitMargin;
  }

  // Trigger special status transitions if user is changed
  if (finalUpdates.assignedUserId && finalUpdates.assignedUserId !== original.assignedUserId) {
    if (original.status === 'Arrived') {
      original.status = 'Custom Clearance';
      original.statusHistory.push({
        status: 'Custom Clearance',
        timestamp: new Date().toISOString(),
        updatedBy: actor?.name || 'Admin',
        remarks: `Assigned manually to Customer ID ${finalUpdates.assignedUserId}`
      });
    }
  }

  store.shipments[index] = {
    ...original,
    ...finalUpdates,
  };

  saveStore(store);
  logActivity(actorId, 'Edit Shipment', awb, `Modified properties: ${Object.keys(finalUpdates).join(', ')}`);
}

// Consolidation Module
export function consolidateShipments(awbList: string[], customerId: string, actorId: string, destinationState: { receiverName: string, receiverAddress: string, city: string, state: string, pincode: string, receiverMobile: string }): Shipment {
  const store = getStore();
  const actor = store.users.find(u => u.id === actorId) || store.users[0];
  
  // Find child shipments
  const childShipments = store.shipments.filter(s => awbList.includes(s.id));
  
  // Sum weights and packages
  const totalWeight = childShipments.reduce((sum, s) => sum + s.weight, 0);
  const totalPackageCount = childShipments.reduce((sum, s) => sum + s.packageCount, 0);
  
  // Generate parent consolidated tracking AWB
  const parentAWB = generateAWB();
  
  const creator = store.users.find(u => u.id === actorId) || store.users[0];
  const initialHistory: StatusEvent[] = [
    {
      status: 'Manifested',
      timestamp: new Date().toISOString(),
      updatedBy: creator.name,
      remarks: 'Consolidation dispatch container declared.'
    },
    {
      status: 'Custom Clearance',
      timestamp: new Date().toISOString(),
      updatedBy: creator.name,
      remarks: `Consolidated container created containing child AWBs: ${awbList.join(', ')}`
    }
  ];

  // Calculate pricing
  const courierCharge = Math.round(150 + totalWeight * 40);
  const storageCharge = Math.round(50 + totalWeight * 15);
  const fulfillmentCharge = 100;
  const profitMargin = Math.round((courierCharge + storageCharge + fulfillmentCharge) * 0.28);

  const parentShipment: Shipment = {
    id: parentAWB,
    assignedUserId: customerId,
    receiverName: destinationState.receiverName,
    receiverMobile: destinationState.receiverMobile,
    receiverAddress: destinationState.receiverAddress,
    city: destinationState.city,
    state: destinationState.state,
    pincode: destinationState.pincode,
    weight: totalWeight,
    packageCount: totalPackageCount,
    commodityDescription: `CONSOLIDATED CARGO (Qty ${awbList.length}): ${childShipments.map(s => s.commodityDescription || 'General Cargo').join(', ')}`,
    photos: [],
    documents: [],
    priority: 'Priority', // Consolidated defaults to Priority
    status: 'Custom Clearance',
    statusHistory: initialHistory,
    courierCharge,
    storageCharge,
    fulfillmentCharge,
    profitMargin,
    isConsolidated: true,
    consolidatedAWBs: awbList,
    createdAt: new Date().toISOString()
  };

  // Add the newly created parent shipment
  store.shipments.unshift(parentShipment);

  // Update original shipments to point to this parent
  store.shipments = store.shipments.map(s => {
    if (awbList.includes(s.id)) {
      return {
        ...s,
        consolidatedInto: parentAWB,
        status: 'Custom Clearance' as ShipmentStatus,
        statusHistory: [
          ...s.statusHistory,
          {
            status: 'Custom Clearance' as ShipmentStatus,
            timestamp: new Date().toISOString(),
            updatedBy: actor.name,
            remarks: `Consolidated into parent container AWB ${parentAWB}`
          }
        ]
      };
    }
    return s;
  });

  saveStore(store);

  logActivity(actorId, 'Consolidation', parentAWB, `Created Consolidated Shipment representing child cargos: ${awbList.join(', ')}`);
  
  return parentShipment;
}

// One-click Dispatch Handler (Admin Only, pushes to Shiprocket/Porter APIs or Manual)
export interface DispatchPayloadSimulator {
  provider: 'Shiprocket' | 'Porter' | 'Manual';
  url: string;
  headers: Record<string, string>;
  body: object;
  response: object;
}

export function dispatchShipment(awb: string, method: 'Shiprocket' | 'Porter' | 'Manual', actorId: string, customRemarks?: string): DispatchPayloadSimulator {
  const store = getStore();
  const shipmentIndex = store.shipments.findIndex(s => s.id === awb);
  if (shipmentIndex === -1) {
    throw new Error('Shipment not found');
  }

  const shipment = store.shipments[shipmentIndex];
  const carrierTrackingPrefix = method === 'Shiprocket' ? 'SR' : (method === 'Porter' ? 'PRT' : 'MAN');
  const carrierTrackingNumber = `${carrierTrackingPrefix}${Math.floor(100000000 + Math.random() * 900000000)}`;

  // Update shipment status and save dispatch metadata
  shipment.dispatchMethod = method;
  shipment.carrierTrackingNumber = carrierTrackingNumber; // Hidden from customer, visible on Admin mapping
  shipment.status = 'Last mile partner assigned';

  const defaultRemark = `Dispatched via ${method} integration. Mapped Carrier Tracking ID: ${carrierTrackingNumber}`;
  const remarksText = method === 'Manual' && customRemarks ? customRemarks : defaultRemark;

  shipment.statusHistory.push({
    status: 'Last mile partner assigned',
    timestamp: new Date().toISOString(),
    updatedBy: 'Devon Admin',
    remarks: remarksText
  });

  store.shipments[shipmentIndex] = shipment;
  saveStore(store);

  logActivity(actorId, 'Dispatch Triggered', awb, `Shipment pushed to ${method} API. Internal carrier tracking initialized.`);

  // Create simulated JSON payload representation to show admin in a beautiful "API Simulator JSON Panel"!
  const mockPayload: DispatchPayloadSimulator = {
    provider: method,
    url: method === 'Shiprocket' 
      ? 'https://api.shiprocket.in/v1/external/shipments/create/adhoc' 
      : (method === 'Porter' ? 'https://api.porter.in/v2/deliveries/create' : 'https://api.local/v1/deliveries/manual'),
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${method === 'Shiprocket' ? 'SR_API_KEY_77a98dbcc2' : 'PRT_API_KEY_bc662dda11'}`,
    },
    body: {
      waybill_number: awb,
      order_id: shipment.referenceNumber || `ORD-${awb}`,
      consignee_name: shipment.receiverName,
      consignee_mobile: shipment.receiverMobile,
      delivery_address: shipment.receiverAddress,
      destination_city: shipment.city,
      destination_state: shipment.state,
      destination_pincode: shipment.pincode,
      weight_kg: shipment.weight,
      package_count: shipment.packageCount,
      priority: shipment.priority,
      dimensions: shipment.dimensions || 'Default 10x10x10',
      declared_value: shipment.declaredValue || 1000,
      description: shipment.commodityDescription || 'Warehouse Fulfillment Merchandise'
    },
    response: {
      success: true,
      status: 'CREATED',
      awb_mapped: awb,
      carrier_tracking_id: carrierTrackingNumber,
      estimated_pickup: new Date(Date.now() + 14400000).toISOString(), // +4 hours
      estimated_delivery: new Date(Date.now() + 172800000).toISOString(), // +2 days
      carrier_route_id: `ROU-${Math.floor(10000 + Math.random() * 90000)}`
    }
  };

  return mockPayload;
}

// User Profile Visibility Modification (Admin Setting)
export function toggleCustomerBillingVisibility(userId: string, show: boolean, actorId: string): void {
  const store = getStore();
  const userIndex = store.users.findIndex(u => u.id === userId);
  if (userIndex === -1) return;

  store.users[userIndex].showBilling = show;
  saveStore(store);

  logActivity(actorId, 'Settings Update', userId, `Billing visibility for customer "${store.users[userIndex].name}" was turned ${show ? 'ON' : 'OFF'}.`);
}

// Upload document simulator
export function addShipmentDocument(awb: string, filename: string, size: string, actorId: string): void {
  const store = getStore();
  const index = store.shipments.findIndex(s => s.id === awb);
  if (index === -1) return;

  const actor = store.users.find(u => u.id === actorId) || store.users[0];
  const newDoc: DocumentFile = {
    id: `doc-${Date.now()}`,
    name: filename,
    size: size,
    addedAt: new Date().toISOString(),
    addedBy: actor.name
  };

  store.shipments[index].documents.push(newDoc);
  saveStore(store);

  logActivity(actorId, 'Upload Document', awb, `Document "${filename}" was uploaded to the platform shipment catalog.`);
}

// Upload photo
export function addShipmentPhoto(awb: string, base64Data: string, actorId: string): void {
  const store = getStore();
  const index = store.shipments.findIndex(s => s.id === awb);
  if (index === -1) return;

  store.shipments[index].photos.push(base64Data);
  saveStore(store);

  logActivity(actorId, 'Upload Photo', awb, `Visual cargo verification photo successfully uploaded.`);
}

// Save Courier API settings
export function saveIntegrationConfig(id: 'shiprocket' | 'porter', api_key: string, endpoint: string, actorId: string) {
  const store = getStore();
  const index = store.integrations.findIndex(i => i.id === id);
  if (index === -1) return;

  store.integrations[index].apiKey = api_key;
  store.integrations[index].endpoint = endpoint;
  saveStore(store);

  logActivity(actorId, 'Update Config', id, `Updated Courier Integration secret tokens and endpoint routing.`);
}

// Update Client Branding Settings
export function updateClientBranding(userId: string, branding: ClientBranding, actorId: string, businessCountry?: string): void {
  const store = getStore();
  const userIndex = store.users.findIndex(u => u.id === userId);
  if (userIndex === -1) return;

  store.users[userIndex].branding = branding;
  if (businessCountry !== undefined) {
    store.users[userIndex].businessCountry = businessCountry;
  }
  saveStore(store);

  logActivity(actorId, 'Branding Update', userId, `Updated custom branding identity & POD parameters for client "${store.users[userIndex].companyName || store.users[userIndex].name}".`);
}

// Global hook to trigger automatic status progression after Last mile partner assigned
export function runAutomaticTransitions(): boolean {
  const store = getStore();
  let updated = false;
  const now = new Date();

  store.shipments = store.shipments.map(shipment => {
    if (!shipment.statusHistory || shipment.statusHistory.length === 0) return shipment;

    const latestEvent = shipment.statusHistory[shipment.statusHistory.length - 1];
    const millisecondsPassed = now.getTime() - new Date(latestEvent.timestamp).getTime();
    
    // 15 seconds threshold for quick reactive feedback in AI Studio build previews
    const secondsPassed = millisecondsPassed / 1000;

    if (secondsPassed >= 15) {
      if (shipment.status === 'Last mile partner assigned') {
        const nextStatus = 'In Transit';
        const remarksObj = shipment.dispatchMethod === 'Shiprocket'
          ? 'Passed gateway integration port. Package dispatched in transit to hub.'
          : (shipment.dispatchMethod === 'Porter'
             ? `Porter driver departed facility with cargo vehicle ${shipment.pod?.vehicleNumber || 'KA-03-HL-9011'}.`
             : 'Handover complete. Manual transit proceeding as scheduled.');
        
        const historyCopy = [...shipment.statusHistory];
        historyCopy.push({
          status: nextStatus,
          timestamp: now.toISOString(),
          updatedBy: shipment.dispatchMethod === 'Shiprocket' ? 'Shiprocket API Gateway' : (shipment.dispatchMethod === 'Porter' ? 'Porter Hyperlocal API' : 'System Auto Runner'),
          remarks: remarksObj
        });

        updated = true;
        return {
          ...shipment,
          status: nextStatus,
          statusHistory: historyCopy
        };
      } else if (shipment.status === 'In Transit') {
        const nextStatus = 'Out For Delivery';
        
        const historyCopy = [...shipment.statusHistory];
        historyCopy.push({
          status: nextStatus,
          timestamp: now.toISOString(),
          updatedBy: 'System Auto Runner',
          remarks: 'Consignment out for delivery with local agent coordinator.'
        });

        updated = true;
        return {
          ...shipment,
          status: nextStatus,
          statusHistory: historyCopy
        };
      } else if (shipment.status === 'Out For Delivery') {
        const nextStatus = 'Delivered';
        
        const isShiprocket = shipment.dispatchMethod === 'Shiprocket';
        const isPorter = shipment.dispatchMethod === 'Porter';
        
        // Generate POD dynamically
        const generatedPOD = shipment.pod || {
          deliveryConfirmation: true,
          receiverName: shipment.receiverName || 'Signed on delivery',
          deliveryDate: now.toISOString().split('T')[0],
          deliveryTime: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          signatureImage: 'M15 45 C 35 15, 60 55, 95 30 S 145 65, 185 35', // Premium looking flowy SVG trail path mock
          branding: isShiprocket ? 'Shiprocket Verified Delivery' : (isPorter ? 'Porter Hyperlocal Verification' : 'Platform Internal Courier'),
          otpVerified: isShiprocket ? true : undefined,
          otpReceiverMobile: isShiprocket ? (shipment.receiverMobile || '+91 98765 43210') : undefined,
          driverName: isPorter ? 'Rajesh Kumar' : undefined,
          driverPhone: isPorter ? '+91 91100 22334' : undefined,
          vehicleNumber: isPorter ? 'KA-03-HL-9011' : undefined,
          courierName: isShiprocket ? 'Shiprocket (Delhivery)' : (isPorter ? 'Porter' : 'Platform Local Partner')
        };
        
        const historyCopy = [...shipment.statusHistory];
        historyCopy.push({
          status: nextStatus,
          timestamp: now.toISOString(),
          updatedBy: 'System Auto Runner',
          remarks: 'Cargo successfully arrived at end gateway. Electronic proof of delivery generated.'
        });

        updated = true;
        return {
          ...shipment,
          status: nextStatus,
          pod: generatedPOD,
          statusHistory: historyCopy
        };
      }
    }
    return shipment;
  });

  if (updated) {
    saveStore(store);
  }

  return updated;
}

// Delete Shipment (Admin Only or via Admin view)
export function deleteShipment(awb: string, actorId: string): void {
  const store = getStore();
  const index = store.shipments.findIndex(s => s.id === awb);
  if (index === -1) return;

  store.shipments.splice(index, 1);
  saveStore(store);

  logActivity(actorId, 'Delete Shipment', awb, `Shipment with tracking AWB ${awb} was deleted permanently from the database.`);
}
