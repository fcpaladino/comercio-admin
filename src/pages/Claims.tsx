import { useCallback, useEffect, useState } from "react";
import { Alert, Button, Paper, Table, TableBody, TableCell, TableHead, TableRow, Typography } from "@mui/material";
import { api } from "../api";

type Claim = { id: number; company_name: string; name: string; email: string; phone: string | null; message: string | null; created_at: string };

export default function Claims() {
  const [items, setItems] = useState<Claim[]>([]);
  const [error, setError] = useState("");
  const load = useCallback(() => { api<Claim[]>("/claims?status=pending").then(setItems).catch(e => setError(e.message)); }, []);
  useEffect(() => { load(); }, [load]);

  async function resolve(id: number, status: "approved" | "rejected") {
    await api(`/claims/${id}`, { method: "PATCH", body: { status } });
    load();
  }

  return (
    <>
      <Typography variant="h5" gutterBottom>Reivindicações pendentes</Typography>
      {error && <Alert severity="error">{error}</Alert>}
      <Paper sx={{ overflowX: "auto" }}>
        <Table size="small">
          <TableHead><TableRow>
            <TableCell>Empresa</TableCell><TableCell>Solicitante</TableCell><TableCell>Mensagem</TableCell><TableCell>Data</TableCell><TableCell />
          </TableRow></TableHead>
          <TableBody>
            {items.map(c => (
              <TableRow key={c.id}>
                <TableCell>{c.company_name}</TableCell>
                <TableCell>{c.name}<br />{c.email}{c.phone ? ` · ${c.phone}` : ""}</TableCell>
                <TableCell>{c.message}</TableCell>
                <TableCell>{new Date(c.created_at).toLocaleString("pt-BR")}</TableCell>
                <TableCell>
                  <Button size="small" onClick={() => resolve(c.id, "approved")}>Aprovar</Button>
                  <Button size="small" color="error" onClick={() => resolve(c.id, "rejected")}>Rejeitar</Button>
                </TableCell>
              </TableRow>
            ))}
            {!items.length && <TableRow><TableCell colSpan={5}>Nenhuma pendência.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </Paper>
    </>
  );
}
