import { Link as RouterLink, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { AppBar, Box, Button, Container, Toolbar, Typography } from "@mui/material";
import { getToken, setToken } from "./api";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Companies from "./pages/Companies";
import CompanyEdit from "./pages/CompanyEdit";
import Claims from "./pages/Claims";

function Layout({ children }: { children: React.ReactNode }) {
  const nav = useNavigate();
  return (
    <>
      <AppBar position="static" color="primary">
        <Toolbar sx={{ gap: 1 }}>
          <Typography variant="h6" sx={{ mr: 2 }}>Comércio Local · Admin</Typography>
          <Button color="inherit" component={RouterLink} to="/">Painel</Button>
          <Button color="inherit" component={RouterLink} to="/empresas">Empresas</Button>
          <Button color="inherit" component={RouterLink} to="/reivindicacoes">Reivindicações</Button>
          <Box sx={{ flex: 1 }} />
          <Button color="inherit" onClick={() => { setToken(null); nav("/login"); }}>Sair</Button>
        </Toolbar>
      </AppBar>
      <Container maxWidth="lg" sx={{ py: 3 }}>{children}</Container>
    </>
  );
}

function Private({ children }: { children: React.ReactNode }) {
  return getToken() ? <Layout>{children}</Layout> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Private><Dashboard /></Private>} />
      <Route path="/empresas" element={<Private><Companies /></Private>} />
      <Route path="/empresas/:id" element={<Private><CompanyEdit /></Private>} />
      <Route path="/reivindicacoes" element={<Private><Claims /></Private>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
