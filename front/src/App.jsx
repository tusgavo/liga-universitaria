import './global.css';
// import './App.css';
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import Home from "./pages/Home";
import CadastroCampeonato from "./pages/CadastroCampeonato";
import CadastroAtleta from "./pages/CadastroAtleta";
import CadastroAtletica from "./pages/CadastroAtletica";
import logo from './assets/images/logo.png';

function App() {
  return (
    <Router>
      <nav className="main-nav">
        <div className="nav-container">
          <div className="nav-brand">
            {/* <img src={logo} alt="Logo" className="nav-logo-img" /> */}
            <h1 className="nav-logo">Nome do app</h1>
          </div>
          <div className="nav-links">
            <Link to="/" className="nav-link">Home</Link>
            <Link to="/cadastro-campeonato" className="nav-link">Cadastro Campeonato</Link>
            <Link to="/cadastro-atleta" className="nav-link">Cadastro Atleta</Link>
            <Link to="/cadastro-atletica" className="nav-link">Cadastro Atlética</Link>
          </div>
        </div>
      </nav>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/cadastro-campeonato" element={<CadastroCampeonato />} />
        <Route path="/cadastro-atleta" element={<CadastroAtleta />} />
        <Route path="/cadastro-atletica" element={<CadastroAtletica />} />
      </Routes>
    </Router>
  );
}

export default App;