import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { 
  obterAtletas, 
  criarAtleta, 
  atualizarAtleta, 
  deletarAtleta,
  verificarAutenticacao,
  obterUsuarioLogado
} from '../../services/atletas/atletasService';
import { obterAtleticas } from '../../services/atleticas/atleticasService';
import { isAdmin } from '../../services/auth/authService';
import Modal from './Modal';
import './styles.css';

const mostrarErro = (titulo, mensagem) => {
  Swal.fire({
    icon: 'error',
    title: titulo,
    text: mensagem,
    confirmButtonText: 'OK'
  });
};

const mostrarSucesso = (mensagem) => {
  return Swal.fire({
    icon: 'success',
    title: 'Sucesso!',
    text: mensagem,
    confirmButtonText: 'OK'
  });
};

// Adicione as modalidades disponíveis no topo do componente
const MODALIDADES_DISPONIVEIS = [
  'Futsal',
  'Futebol',
  'Vôlei',
  'Basquete',
  'Handebol',
  'Natação',
  'Tênis',
  'Xadrez',
  'E-sports'
];

export default function CadastroAtleta() {
  const navigate = useNavigate();
  const [atleticas, setAtleticas] = useState([]);
  const [atletas, setAtletas] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [modalAberto, setModalAberto] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [filtroAtletica, setFiltroAtletica] = useState('todas'); // Novo estado para filtro
  const [usuarioAtual, setUsuarioAtual] = useState(null);

  const [formData, setFormData] = useState({
    nome: '',
    cpf: '',
    rg: '',
    data_nascimento: '',
    telefone: '',
    curso: '',
    semestre: '',
    atletica_id: '',
    modalidades: []
  });

  useEffect(() => {
    if (!verificarAutenticacao()) {
      Swal.fire({
        icon: 'warning',
        title: 'Sessão expirada',
        text: 'Por favor, faça login novamente.',
        confirmButtonText: 'OK'
      }).then(() => {
        navigate('/login');
      });
      return;
    }

    const usuario = obterUsuarioLogado();
    setUsuarioAtual(usuario);
    console.log('Usuário logado:', usuario);

    carregarAtletas();
    
    // Carrega atléticas se for admin
    if (usuario?.tipo === 'admin') {
      carregarAtleticas();
    }
  }, [navigate]);

  const carregarAtleticas = async () => {
    try {
      const data = await obterAtleticas();
      setAtleticas(data);
    } catch (error) {
      console.error('Erro ao carregar atléticas:', error);
      mostrarErro('Erro!', 'Erro ao carregar atléticas.');
    }
  };

  const carregarAtletas = async () => {
    setCarregando(true);
    try {
      const data = await obterAtletas();
      setAtletas(data);
    } catch (error) {
      console.error('Erro ao carregar atletas:', error);
      
      if (error.message.includes('autenticado') || error.message.includes('Sessão expirada')) {
        Swal.fire({
          icon: 'warning',
          title: 'Sessão expirada',
          text: 'Por favor, faça login novamente.',
          confirmButtonText: 'OK'
        }).then(() => {
          navigate('/login');
        });
      } else {
        mostrarErro('Erro!', 'Erro ao carregar atletas.');
      }
    } finally {
      setCarregando(false);
    }
  };

  // Filtra atletas baseado na seleção (apenas para admin)
  const atletasFiltrados = isAdmin() && filtroAtletica !== 'todas'
    ? atletas.filter(atleta => atleta.atletica_id === parseInt(filtroAtletica))
    : atletas;

  const abrirModal = (atleta = null) => {
    if (atleta) {
      setEditandoId(atleta.id);
      
      // Converte string de modalidades em array
      let modalidadesArray = [];
      if (atleta.modalidade) {
        if (typeof atleta.modalidade === 'string') {
          modalidadesArray = atleta.modalidade.split(',').map(m => m.trim()).filter(m => m);
        } else if (Array.isArray(atleta.modalidade)) {
          modalidadesArray = atleta.modalidade;
        }
      }

      // Formata a data de nascimento no formato YYYY-MM-DD
      let dataFormatada = '';
      if (atleta.data_nascimento) {
        const data = new Date(atleta.data_nascimento);
        if (!isNaN(data.getTime())) {
          const ano = data.getFullYear();
          const mes = String(data.getMonth() + 1).padStart(2, '0');
          const dia = String(data.getDate()).padStart(2, '0');
          dataFormatada = `${ano}-${mes}-${dia}`;
        }
      }
      
      setFormData({
        nome: atleta.nome,
        cpf: atleta.cpf,
        rg: atleta.rg,
        data_nascimento: dataFormatada,
        telefone: atleta.telefone,
        curso: atleta.curso || '',
        semestre: atleta.semestre?.toString() || '',
        atletica_id: atleta.atletica_id,
        modalidades: modalidadesArray
      });
    } else {
      setEditandoId(null);
      setFormData({
        nome: '',
        cpf: '',
        rg: '',
        data_nascimento: '',
        telefone: '',
        curso: '',
        semestre: '',
        atletica_id: usuarioAtual?.atletica_id || '',
        modalidades: []
      });
    }
    setModalAberto(true);
  };

  const fecharModal = () => {
    setModalAberto(false);
    setEditandoId(null);
    setFormData({
      nome: '',
      cpf: '',
      rg: '',
      data_nascimento: '',
      telefone: '',
      curso: '',
      semestre: '',
      atletica_id: usuarioAtual?.atletica_id || '',
      modalidades: []
    });
  };

  // Adicione handler para mudança de modalidades
  const handleModalidadeChange = (modalidade) => {
    setFormData(prev => ({
      ...prev,
      modalidades: prev.modalidades.includes(modalidade)
        ? prev.modalidades.filter(m => m !== modalidade)
        : [...prev.modalidades, modalidade]
    }));
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEnviando(true);

    try {
      // Envia como array (backend aceita array ou string)
      const payload = {
        ...formData,
        modalidade: formData.modalidades // Backend espera 'modalidade'
      };

      if (editandoId) {
        await atualizarAtleta(editandoId, payload);
        await mostrarSucesso('Atleta atualizado com sucesso!');
      } else {
        await criarAtleta(payload);
        await mostrarSucesso('Atleta cadastrado com sucesso!');
      }
      
      fecharModal();
      carregarAtletas();
    } catch (error) {
      console.error('Erro ao salvar atleta:', error);
      mostrarErro('Erro!', error.message || 'Erro ao salvar atleta.');
    } finally {
      setEnviando(false);
    }
  };

  const handleExcluir = async (id) => {
    const result = await Swal.fire({
      title: 'Confirmar exclusão',
      text: 'Tem certeza que deseja excluir este atleta?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sim, excluir',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      try {
        await deletarAtleta(id);
        await mostrarSucesso('Atleta excluído com sucesso!');
        carregarAtletas();
      } catch (error) {
        console.error('Erro ao excluir atleta:', error);
        mostrarErro('Erro!', 'Erro ao excluir atleta.');
      }
    }
  };

  const obterNomeAtletica = (atleticaId) => {
    const atletica = atleticas.find(a => a.id === atleticaId);
    return atletica ? atletica.nome : 'N/A';
  };

  // Função para calcular idade a partir da data de nascimento
  const calcularIdade = (dataNascimento) => {
    if (!dataNascimento) return null;
    
    const hoje = new Date();
    const nascimento = new Date(dataNascimento);
    
    // Verifica se a data é válida
    if (isNaN(nascimento.getTime())) return null;
    
    let idade = hoje.getFullYear() - nascimento.getFullYear();
    const mes = hoje.getMonth() - nascimento.getMonth();
    
    // Se ainda não fez aniversário este ano, subtrai 1
    if (mes < 0 || (mes === 0 && hoje.getDate() < nascimento.getDate())) {
      idade--;
    }
    
    return idade;
  };

  // Função para formatar data no padrão brasileiro
  const formatarData = (data) => {
    if (!data) return '-';
    
    const dataObj = new Date(data);
    if (isNaN(dataObj.getTime())) return '-';
    
    // Adiciona um dia para corrigir timezone
    dataObj.setDate(dataObj.getDate() + 1);
    
    return dataObj.toLocaleDateString('pt-BR');
  };

  return (
    <div className="cadastro-atleta-container">
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">
            <span className="title-icon">🏃</span>
            Gestão de Atletas
          </h1>
          <p className="page-description">
            {isAdmin() 
              ? 'Visualize e gerencie todos os atletas do sistema'
              : 'Cadastre e gerencie os atletas da sua atlética'
            }
          </p>
        </div>

        <div className="header-actions">
          {isAdmin() && atleticas.length > 0 && (
            <div className="filtro-atletica">
              <label htmlFor="filtro">Filtrar por Atlética:</label>
              <select
                id="filtro"
                value={filtroAtletica}
                onChange={(e) => setFiltroAtletica(e.target.value)}
                className="select-filtro"
              >
                <option value="todas">Todas as Atléticas</option>
                {atleticas.map(atletica => (
                  <option key={atletica.id} value={atletica.id}>
                    {atletica.nome} ({atletica.sigla})
                  </option>
                ))}
              </select>
            </div>
          )}

          {!isAdmin() && (
            <button onClick={() => abrirModal()} className="btn-novo">
              <svg width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
                <path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z"/>
              </svg>
              Novo Atleta
            </button>
          )}
        </div>
      </div>

      {carregando ? (
        <div className="loading-container">
          <div className="spinner-large"></div>
          <p>Carregando atletas...</p>
        </div>
      ) : atletasFiltrados.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🏃</div>
          <h3>Nenhum atleta cadastrado</h3>
          <p>
            {isAdmin() && filtroAtletica !== 'todas'
              ? 'Esta atlética ainda não possui atletas cadastrados.'
              : 'Comece cadastrando o primeiro atleta da sua equipe.'
            }
          </p>
          {!isAdmin() && (
            <button onClick={() => abrirModal()} className="btn-primary">
              Cadastrar Primeiro Atleta
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="stats-cards">
            <div className="stat-card">
              <div className="stat-icon blue">👥</div>
              <div className="stat-info">
                <span className="stat-label">Total de Atletas</span>
                <span className="stat-value">{atletasFiltrados.length}</span>
              </div>
            </div>
            
            {isAdmin() && filtroAtletica === 'todas' && (
              <div className="stat-card">
                <div className="stat-icon purple">🏫</div>
                <div className="stat-info">
                  <span className="stat-label">Atléticas Cadastradas</span>
                  <span className="stat-value">{atleticas.length}</span>
                </div>
              </div>
            )}
          </div>

          <div className="table-container">
            <table className="atletas-table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>CPF</th>
                  <th>RG</th>
                  <th>Data Nasc.</th>
                  <th>Idade</th>
                  <th>Telefone</th>
                  <th>Curso</th>
                  <th>Semestre</th>
                  <th>Modalidades</th>
                  {isAdmin() && <th>Atlética</th>}
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {atletasFiltrados.map((atleta) => {
                  const idade = calcularIdade(atleta.data_nascimento);
                  
                  return (
                    <tr key={atleta.id}>
                      <td>{atleta.nome}</td>
                      <td>{atleta.cpf}</td>
                      <td>{atleta.rg}</td>
                      <td>{formatarData(atleta.data_nascimento)}</td>
                      <td>
                        {idade !== null ? (
                          <span className="idade-badge">{idade} anos</span>
                        ) : (
                          '-'
                        )}
                      </td>
                      <td>{atleta.telefone}</td>
                      <td>{atleta.curso}</td>
                      <td>{atleta.semestre}º</td>
                      <td>
                        <div className="modalidades-badges">
                          {atleta.modalidade?.split(',').map((mod, index) => (
                            <span key={index} className="badge-modalidade">
                              {mod.trim()}
                            </span>
                          ))}
                        </div>
                      </td>
                      {isAdmin() && <td>{atleta.atletica?.sigla || '-'}</td>}
                      <td>
                        <div className="acoes">
                          <button
                            onClick={() => abrirModal(atleta)}
                            className="btn-editar"
                            title="Editar"
                          >
                            <svg width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                              <path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168l10-10zM11.207 2.5 13.5 4.793 14.793 3.5 12.5 1.207 11.207 2.5zm1.586 3L10.5 3.207 4 9.707V10h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.293l6.5-6.5zm-9.761 5.175-.106.106-1.528 3.821 3.821-1.528.106-.106A.5.5 0 0 1 5 12.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.468-.325z"/>
                            </svg>
                          </button>
                          <button
                            onClick={() => handleExcluir(atleta.id)}
                            className="btn-excluir"
                            title="Excluir"
                          >
                            <svg width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                              <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/>
                              <path fillRule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/>
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {!isAdmin() && (
        <Modal
          isOpen={modalAberto}
          onClose={fecharModal}
          onSubmit={handleSubmit}
          formData={formData}
          onFormChange={handleFormChange}
          onModalidadeChange={handleModalidadeChange} // ✅ Novo prop
          modalidadesDisponiveis={MODALIDADES_DISPONIVEIS} // ✅ Novo prop
          enviando={enviando}
          editandoId={editandoId}
          atleticas={atleticas}
          isAdmin={isAdmin()}
        />
      )}
    </div>
  );
}
