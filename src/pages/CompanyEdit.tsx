import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Alert, Box, Button, FormControlLabel, Paper, Switch, TextField, Typography } from "@mui/material";
import { api } from "../api";

const TEXT = ["name", "trade_name", "legal_name", "phone", "phone2", "email", "website", "short_type", "seo_title", "seo_description", "summary", "description"] as const;
const FLAGS: [string, string][] = [
  ["published", "Publicada"], ["show_phone", "Exibir telefone"], ["show_email", "Exibir e-mail"],
  ["show_legal_name", "Exibir razão social"], ["show_cnpj", "Exibir CNPJ"], ["show_address", "Exibir endereço"],
  ["indexable", "Indexável no Google"], ["claimed", "Reivindicada"]
];
const LABEL: Record<string, string> = {
  name: "Nome", trade_name: "Nome fantasia", legal_name: "Razão social", phone: "Telefone", phone2: "Telefone 2", email: "E-mail",
  website: "Site", short_type: "Tipo", seo_title: "Título SEO", seo_description: "Descrição SEO", summary: "Resumo", description: "Descrição"
};

export default function CompanyEdit() {
  const { id } = useParams();
  const nav = useNavigate();
  const [c, setC] = useState<any>(null);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => { api(`/companies/${id}`).then(setC).catch(e => setMsg({ type: "error", text: e.message })); }, [id]);
  if (!c) return msg ? <Alert severity="error">{msg.text}</Alert> : <Typography>Carregando...</Typography>;

  async function save() {
    const body: Record<string, unknown> = {};
    for (const k of TEXT) body[k] = c[k] === "" ? null : c[k];
    for (const [k] of FLAGS) body[k] = c[k];
    try { await api(`/companies/${id}`, { method: "PATCH", body }); setMsg({ type: "success", text: "Salvo." }); }
    catch (e) { setMsg({ type: "error", text: (e as Error).message }); }
  }

  return (
    <Paper sx={{ p: 3, display: "grid", gap: 2 }}>
      <Typography variant="h5">{c.name} <small>({c.city_name})</small></Typography>
      <Typography variant="body2" color="text.secondary">CNPJ: {c.cnpj || "—"} · Origem: {c.origin} · MEI: {c.is_mei ? "sim" : "não"}
        {c.presence ? ` · Presença digital: ${c.presence.score}/${c.presence.score_max}` : ""}</Typography>
      {msg && <Alert severity={msg.type} onClose={() => setMsg(null)}>{msg.text}</Alert>}
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
        {FLAGS.map(([k, label]) => (
          <FormControlLabel key={k} label={label} control={<Switch checked={!!c[k]} onChange={e => setC({ ...c, [k]: e.target.checked })} />} />
        ))}
      </Box>
      {TEXT.map(k => (
        <TextField key={k} label={LABEL[k]} value={c[k] ?? ""} onChange={e => setC({ ...c, [k]: e.target.value })}
          multiline={k === "description" || k === "summary" || k === "seo_description"} />
      ))}
      <Box sx={{ display: "flex", gap: 2 }}>
        <Button variant="contained" onClick={save}>Salvar</Button>
        <Button onClick={() => nav("/empresas")}>Voltar</Button>
      </Box>
    </Paper>
  );
}
