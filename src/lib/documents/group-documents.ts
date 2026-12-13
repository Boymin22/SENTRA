import type { DocumentDto } from "@/types/api";

export interface PersonGroup {
  key: string;
  nama: string;
  category: string;
  latest: DocumentDto;
  items: DocumentDto[];
  modelCodes: string[];
}

function displayName(item: DocumentDto) {
  const nama = String(item.pelapor || "").trim();
  return !nama || nama === "-" ? "Tanpa Nama Pelapor" : nama;
}

function personKey(item: DocumentDto) {
  const nama = displayName(item).toLowerCase().replace(/\s+/g, " ").trim();
  return `${item.category}|${nama}`;
}

function modelOrder(code: string) {
  const order = ["B1", "B3", "B3_1", "B4"];
  const index = order.indexOf(code);
  if (index >= 0) return index;
  const pspp = /^PSPP(\d+)$/.exec(code);
  if (pspp) return 100 + Number(pspp[1]);
  return 999;
}

export function groupDocumentsByPerson(documents: DocumentDto[]): PersonGroup[] {
  const groups = new Map<string, PersonGroup>();

  for (const item of documents) {
    const key = personKey(item);
    const existing = groups.get(key);
    if (existing) {
      existing.items.push(item);
      continue;
    }
    groups.set(key, {
      key,
      nama: displayName(item),
      category: item.category,
      latest: item,
      items: [item],
      modelCodes: [],
    });
  }

  return Array.from(groups.values()).map((group) => {
    group.items.sort((a, b) => {
      const diff = modelOrder(a.model) - modelOrder(b.model);
      if (diff !== 0) return diff;
      return String(a.nomor || "").localeCompare(String(b.nomor || ""));
    });
    group.modelCodes = Array.from(new Set(group.items.map((item) => item.model)));
    group.latest = group.items[group.items.length - 1] ?? group.latest;
    return group;
  });
}

export function formatModelCode(code: string) {
  if (code === "B3_1") return "B.3.1";
  if (/^PSPP\d+$/.test(code)) return `PSPP ${code.slice(4)}`;
  if (/^B\d+$/.test(code)) return `B.${code.slice(1)}`;
  return code || "-";
}
