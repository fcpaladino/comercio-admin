import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, Box, Button, Paper, TextField, Typography } from "@mui/material";
import { api, setToken } from "../api";

export default function Login() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const r = await api<{ token: string }>("/login", { method: "POST", body: { email, password } });
      setToken(r.token);
      nav("/");
    } catch (err) { setError((err as Error).message); }
  }

  return (
    <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
      <Paper component="form" onSubmit={submit} sx={{ p: 4, width: 360, display: "grid", gap: 2 }}>
        <Typography variant="h5">Entrar</Typography>
        {error && <Alert severity="error">{error}</Alert>}
        <TextField label="E-mail" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
        <TextField label="Senha" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
        <Button type="submit" variant="contained">Entrar</Button>
      </Paper>
    </Box>
  );
}
