import { Shipment, User } from '../types';

export const triggerPODDownload = (shipment: Shipment, user: User | null) => {
  if (!shipment.pod) return;

  const branding = user?.branding;
  const companyName = user?.companyName || branding?.brandName || 'Logistics Partner';
  const logoText = branding?.brandLogoText || '📦';
  const templateStyle = branding?.podTemplateStyle || 'standard';
  const headerNote = branding?.podHeaderNote || 'Official Logistics Handover Doc Unit';
  const footerNote = branding?.podFooterNote || 'Verify physical cargo unit box integrity upon receiving. Contact dispatch with issues.';

  // Detect style attributes
  let bodyBg = 'background-color: #f8fafc; color: #0f172a;';
  let cardStyle = 'background: #ffffff; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); border-radius: 16px;';
  let headerClass = 'background-color: #f1f5f9; border-bottom: 1px solid #e2e8f0; color: #1e293b;';
  let accentColor = '#4f46e5'; // default indigo
  
  if (branding?.brandAccentColor === 'emerald') accentColor = '#059669';
  else if (branding?.brandAccentColor === 'rose') accentColor = '#e11d48';
  else if (branding?.brandAccentColor === 'amber') accentColor = '#d97706';

  let styleCustoms = '';

  if (templateStyle === 'premium_glass') {
    bodyBg = 'background: linear-gradient(135deg, #f0fdf4 0%, #eff6ff 100%); color: #0f172a;';
    cardStyle = `background: rgba(255, 255, 255, 0.9); border: 2px solid ${accentColor}; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.1); border-radius: 20px; backdrop-filter: blur(10px);`;
    headerClass = `background: linear-gradient(90deg, ${accentColor} 0%, #1e1b4b 100%); color: #ffffff;`;
  } else if (templateStyle === 'elegant_terminal') {
    bodyBg = 'background-color: #030712; color: #f3f4f6; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;';
    cardStyle = 'background-color: #090d16; border: 2px solid #1f2937; box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.5); border-radius: 12px;';
    headerClass = 'background-color: #111827; border-bottom: 2px dashed #374151; color: #38bdf8;';
    styleCustoms = `
      * { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace !important; }
      .text-slate-500 { color: #9ca3af !important; }
      .bg-slate-50 { background-color: #111827 !important; border-color: #374151 !important; }
    `;
  }

  const isShiprocket = shipment.dispatchMethod === 'Shiprocket';

  const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Proof of Delivery - ${shipment.id}</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;700&display=swap" rel="stylesheet">
  <style>
    body {
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      margin: 0;
      padding: 40px 20px;
      ${bodyBg}
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      box-sizing: border-box;
    }
    .wrapper {
      width: 100%;
      max-width: 600px;
      margin: 0 auto;
    }
    .card {
      ${cardStyle}
      overflow: hidden;
    }
    .header {
      ${headerClass}
      padding: 24px;
      text-align: center;
      position: relative;
    }
    .header h1 {
      margin: 0;
      font-size: 18px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .badge {
      display: inline-block;
      margin-top: 10px;
      padding: 6px 12px;
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      border-radius: 9999px;
      background-color: #047857;
      color: #ffffff;
    }
    .content {
      padding: 28px;
    }
    .quote-box {
      background-color: #f8fafc;
      border-left: 4px solid ${accentColor};
      padding: 14px 18px;
      border-radius: 8px;
      margin-bottom: 24px;
      font-style: italic;
      color: #475569;
      font-size: 13px;
    }
    .brand-section {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 24px;
      padding-bottom: 16px;
      border-b: 1px solid #e2e8f0;
    }
    .brand-logo {
      background-color: #0f172a;
      color: white;
      font-size: 14px;
      padding: 6px 10px;
      border-radius: 6px;
      font-weight: bold;
    }
    .brand-name {
      font-size: 15px;
      font-weight: 800;
      letter-spacing: -0.01em;
      text-transform: uppercase;
      color: #0f172a;
    }
    .brand-address {
      font-size: 11px;
      color: #64748b;
      margin-top: 2px;
    }
    .details-grid {
      display: grid;
      gap: 14px;
      margin-bottom: 24px;
    }
    .detail-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 8px;
      border-bottom: 1px solid #f1f5f9;
      font-size: 12px;
    }
    .detail-label {
      color: #64748b;
    }
    .detail-value {
      font-weight: 600;
      color: #0f172a;
    }
    .mono {
      font-family: 'JetBrains Mono', monospace;
      font-size: 11px;
    }
    .protocol-box {
      background-color: #f0fdf4;
      border: 1px dashed #bbf7d0;
      border-radius: 10px;
      padding: 14px;
      margin-bottom: 24px;
      color: #166534;
      font-size: 12px;
      line-height: 1.5;
    }
    .protocol-title {
      font-weight: 700;
      text-transform: uppercase;
      font-size: 9px;
      letter-spacing: 0.1em;
      margin-bottom: 4px;
      color: #15803d;
    }
    .footer {
      padding: 18px 28px;
      background-color: #f8fafc;
      border-top: 1px solid #e2e8f0;
      font-size: 10px;
      color: #64748b;
      line-height: 1.5;
    }
    .actions {
      display: flex;
      justify-content: center;
      gap: 12px;
      margin-top: 24px;
    }
    .btn {
      padding: 10px 18px;
      font-size: 12px;
      font-weight: 600;
      border-radius: 8px;
      cursor: pointer;
      border: none;
      transition: all 0.2s;
    }
    .btn-primary {
      background-color: #0f172a;
      color: white;
    }
    .btn-primary:hover {
      background-color: #1e293b;
    }
    .btn-secondary {
      background-color: #e2e8f0;
      color: #334155;
    }
    .btn-secondary:hover {
      background-color: #cbd5e1;
    }
    ${styleCustoms}

    @media print {
      body {
        background: white;
        color: black;
        padding: 0;
      }
      .actions {
        display: none;
      }
      .card {
        box-shadow: none;
        border: 1px solid black;
      }
    }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="card">
      <div class="header">
        <h1>${isShiprocket ? 'Shiprocket Verified POD' : 'Porter Hyperlocal POD'}</h1>
        <div class="badge">DELIVERY VERIFIED</div>
      </div>
      <div class="content">
        <div class="quote-box">
          "${headerNote}"
        </div>

        <div class="brand-section">
          <div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <span class="brand-logo">${logoText}</span>
              <span class="brand-name">${companyName}</span>
            </div>
            ${shipment.senderAddress ? `<div class="brand-address">Sender: ${shipment.senderAddress}</div>` : ''}
          </div>
        </div>

        <div class="details-grid">
          <div class="detail-row">
            <span class="detail-label">Consignee Name:</span>
            <span class="detail-value" style="color: #0f172a;">${shipment.pod.receiverName}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Waybill AWB Code:</span>
            <span class="detail-value mono">${shipment.id}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Delivery Timestamp:</span>
            <span class="detail-value mono" style="color: #059669; font-weight: bold;">${shipment.pod.deliveryDate} @ ${shipment.pod.deliveryTime}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Destination Address:</span>
            <span class="detail-value" style="font-size: 11px; text-align: right; max-width: 60%;">${shipment.receiverAddress}, ${shipment.city}, ${shipment.state} - ${shipment.pincode}</span>
          </div>
        </div>

        ${isShiprocket ? `
          <div class="protocol-box" style="background-color: #f0fdf4; border-color: #bbf7d0; color: #166534;">
            <div class="protocol-title">✓ OTP Verification Check</div>
            Handover securely validated and authorized via digital SMS OTP verification code sent to designated consignee cell number: <strong>${shipment.pod.otpReceiverMobile || shipment.receiverMobile}</strong>. Delivered via <strong>${shipment.pod.courierName || 'Shiprocket Partner'}</strong>.
          </div>
        ` : `
          <div class="protocol-box" style="background-color: #f5f3ff; border-color: #ddd6fe; color: #5b21b6;">
            <div class="protocol-title" style="color: #6d28d9;">✓ Driver Handover Metrix</div>
            Cargo vehicle tracking dispatched via Porter Hyperlocal. 
            <div style="margin-top: 6px; font-size: 11px;">
              <strong>Driver:</strong> ${shipment.pod.driverName || 'Rajesh Kumar'} (${shipment.pod.driverPhone || '+91 91100 22334'})<br>
              <strong>Vehicle Registration:</strong> <span class="mono" style="background: #eedeff; padding: 2px 6px; border-radius: 4px;">${shipment.pod.vehicleNumber || 'KA-03-HL-9011'}</span>
            </div>
          </div>
        `}
      </div>

      <div class="footer">
        <strong>FOOTNOTE STAMP:</strong> ${footerNote}
        <div style="margin-top: 10px; font-size: 9px; text-align: center; color: #94a3b8; font-family: monospace;">
          SECURE TRANSACTIONS ID: GEN-${shipment.id}-${shipment.pod.deliveryDate.replace(/-/g, '')}
        </div>
      </div>
    </div>

    <div class="actions">
      <button class="btn btn-primary" onclick="window.print()">Print POD (Save to PDF)</button>
      <button class="btn btn-secondary" onclick="window.close()">Close Document</button>
    </div>
  </div>
</body>
</html>
  `;

  // Standard Blob file triggered download
  const blob = new Blob([htmlContent], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  
  // Prompt standard trigger anchor
  const link = document.createElement('a');
  link.href = url;
  link.download = `POD_Certificate_${shipment.id}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
