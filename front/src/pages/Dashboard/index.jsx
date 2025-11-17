import { useEffect, useState } from 'react';
import { getUsuarioLogado, isAdmin } from '../../services/auth/authService';
import { obterEstatisticas } from '../../services/stats/statsService';
import './dashboard.css';

export default function Dashboard() {
  const usuario = getUsuarioLogado();
  const [stats, setStats] = useState({
    atleticas: 0,
    campeonatos: 0,
    atletas: 0
  });
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const carregarEstatisticas = async () => {
      setCarregando(true);
      try {
        const dados = await obterEstatisticas();
        setStats(dados);
      } catch (error) {
        console.error('Erro ao carregar estatísticas:', error);
      } finally {
        setCarregando(false);
      }
    };

    carregarEstatisticas();
  }, []);

  return (
    <div className="dashboard-container">
      <div className="welcome-section">
        <h1>Bem-vindo, {usuario?.nome}! 👋</h1>
        <p>Gerencie seu sistema de campeonatos de forma eficiente</p>
      </div>

      {carregando ? (
        <div className="loading-stats">
          <p>Carregando estatísticas...</p>
        </div>
      ) : (
        <>
          {isAdmin() && (
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">🏆</div>
                <div className="stat-info">
                  <h3>{stats.atleticas}</h3>
                  <p>Atléticas Cadastradas</p>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon">🎯</div>
                <div className="stat-info">
                  <h3>{stats.campeonatos}</h3>
                  <p>Campeonatos Ativos</p>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon">👥</div>
                <div className="stat-info">
                  <h3>{stats.atletas}</h3>
                  <p>Atletas Registrados</p>
                </div>
              </div>
            </div>
          )}

          <div className="info-cards">
            <div className="info-card">
              <h3>📋 Acesso Rápido</h3>
              <p>Use o menu lateral para navegar entre as diferentes seções do sistema.</p>
            </div>

            {isAdmin() && (
              <div className="info-card">
                <h3>⚙️ Suas Permissões</h3>
                <ul>
                  <li>✅ Gerenciar Atléticas</li>
                  <li>✅ Criar e editar Campeonatos</li>
                  <li>✅ Associar Atléticas aos Campeonatos</li>
                </ul>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}