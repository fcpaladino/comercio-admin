// Exportação e leitura de CSV de imóveis. Separador ";" e BOM para abrir direto no Excel em português.
// Números saem com vírgula decimal; na leitura aceita "1.250,50", "1250.50" e "R$ 1.250".

export const TYPES: [string, string][] = [
  ['casa', 'Casa'], ['apartamento', 'Apartamento'], ['terreno', 'Terreno'], ['comercial', 'Imóvel comercial'],
  ['sala', 'Sala comercial'], ['chacara', 'Chácara/Sítio'], ['outro', 'Outro'],
];

export const FEATURES: [string, string][] = [
  ['mobiliado', 'Mobiliado'], ['pets', 'Aceita pets'], ['piscina', 'Piscina'], ['churrasqueira', 'Churrasqueira'],
  ['area_gourmet', 'Área gourmet'], ['jardim', 'Jardim'], ['quintal', 'Quintal'], ['varanda', 'Varanda/Sacada'],
  ['elevador', 'Elevador'], ['portaria', 'Portaria 24h'], ['condominio_fechado', 'Condomínio fechado'], ['academia', 'Academia'],
  ['salao_festas', 'Salão de festas'], ['playground', 'Playground'], ['ar_condicionado', 'Ar-condicionado'],
  ['armarios', 'Armários embutidos'], ['cozinha_planejada', 'Cozinha planejada'], ['energia_solar', 'Energia solar'],
  ['alarme', 'Alarme/Câmeras'], ['cerca_eletrica', 'Cerca elétrica'], ['murado', 'Murado'], ['esquina', 'De esquina'],
  ['escritura', 'Escritura registrada'], ['financiamento', 'Aceita financiamento'], ['permuta', 'Aceita permuta'],
];

const STATUS: [string, string][] = [['active', 'Ativo'], ['paused', 'Pausado'], ['closed', 'Vendido/Alugado']];
const PURPOSE: [string, string][] = [['venda', 'Venda'], ['aluguel', 'Aluguel']];

type Kind = 'text' | 'number' | 'int' | 'purpose' | 'type' | 'status' | 'features';
// Coluna do CSV -> campo da API. A ordem é a do arquivo exportado.
export const COLUMNS: { header: string; field: string; kind: Kind }[] = [
  { header: 'referencia', field: 'reference', kind: 'text' },
  { header: 'titulo', field: 'title', kind: 'text' },
  { header: 'finalidade', field: 'purpose', kind: 'purpose' },
  { header: 'tipo', field: 'type', kind: 'type' },
  { header: 'situacao', field: 'status', kind: 'status' },
  { header: 'cep', field: 'cep', kind: 'text' },
  { header: 'cidade', field: 'city_name', kind: 'text' },
  { header: 'uf', field: 'uf', kind: 'text' },
  { header: 'bairro', field: 'neighborhood', kind: 'text' },
  { header: 'endereco', field: 'address', kind: 'text' },
  { header: 'numero', field: 'address_number', kind: 'text' },
  { header: 'complemento', field: 'complement', kind: 'text' },
  { header: 'preco', field: 'price', kind: 'number' },
  { header: 'condominio', field: 'condo_fee', kind: 'number' },
  { header: 'iptu', field: 'iptu', kind: 'number' },
  { header: 'area_total', field: 'area_m2', kind: 'number' },
  { header: 'area_construida', field: 'built_area_m2', kind: 'number' },
  { header: 'quartos', field: 'bedrooms', kind: 'int' },
  { header: 'suites', field: 'suites', kind: 'int' },
  { header: 'banheiros', field: 'bathrooms', kind: 'int' },
  { header: 'vagas', field: 'parking', kind: 'int' },
  { header: 'andar', field: 'floor', kind: 'int' },
  { header: 'ano', field: 'year_built', kind: 'int' },
  { header: 'latitude', field: 'lat', kind: 'number' },
  { header: 'longitude', field: 'lng', kind: 'number' },
  { header: 'comodidades', field: 'features', kind: 'features' },
  { header: 'descricao', field: 'description', kind: 'text' },
  { header: 'telefone', field: 'contact_phone', kind: 'text' },
  { header: 'whatsapp', field: 'contact_whatsapp', kind: 'text' },
  { header: 'email', field: 'contact_email', kind: 'text' },
];

export const norm = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const lookup = (pairs: [string, string][], v: string) => {
  const n = norm(v);
  return pairs.find(([k, l]) => norm(k) === n || norm(l) === n)?.[0];
};

// ---------- exportação ----------

const cell = (v: unknown) => {
  const s = v == null ? '' : String(v);
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const decimal = (v: unknown) => (v == null || v === '' ? '' : String(Number(v)).replace('.', ','));

export function toCsv(rows: Record<string, any>[]): string {
  const lines = [COLUMNS.map((c) => c.header).join(';')];
  for (const r of rows) {
    lines.push(
      COLUMNS.map((c) => {
        const v = r[c.field];
        if (c.kind === 'number') return cell(decimal(v));
        if (c.kind === 'purpose') return cell(PURPOSE.find(([k]) => k === v)?.[1] ?? v);
        if (c.kind === 'type') return cell(TYPES.find(([k]) => k === v)?.[1] ?? v);
        if (c.kind === 'status') return cell(STATUS.find(([k]) => k === v)?.[1] ?? v);
        if (c.kind === 'features') return cell(((v as string[]) || []).map((k) => FEATURES.find(([x]) => x === k)?.[1] ?? k).join('|'));
        return cell(v);
      }).join(';')
    );
  }
  return `﻿${lines.join('\r\n')}\r\n`;
}

export function downloadCsv(name: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

export const TEMPLATE_ROW = {
  reference: 'CASA-001', title: 'Casa com 3 quartos e quintal', purpose: 'venda', type: 'casa', status: 'active', cep: '86800-000',
  city_name: 'Cambará', uf: 'PR', neighborhood: 'Centro', address: 'Rua das Flores', address_number: '123', price: 350000, area_m2: 250,
  bedrooms: 3, bathrooms: 2, parking: 2, features: ['piscina', 'quintal'], description: 'Casa ampla, bem localizada.',
  contact_whatsapp: '(43) 99999-0000',
};

// ---------- leitura ----------

/** Lê CSV com aspas, ";" ou "," como separador (detecta pelo cabeçalho) e quebras de linha dentro de campos. */
export function parseCsv(text: string): string[][] {
  const src = text.replace(/^﻿/, '');
  const firstLine = src.split(/\r?\n/, 1)[0] || '';
  const sep = (firstLine.match(/;/g) || []).length >= (firstLine.match(/,/g) || []).length ? ';' : ',';
  const rows: string[][] = [];
  let row: string[] = [];
  let cur = '';
  let q = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (q) {
      if (ch === '"') {
        if (src[i + 1] === '"') { cur += '"'; i++; } else q = false;
      } else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === sep) { row.push(cur); cur = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++;
      row.push(cur); cur = '';
      rows.push(row); row = [];
    } else cur += ch;
  }
  if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

const toNumber = (raw: string): number | null | undefined => {
  let s = raw.replace(/R\$|\s|m²|m2/gi, '');
  if (!s) return null;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); // 1.250,50 -> 1250.50
  const n = Number(s);
  return Number.isFinite(n) ? n : undefined;
};

export type ParsedRow = { line: number; item: Record<string, any>; errors: string[] };
export type ParsedFile = { rows: ParsedRow[]; unknown: string[]; missing: string[]; fatal?: string };

/** Converte o arquivo em itens da API. Só as colunas presentes viram campos (na atualização, o resto fica como está). */
export function parseProperties(text: string): ParsedFile {
  const table = parseCsv(text);
  if (table.length < 2) return { rows: [], unknown: [], missing: [], fatal: 'O arquivo precisa ter o cabeçalho e ao menos um imóvel.' };

  const byHeader = new Map(COLUMNS.map((c) => [norm(c.header), c]));
  const cols = table[0].map((h) => byHeader.get(norm(h)));
  const unknown = table[0].filter((_, i) => !cols[i] && table[0][i].trim());
  if (!cols.some((c) => c?.field === 'reference')) {
    return { rows: [], unknown, missing: [], fatal: 'Falta a coluna "referencia", usada para criar ou atualizar cada imóvel.' };
  }

  const rows: ParsedRow[] = table.slice(1).map((cells, idx) => {
    const item: Record<string, any> = {};
    const errors: string[] = [];
    cols.forEach((c, i) => {
      if (!c) return;
      const raw = (cells[i] ?? '').trim();
      switch (c.kind) {
        case 'text':
          item[c.field] = c.field === 'uf' ? raw.toUpperCase() : raw;
          break;
        case 'number':
        case 'int': {
          const n = toNumber(raw);
          if (n === undefined) errors.push(`${c.header}: "${raw}" não é um número`);
          else if (c.kind === 'int' && n !== null && !Number.isInteger(n)) errors.push(`${c.header}: use número inteiro`);
          else item[c.field] = n;
          break;
        }
        case 'purpose':
        case 'type':
        case 'status': {
          if (!raw) break; // vazio: não altera (atualização) / usa o padrão
          const list = c.kind === 'purpose' ? PURPOSE : c.kind === 'type' ? TYPES : STATUS;
          const v = lookup(list, raw);
          if (v) item[c.field] = v;
          else errors.push(`${c.header}: "${raw}" não existe (use ${list.map(([, l]) => l).join(', ')})`);
          break;
        }
        case 'features': {
          const keys: string[] = [];
          for (const part of raw.split(/[|]/).map((x) => x.trim()).filter(Boolean)) {
            const k = lookup(FEATURES, part);
            if (k) keys.push(k);
            else errors.push(`comodidades: "${part}" não existe`);
          }
          item.features = keys;
          break;
        }
        default:
      }
    });
    if (!item.reference) errors.push('referencia: obrigatória');
    return { line: idx + 2, item, errors };
  });

  return { rows, unknown, missing: [] };
}
