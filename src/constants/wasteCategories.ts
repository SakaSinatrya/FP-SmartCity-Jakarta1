import { DensityFactors, WasteCategory } from '../types';

export interface CategoryMeta {
  key: WasteCategory;
  label: string;
  shortLabel: string;
  colorHex: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  badgeClass: string;
  defaultDensityKgM3: number;
  pergub77Mapping: string;
  pp81Mapping: string;
  pointsPerKg: number;
  examples: string;
}

export const WASTE_CATEGORIES: CategoryMeta[] = [
  {
    key: 'organik',
    label: 'Organik',
    shortLabel: 'ORG',
    colorHex: '#10B981',
    bgClass: 'bg-emerald-500',
    textClass: 'text-emerald-700',
    borderClass: 'border-emerald-500',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    defaultDensityKgM3: 350,
    pergub77Mapping: 'Sampah Mudah Terurai',
    pp81Mapping: 'Sampah yang Mudah Terurai oleh Proses Alam',
    pointsPerKg: 50,
    examples: 'Sisa makanan, daun, potongan sayur/buah',
  },
  {
    key: 'anorganik',
    label: 'Anorganik',
    shortLabel: 'ANO',
    colorHex: '#2563EB',
    bgClass: 'bg-blue-600',
    textClass: 'text-blue-700',
    borderClass: 'border-blue-600',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    defaultDensityKgM3: 150,
    pergub77Mapping: 'Sampah Daur Ulang',
    pp81Mapping: 'Sampah yang Dapat Diguna Ulang & Didaur Ulang (2 kategori)',
    pointsPerKg: 100,
    examples: 'Botol PET, kardus, kertas, kaleng aluminium',
  },
  {
    key: 'b3',
    label: 'B3 Rumah Tangga',
    shortLabel: 'B3',
    colorHex: '#DC2626',
    bgClass: 'bg-red-600',
    textClass: 'text-red-700',
    borderClass: 'border-red-600',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
    defaultDensityKgM3: 400,
    pergub77Mapping: 'Sampah B3 Rumah Tangga',
    pp81Mapping: 'Sampah Mengandung B3 & Limbah B3',
    pointsPerKg: 150,
    examples: 'Baterai bekas, lampu TL/LED, kemasan aerosol/obat',
  },
  {
    key: 'residu',
    label: 'Residu',
    shortLabel: 'RES',
    colorHex: '#64748B',
    bgClass: 'bg-slate-500',
    textClass: 'text-slate-700',
    borderClass: 'border-slate-500',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-300',
    defaultDensityKgM3: 250,
    pergub77Mapping: 'Sampah Residu',
    pp81Mapping: 'Sampah Lainnya (Residu)',
    pointsPerKg: 20,
    examples: 'Popok sekali pakai, kemasan multilayer kotor, puntung',
  },
];

export const CATEGORY_MAP: Record<WasteCategory, CategoryMeta> = {
  organik: WASTE_CATEGORIES[0],
  anorganik: WASTE_CATEGORIES[1],
  b3: WASTE_CATEGORIES[2],
  residu: WASTE_CATEGORIES[3],
};

export const DEFAULT_DENSITY_FACTORS: DensityFactors = {
  organik: 350,
  anorganik: 150,
  b3: 400,
  residu: 250,
};

export function convertKgToVolumeM3(
  weightKg: number,
  category: WasteCategory,
  densityFactors: DensityFactors = DEFAULT_DENSITY_FACTORS
): number {
  const factor = densityFactors[category] || DEFAULT_DENSITY_FACTORS[category];
  if (factor <= 0) return 0;
  return Number((weightKg / factor).toFixed(3));
}

export interface RewardCatalogItem {
  id: string;
  title: string;
  description: string;
  pointsCost: number;
  provider: string;
  voucherPrefix: string;
}

export const BANK_SAMPAH_CATALOG: RewardCatalogItem[] = [
  {
    id: 'RWD-01',
    title: 'Voucher Sembako BSU Rp25.000',
    description: 'Beras, minyak goreng, atau kebutuhan pokok di koperasi RW',
    pointsCost: 1000,
    provider: 'BSU Cempaka Bersih RW 04',
    voucherPrefix: 'BSU',
  },
  {
    id: 'RWD-02',
    title: 'Saldo E-Wallet / QRIS Rp20.000',
    description: 'Pencairan saldo dompet digital instan tanpa biaya admin',
    pointsCost: 1000,
    provider: 'Mitra Pembayaran Digital Jakpus',
    voucherPrefix: 'QRS',
  },
  {
    id: 'RWD-03',
    title: 'Potongan Iuran Kebersihan RW 1 Bulan',
    description: 'Bebas iuran pengangkutan gerobak RT/RW periode berjalan',
    pointsCost: 750,
    provider: 'Pengurus RW 04 Cempaka Putih Barat',
    voucherPrefix: 'IRW',
  },
  {
    id: 'RWD-04',
    title: 'Paket Kompos & Bibit Tanaman',
    description: 'Pupuk kompos organik 5 kg + bibit tanaman produktif',
    pointsCost: 400,
    provider: 'Rumah Kompos Sudin LH Jakpus',
    voucherPrefix: 'KMP',
  },
  {
    id: 'RWD-05',
    title: 'Token Listrik PLN Rp50.000',
    description: 'Kode token listrik prabayar 20 digit siap pakai',
    pointsCost: 2500,
    provider: 'BSU Cempaka Bersih RW 04',
    voucherPrefix: 'PLN',
  },
];
