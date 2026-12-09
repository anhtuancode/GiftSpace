// frontend/src/features/payment/utils/bank-bins.ts

const BANK_NAME_MAP: Record<string, string> = {
  "970422": "MB Bank (Quân Đội)",
  MB: "MB Bank (Quân Đội)",
  "970436": "Vietcombank",
  VCB: "Vietcombank",
  "970407": "Techcombank",
  TCB: "Techcombank",
  "970415": "VietinBank",
  ICB: "VietinBank",
  "970418": "BIDV",
  BIDV: "BIDV",
  "970405": "Agribank",
  VBA: "Agribank",
  "970416": "ACB (Á Châu)",
  ACB: "ACB (Á Châu)",
  "970423": "TPBank",
  TPB: "TPBank",
  "970432": "VPBank",
  VPB: "VPBank",
  "970403": "Sacombank",
  STB: "Sacombank",
  "970448": "OCB (Phương Đông)",
  OCB: "OCB (Phương Đông)",
  "970441": "VIB (Quốc Tế)",
  VIB: "VIB (Quốc Tế)",
  "970437": "HDBank",
  HDB: "HDBank",
  "970426": "MSB (Hàng Hải)",
  MSB: "MSB (Hàng Hải)",
  "970454": "BVBank (Bản Việt)",
  "970443": "SHB (Sài Gòn - Hà Nội)",
  SHB: "SHB (Sài Gòn - Hà Nội)",
  "970431": "Eximbank",
  EIB: "Eximbank",
  "970449": "LPBank",
  LPB: "LPBank",
  "970428": "Nam A Bank",
  "970429": "SCB",
  "970406": "DongA Bank",
  "970414": "OceanBank",
  "970427": "VietABank",
  "970438": "BaoViet Bank",
};

export function resolveBankDisplayName(binOrCode?: string | null): string {
  if (!binOrCode) return "Ngân hàng nội địa (VietQR)";
  const normalized = String(binOrCode).trim().toUpperCase();
  return BANK_NAME_MAP[normalized] || normalized;
}
