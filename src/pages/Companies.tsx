import { useCallback, useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Alert, Box, Button, Chip, FormControl, InputLabel, MenuItem, Paper, Select, Switch, Table, TableBody, TableCell,
  TableHead, TablePagination, TableRow, TextField, Typography
} from "@mui/material";
import { api } from "../api";

type Company = {
  id: number; name: string; cnpj: string | null; is_mei: boolean; published: boolean; origin: string; city_name: string;
  city_slug: string; category_name: string | null; show_phone: boolean; show_email: boolean; show_legal_name: boolean;
};
type Page = { total: number; items: Company[] };

export default function Companies() {
  const [q, setQ] = useState("");
  const [city, setCity] = useState("");
  const [mei, setMei] = useState("");
  const [page, setPage] = useState(0);
  const [data, setData] = useState<Page>({ total: 0, items: [] });
  const [cities, setCities] = useState<{ slug: string; name: string }[]>([]);
  const [msg, setMsg] = useState("");
  const perPage = 30;

  const load = useCallback(() => {
    const qs = new URLSearchParams({ page: String(page + 1), perPage: String(perPage) });
    if (q) qs.set("q", q);
    if (city) qs.set("city", city);
    if (mei) qs.set("mei", mei);
    api<Page>(`/companies?${qs}`).then(setData).catch(e => setMsg(e.message));
  }, [q, city, mei, page]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { api<any>("/stats").then(s => setCities(s.byCity.map((c: any) => ({ slug: c.slug ?? c.name, name: c.name })))).catch(() => {}); }, []);

  async function toggle(c: Company, field: "published" | "show_phone" | "show_email" | "show_legal_name") {
    await api(`/companies/${c.id}`, { method: "PATCH", body: { [field]: !c[field] } });
    setData(d => ({ ...d, items: d.items.map(i => (i.id === c.id ? { ...i, [field]: !c[field] } : i)) }));
  }

  async function bulk(field: string, value: boolean) {
    const alvo = `${city ? "cidade filtrada" : "TODAS as cidades"}${mei ? (mei === "true" ? ", só MEI" : ", sem MEI") : ""}`;
    if (!confirm(`Definir "${field}" = ${value} para ${alvo}?`)) return;
    const r = await api<{ updated: number }>("/companies/bulk-visibility", {
      method: "POST", body: { field, value, ...(city ? { city } : {}), ...(mei ? { mei: mei === "true" } : {}) }
    });
    setMsg(`${r.updated} empresas atualizadas.`);
    load();
  }

  return (
    <>
      <Typography variant="h5" gutterBottom>Empresas</Typography>
      {msg && <Alert sx={{ mb: 2 }} onClose={() => setMsg("")}>{msg}</Alert>}
      <Box sx={{ display: "flex", gap: 2, mb: 2, flexWrap: "wrap" }}>
        <TextField size="small" label="Nome ou CNPJ" value={q} onChange={e => { setQ(e.target.value); setPage(0); }} />
        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel>Cidade</InputLabel>
          <Select label="Cidade" value={city} onChange={e => { setCity(e.target.value); setPage(0); }}>
            <MenuItem value="">Todas</MenuItem>
            {cities.map(c => <MenuItem key={c.slug} value={c.slug}>{c.name}</MenuItem>)}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 140 }}>
          <InputLabel>MEI</InputLabel>
          <Select label="MEI" value={mei} onChange={e => { setMei(e.target.value); setPage(0); }}>
            <MenuItem value="">Todos</MenuItem><MenuItem value="true">Só MEI</MenuItem><MenuItem value="false">Sem MEI</MenuItem>
          </Select>
        </FormControl>
        <Button variant="outlined" onClick={() => bulk("show_phone", true)}>Mostrar telefones (filtro)</Button>
        <Button variant="outlined" onClick={() => bulk("show_phone", false)}>Ocultar telefones (filtro)</Button>
        <Button variant="outlined" onClick={() => bulk("show_email", true)}>Mostrar e-mails (filtro)</Button>
        <Button variant="outlined" onClick={() => bulk("show_email", false)}>Ocultar e-mails (filtro)</Button>
      </Box>
      <Paper sx={{ overflowX: "auto" }}>
        <Table size="small">
          <TableHead><TableRow>
            <TableCell>Empresa</TableCell><TableCell>Cidade</TableCell><TableCell>Categoria</TableCell><TableCell>Origem</TableCell>
            <TableCell align="center">Publicada</TableCell><TableCell align="center">Telefone</TableCell>
            <TableCell align="center">E-mail</TableCell><TableCell align="center">Razão social</TableCell>
          </TableRow></TableHead>
          <TableBody>
            {data.items.map(c => (
              <TableRow key={c.id} hover>
                <TableCell>
                  <RouterLink to={`/empresas/${c.id}`}>{c.name}</RouterLink> {c.is_mei && <Chip size="small" label="MEI" />}
                </TableCell>
                <TableCell>{c.city_name}</TableCell><TableCell>{c.category_name}</TableCell><TableCell>{c.origin}</TableCell>
                {(["published", "show_phone", "show_email", "show_legal_name"] as const).map(f => (
                  <TableCell key={f} align="center"><Switch size="small" checked={c[f]} onChange={() => toggle(c, f)} /></TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <TablePagination component="div" count={data.total} page={page} rowsPerPage={perPage} rowsPerPageOptions={[perPage]}
          onPageChange={(_, p) => setPage(p)} />
      </Paper>
    </>
  );
}
