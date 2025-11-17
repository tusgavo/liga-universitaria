import './global.css';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AdminRoute, AtleticaRoute } from './components/ProtectedRoute';
import Layout from './components/Layout';

import Home from './pages/Home';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import CadastroCampeonato from './pages/CadastroCampeonato';
import CadastroAtleta from './pages/CadastroAtleta';
import CadastroAtletica from './pages/CadastroAtletica';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rota pública - Home Page */}
        <Route path="/" element={<Home />} />
        
        {/* Rota de Login */}
        <Route path="/login" element={<Login />} />

        {/* Rotas do Administrador */}
        <Route 
          path="/admin/dashboard" 
          element={
            <AdminRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </AdminRoute>
          } 
        />
        <Route 
          path="/admin/atleticas" 
          element={
            <AdminRoute>
              <Layout>
                <CadastroAtletica />
              </Layout>
            </AdminRoute>
          } 
        />
        <Route 
          path="/admin/atletas" 
          element={
            <AdminRoute>
              <Layout>
                <CadastroAtleta />
              </Layout>
            </AdminRoute>
          } 
        />
        <Route 
          path="/admin/campeonatos" 
          element={
            <AdminRoute>
              <Layout>
                <CadastroCampeonato />
              </Layout>
            </AdminRoute>
          } 
        />

        {/* Rotas da Atlética */}
        <Route 
          path="/atletica/atletas" 
          element={
            <AtleticaRoute>
              <Layout>
                <CadastroAtleta />
              </Layout>
            </AtleticaRoute>
          } 
        />

        {/* Rota 404 - redireciona para home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;