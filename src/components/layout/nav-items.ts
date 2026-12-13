export interface NavItem {
  href: string;
  label: string;
  icon: string;
  description: string;
}

export const NAV_ITEMS: NavItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: "fa-gauge-high",
    description: "Rekap pelayanan dan aktivitas terbaru",
  },
  {
    href: "/laporan",
    label: "Input Laporan",
    icon: "fa-pen-to-square",
    description: "Formulir pelanggaran dan sengketa",
  },
  {
    href: "/cetak",
    label: "Cetak",
    icon: "fa-print",
    description: "Pratinjau dan unduh dokumen F4",
  },
  {
    href: "/arsip",
    label: "Arsip",
    icon: "fa-folder-open",
    description: "Dokumen tersimpan per pelapor/pemohon",
  },
  {
    href: "/pengaturan",
    label: "Pengaturan",
    icon: "fa-gear",
    description: "Akun, pegawai, dan tampilan",
  },
];

export function findNavItem(pathname: string): NavItem | undefined {
  return NAV_ITEMS.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
  );
}
