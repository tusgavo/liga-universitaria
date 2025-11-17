import { useNavigate } from 'react-router-dom';
import './styles.css';

export default function Home() {
  const navigate = useNavigate();

  const handleLogin = () => {
    navigate('/login');
  };

  return (
    <div className="landing-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-badge">
            <span className="badge-icon">🏆</span>
            <span className="badge-text">Sistema de Gestão Esportiva</span>
          </div>
          
          <h1 className="hero-title">
            Gerencie sua <span className="highlight">Atlética</span> de forma profissional
          </h1>
          
          <p className="hero-description">
            Plataforma completa para administração de atléticas universitárias. 
            Cadastre atletas, organize campeonatos e acompanhe o desempenho da sua equipe.
          </p>

          <div className="hero-actions">
            <button onClick={handleLogin} className="btn-primary">
              <span>Acessar Sistema</span>
              <svg width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
                <path fillRule="evenodd" d="M1 8a.5.5 0 0 1 .5-.5h11.793l-3.147-3.146a.5.5 0 0 1 .708-.708l4 4a.5.5 0 0 1 0 .708l-4 4a.5.5 0 0 1-.708-.708L13.293 8.5H1.5A.5.5 0 0 1 1 8z"/>
              </svg>
            </button>
          </div>

          <div className="hero-stats">
            <div className="stat-item">
              <div className="stat-icon">🏋️</div>
              <div className="stat-content">
                <span className="stat-number">500+</span>
                <span className="stat-label">Atletas Cadastrados</span>
              </div>
            </div>
            <div className="stat-item">
              <div className="stat-icon">🏫</div>
              <div className="stat-content">
                <span className="stat-number">50+</span>
                <span className="stat-label">Atléticas Ativas</span>
              </div>
            </div>
            <div className="stat-item">
              <div className="stat-icon">🏅</div>
              <div className="stat-content">
                <span className="stat-number">100+</span>
                <span className="stat-label">Campeonatos Organizados</span>
              </div>
            </div>
          </div>
        </div>

        <div className="hero-image">
          <div className="floating-card card-1">
            <div className="card-header">
              <span className="card-icon">⚽</span>
              <span className="card-title">Futsal</span>
            </div>
            <div className="card-body">
              <span className="card-label">Próximo jogo</span>
              <span className="card-value">Sábado, 15h</span>
            </div>
          </div>

          <div className="floating-card card-2">
            <div className="card-header">
              <span className="card-icon">🏀</span>
              <span className="card-title">Basquete</span>
            </div>
            <div className="card-body">
              <span className="card-label">Atletas</span>
              <span className="card-value">24 jogadores</span>
            </div>
          </div>

          <div className="floating-card card-3">
            <div className="card-header">
              <span className="card-icon">🏐</span>
              <span className="card-title">Vôlei</span>
            </div>
            <div className="card-body">
              <span className="card-label">Vitórias</span>
              <span className="card-value">18 jogos</span>
            </div>
          </div>

          <div className="hero-illustration">
            <div className="illustration-circle"></div>
            <div className="illustration-dots"></div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="section-header">
          <span className="section-badge">Recursos</span>
          <h2 className="section-title">Tudo que você precisa em um só lugar</h2>
          <p className="section-description">
            Ferramentas poderosas para gerenciar sua atlética de forma eficiente
          </p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon purple">
              <svg width="32" height="32" fill="currentColor" viewBox="0 0 16 16">
                <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"/>
                <path fillRule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8zm8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1z"/>
              </svg>
            </div>
            <h3 className="feature-title">Gestão de Atletas</h3>
            <p className="feature-description">
              Cadastre e gerencie todos os atletas da sua atlética com informações completas e organizadas.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon blue">
              <svg width="32" height="32" fill="currentColor" viewBox="0 0 16 16">
                <path d="M8 4a.5.5 0 0 1 .5.5V6a.5.5 0 0 1-1 0V4.5A.5.5 0 0 1 8 4zM3.732 5.732a.5.5 0 0 1 .707 0l.915.914a.5.5 0 1 1-.708.708l-.914-.915a.5.5 0 0 1 0-.707zM2 10a.5.5 0 0 1 .5-.5h1.586a.5.5 0 0 1 0 1H2.5A.5.5 0 0 1 2 10zm9.5 0a.5.5 0 0 1 .5-.5h1.5a.5.5 0 0 1 0 1H12a.5.5 0 0 1-.5-.5zm.754-4.246a.389.389 0 0 0-.527-.02L7.547 9.31a.91.91 0 1 0 1.302 1.258l3.434-4.297a.389.389 0 0 0-.029-.518z"/>
                <path fillRule="evenodd" d="M0 10a8 8 0 1 1 15.547 2.661c-.442 1.253-1.845 1.602-2.932 1.25C11.309 13.488 9.475 13 8 13c-1.474 0-3.31.488-4.615.911-1.087.352-2.49.003-2.932-1.25A7.988 7.988 0 0 1 0 10zm8-7a7 7 0 0 0-6.603 9.329c.203.575.923.876 1.68.63C4.397 12.533 6.358 12 8 12s3.604.532 4.923.96c.757.245 1.477-.056 1.68-.631A7 7 0 0 0 8 3z"/>
              </svg>
            </div>
            <h3 className="feature-title">Organização de Campeonatos</h3>
            <p className="feature-description">
              Crie e gerencie campeonatos, organize partidas e acompanhe resultados em tempo real.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon green">
              <svg width="32" height="32" fill="currentColor" viewBox="0 0 16 16">
                <path d="M1 2.5A1.5 1.5 0 0 1 2.5 1h3A1.5 1.5 0 0 1 7 2.5v3A1.5 1.5 0 0 1 5.5 7h-3A1.5 1.5 0 0 1 1 5.5v-3zM2.5 2a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5h-3zm6.5.5A1.5 1.5 0 0 1 10.5 1h3A1.5 1.5 0 0 1 15 2.5v3A1.5 1.5 0 0 1 13.5 7h-3A1.5 1.5 0 0 1 9 5.5v-3zm1.5-.5a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5h-3zM1 10.5A1.5 1.5 0 0 1 2.5 9h3A1.5 1.5 0 0 1 7 10.5v3A1.5 1.5 0 0 1 5.5 15h-3A1.5 1.5 0 0 1 1 13.5v-3zm1.5-.5a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5h-3zm6.5.5A1.5 1.5 0 0 1 10.5 9h3a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 9 13.5v-3zm1.5-.5a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5h-3z"/>
              </svg>
            </div>
            <h3 className="feature-title">Múltiplas Modalidades</h3>
            <p className="feature-description">
              Suporte para diversas modalidades esportivas: futsal, vôlei, basquete, handebol e muito mais.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon orange">
              <svg width="32" height="32" fill="currentColor" viewBox="0 0 16 16">
                <path d="M4 11H2v3h2v-3zm5-4H7v7h2V7zm5-5v12h-2V2h2zm-2-1a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1h-2zM6 7a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7zm-5 4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1v-3z"/>
              </svg>
            </div>
            <h3 className="feature-title">Relatórios e Estatísticas</h3>
            <p className="feature-description">
              Acompanhe o desempenho com relatórios detalhados e estatísticas completas.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon pink">
              <svg width="32" height="32" fill="currentColor" viewBox="0 0 16 16">
                <path d="M8 1a2 2 0 0 1 2 2v4H6V3a2 2 0 0 1 2-2zm3 6V3a3 3 0 0 0-6 0v4a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/>
              </svg>
            </div>
            <h3 className="feature-title">Segurança e Controle</h3>
            <p className="feature-description">
              Sistema seguro com controle de acesso por níveis: administradores e atléticas.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon teal">
              <svg width="32" height="32" fill="currentColor" viewBox="0 0 16 16">
                <path d="M0 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V4zm2-1a1 1 0 0 0-1 1v.217l7 4.2 7-4.2V4a1 1 0 0 0-1-1H2zm13 2.383-4.708 2.825L15 11.105V5.383zm-.034 6.876-5.64-3.471L8 9.583l-1.326-.795-5.64 3.47A1 1 0 0 0 2 13h12a1 1 0 0 0 .966-.741zM1 11.105l4.708-2.897L1 5.383v5.722z"/>
              </svg>
            </div>
            <h3 className="feature-title">Fácil Comunicação</h3>
            <p className="feature-description">
              Mantenha contato com atletas e coordenadores de forma simples e organizada.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-content">
          <h2 className="cta-title">Pronto para começar?</h2>
          <p className="cta-description">
            Junte-se às melhores atléticas universitárias que já utilizam nossa plataforma
          </p>
          <button onClick={handleLogin} className="btn-cta">
            Acessar Sistema Agora
            <svg width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
              <path fillRule="evenodd" d="M1 8a.5.5 0 0 1 .5-.5h11.793l-3.147-3.146a.5.5 0 0 1 .708-.708l4 4a.5.5 0 0 1 0 .708l-4 4a.5.5 0 0 1-.708-.708L13.293 8.5H1.5A.5.5 0 0 1 1 8z"/>
            </svg>
          </button>
        </div>

        <div className="cta-background">
          <div className="cta-circle cta-circle-1"></div>
          <div className="cta-circle cta-circle-2"></div>
          <div className="cta-circle cta-circle-3"></div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-section">
            <h3 className="footer-logo">🏆 AtléticaPro</h3>
            <p className="footer-description">
              Sistema completo para gestão de atléticas universitárias
            </p>
          </div>

          <div className="footer-section">
            <h4 className="footer-title">Recursos</h4>
            <ul className="footer-links">
              <li><a href="#features">Funcionalidades</a></li>
              <li><a href="#pricing">Planos</a></li>
              <li><a href="#docs">Documentação</a></li>
            </ul>
          </div>

          <div className="footer-section">
            <h4 className="footer-title">Suporte</h4>
            <ul className="footer-links">
              <li><a href="#help">Central de Ajuda</a></li>
              <li><a href="#contact">Contato</a></li>
              <li><a href="#faq">FAQ</a></li>
            </ul>
          </div>

          <div className="footer-section">
            <h4 className="footer-title">Legal</h4>
            <ul className="footer-links">
              <li><a href="#privacy">Privacidade</a></li>
              <li><a href="#terms">Termos de Uso</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; 2025 AtléticaPro. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
