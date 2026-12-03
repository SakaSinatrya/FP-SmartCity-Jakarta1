import { DensityFactors, WasteCategory } from '../types/smartWaste';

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
    pointsPerKg: 0,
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

export const BANK_SAMPAH_CATALOG = [
  {
    id: 'RWD-01',
    title: 'Voucher Sembako Koperasi RW (Rp 15.000)',
    pointsCost: 1500,
    provider: 'BSU Cempaka Bersih RW 04',
  },
  {
    id: 'RWD-02',
    title: 'Saldo JakCard / Kartu Uang Elektronik Rp 20.000',
    pointsCost: 2000,
    provider: 'Mitra Bank DKI Smart Economy',
  },
  {
    id: 'RWD-03',
    title: 'Pupuk Kompos Organik TPS 5 kg',
    pointsCost: 800,
    provider: 'Rumah Kompos Sudin LH Jakpus',
  },
  {
    id: 'RWD-04',
    title: 'Token Listrik PLN Prabayar Rp 25.000',
    pointsCost: 2400,
    provider: 'BSU Cempaka Bersih RW 04',
  },
];
