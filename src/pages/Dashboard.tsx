import { useEffect, useState } from "react";
import { Alert, Paper, Table, TableBody, TableCell, TableHead, TableRow, Typography } from "@mui/material";
import { api } from "../api";

type Row = { name: string; uf: string; total: number; published: number; mei: number; hidden_contacts: number; no_geo: number };

export default function Dashboard() {
  const [data, setData] = useState<{ byCity: Row[]; pendingClaims: number } | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { api("/stats").then(setData).catch(e => setError(e.message)); }, []);
  if (error) return <Alert severity="error">{error}</Alert>;
  if (!data) return <Typography>Carregando...</Typography>;
  return (
    <>
      <Typography variant="h5" gutterBottom>Painel</Typography>
      <Typography gutterBottom>Reivindicações pendentes: <b>{data.pendingClaims}</b></Typography>
      <Paper sx={{ overflowX: "auto" }}>
        <Table size="small">
          <TableHead><TableRow>
            <TableCell>Cidade</TableCell><TableCell align="right">Empresas</TableCell><TableCell align="right">Publicadas</TableCell>
            <TableCell align="right">MEI</TableCell><TableCell align="right">Com contato oculto</TableCell><TableCell align="right">Sem coordenadas</TableCell>
          </TableRow></TableHead>
          <TableBody>
            {data.byCity.map(r => (
              <TableRow key={r.name}>
                <TableCell>{r.name}-{r.uf}</TableCell>
                <TableCell align="right">{r.total}</TableCell><TableCell align="right">{r.published}</TableCell>
                <TableCell align="right">{r.mei}</TableCell><TableCell align="right">{r.hidden_contacts}</TableCell>
                <TableCell align="right">{r.no_geo}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </>
  );
}
