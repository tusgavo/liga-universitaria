import { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import Modal from './Modal';
import { 
  obterAtleticas, 
  criarAtletica, 
  atualizarAtletica, 
  deletarAtletica 
} from '../../services/atleticas/atleticasService';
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

export default function CadastroAtletica() {
  const [formData, setFormData] = useState({
    nome: '',
    sigla: '',
    instituicao: '',
    estado: '',
    cidade: '',
    dataFundacao: '',
    cores: '',
    logoUrl: '',
    modalidades: [],
    emailUsuario: '',
    senhaUsuario: '',
    nomeUsuario: ''
  });

  const [atleticas, setAtleticas] = useState([]);
  const [enviando, setEnviando] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [modalAberta, setModalAberta] = useState(false);
  const [busca, setBusca] = useState('');
  const [estados, setEstados] = useState([]);
  const [cidades, setCidades] = useState([]);
  const [carregandoCidades, setCarregandoCidades] = useState(false);

  useEffect(() => {
    carregarAtleticas();
    carregarEstados();
  }, []);

  const carregarEstados = async () => {
    try {
      const response = await fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados?orderBy=nome');
      const data = await response.json();
      setEstados(data);
    } catch (error) {
      console.error('Erro ao carregar estados:', error);
      mostrarErro('Erro!', 'Erro ao carregar estados.');
    }
  };

  const carregarCidades = async (uf) => {
    setCarregandoCidades(true);
    try {
      const response = await fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${uf}/municipios?orderBy=nome`);
      const data = await response.json();
      setCidades(data);
    } catch (error) {
      console.error('Erro ao carregar cidades:', error);
      mostrarErro('Erro!', 'Erro ao carregar cidades.');
    } finally {
      setCarregandoCidades(false);
    }
  };

  const carregarAtleticas = async () => {
    setCarregando(true);
    try {
      const data = await obterAtleticas();
      setAtleticas(data);
    } catch (error) {
      console.error('Erro ao carregar atléticas:', error);
      mostrarErro('Erro!', 'Erro ao carregar atléticas.');
    } finally {
      setCarregando(false);
    }
  };

  const abrirModal = () => {
    setModalAberta(true);
  };

  const fecharModal = () => {
    setModalAberta(false);
    setEditandoId(null);
    setCidades([]);
    setFormData({
      nome: '',
      sigla: '',
      instituicao: '',
      estado: '',
      cidade: '',
      dataFundacao: '',
      cores: '',
      logoUrl: '',
      modalidades: [],
      emailUsuario: '',
      senhaUsuario: '',
      nomeUsuario: ''
    });
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'estado') {
      setFormData(prev => ({
        ...prev,
        estado: value,
        cidade: '' // Reseta cidade ao mudar estado
      }));
      if (value) {
        carregarCidades(value);
      } else {
        setCidades([]);
      }
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleModalidadeChange = (modalidade) => {
    setFormData(prev => ({
      ...prev,
      modalidades: prev.modalidades.includes(modalidade)
        ? prev.modalidades.filter(m => m !== modalidade)
        : [...prev.modalidades, modalidade]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEnviando(true);

    try {
      if (formData.modalidades.length === 0) {
        mostrarErro('Erro!', 'Selecione pelo menos uma modalidade.');
        setEnviando(false);
        return;
      }

      if (!formData.estado || !formData.cidade) {
        mostrarErro('Erro!', 'Selecione o estado e a cidade.');
        setEnviando(false);
        return;
      }

      const modalidadesString = formData.modalidades.join(', ');
      const estadoNome = estados.find(e => e.sigla === formData.estado)?.nome || formData.estado;

      if (editandoId) {
        const payload = {
          nome: formData.nome,
          sigla: formData.sigla,
          instituicao: formData.instituicao,
          estado: estadoNome,
          cidade: formData.cidade,
          dataFundacao: formData.dataFundacao,
          cores: formData.cores,
          logoUrl: formData.logoUrl || null,
          modalidades: modalidadesString
        };

        await atualizarAtletica(editandoId, payload);
        mostrarSucesso('Atlética atualizada com sucesso!');
      } else {
        if (!formData.emailUsuario || !formData.senhaUsuario || !formData.nomeUsuario) {
          mostrarErro('Erro!', 'Preencha todos os campos de login do usuário.');
          setEnviando(false);
          return;
        }

        const payload = {
          nome: formData.nome,
          sigla: formData.sigla,
          instituicao: formData.instituicao,
          estado: estadoNome,
          cidade: formData.cidade,
          dataFundacao: formData.dataFundacao,
          cores: formData.cores,
          logoUrl: formData.logoUrl || null,
          modalidades: modalidadesString,
          usuario: {
            nome: formData.nomeUsuario,
            email: formData.emailUsuario,
            senha: formData.senhaUsuario
          }
        };

        await criarAtletica(payload);
        mostrarSucesso('Atlética e usuário criados com sucesso!');
      }

      fecharModal();
      carregarAtleticas();
    } catch (erro) {
      console.error('Erro ao salvar atlética:', erro);
      mostrarErro('Erro!', erro.message || 'Erro ao salvar atlética.');
    } finally {
      setEnviando(false);
    }
  };

  const handleEditar = async (atletica) => {
    let modalidadesArray = [];
    
    if (atletica.modalidades) {
      if (typeof atletica.modalidades === 'string') {
        modalidadesArray = atletica.modalidades.split(',').map(m => m.trim()).filter(m => m);
      } else if (Array.isArray(atletica.modalidades)) {
        modalidadesArray = atletica.modalidades;
      }
    }

    // Busca a sigla do estado pelo nome
    const estadoObj = estados.find(e => e.nome === atletica.estado);
    const estadoSigla = estadoObj?.sigla || '';

    setFormData({
      nome: atletica.nome,
      sigla: atletica.sigla,
      instituicao: atletica.instituicao,
      estado: estadoSigla,
      cidade: atletica.cidade,
      dataFundacao: atletica.data_fundacao || atletica.dataFundacao,
      cores: atletica.cores,
      logoUrl: atletica.logo_url || atletica.logoUrl || '',
      modalidades: modalidadesArray,
      emailUsuario: '',
      senhaUsuario: '',
      nomeUsuario: ''
    });

    // Carrega cidades do estado
    if (estadoSigla) {
      await carregarCidades(estadoSigla);
    }

    setEditandoId(atletica.id);
    setModalAberta(true);
  };

  const handleDeletar = async (id) => {
    try {
      const result = await Swal.fire({
        icon: 'question',
        title: 'Confirmar exclusão?',
        text: 'Tem certeza que deseja deletar esta atlética? O usuário vinculado também será removido.',
        showCancelButton: true,
        confirmButtonText: 'Sim, deletar!',
        cancelButtonText: 'Cancelar'
      });

      if (result.isConfirmed) {
        await deletarAtletica(id);
        mostrarSucesso('Atlética deletada com sucesso!');
        await carregarAtleticas();
      }
    } catch (error) {
      console.error('Erro ao deletar atlética:', error);
      mostrarErro('Erro!', 'Erro ao deletar a atlética.');
    }
  };

  const atleticasFiltradas = atleticas.filter(atletica =>
    atletica.nome.toLowerCase().includes(busca.toLowerCase()) ||
    atletica.sigla.toLowerCase().includes(busca.toLowerCase()) ||
    atletica.instituicao.toLowerCase().includes(busca.toLowerCase()) ||
    atletica.cidade?.toLowerCase().includes(busca.toLowerCase()) ||
    atletica.estado?.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <div className="cadastro-atletica-container">
      <div className="header">
        <h1>Cadastro de Atléticas</h1>
        <button onClick={abrirModal} className="btn-novo">
          + Nova Atlética
        </button>
      </div>

      <div className="busca-container">
        <input
          type="text"
          placeholder="Buscar por nome, sigla, instituição, cidade ou estado..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          className="input-busca"
        />
      </div>

      {carregando ? (
        <div className="loading">Carregando atléticas...</div>
      ) : (
        <div className="table-container">
          {atleticasFiltradas.length === 0 ? (
            <div className="empty-state">
              <p>Nenhuma atlética encontrada.</p>
            </div>
          ) : (
            <table className="atleticas-table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Sigla</th>
                  <th>Instituição</th>
                  <th>Cidade/Estado</th>
                  <th>Fundação</th>
                  <th>Modalidades</th>
                  <th>Cores</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {atleticasFiltradas.map(atletica => {
                  let modalidadesArray = [];
                  if (atletica.modalidades) {
                    if (typeof atletica.modalidades === 'string') {
                      modalidadesArray = atletica.modalidades.split(',').map(m => m.trim()).filter(m => m);
                    } else if (Array.isArray(atletica.modalidades)) {
                      modalidadesArray = atletica.modalidades;
                    }
                  }

                  return (
                    <tr key={atletica.id}>
                      <td className="nome-cell">{atletica.nome}</td>
                      <td>{atletica.sigla}</td>
                      <td>{atletica.instituicao}</td>
                      <td>{atletica.cidade} - {atletica.estado}</td>
                      <td>{new Date(atletica.data_fundacao || atletica.dataFundacao).toLocaleDateString('pt-BR')}</td>
                      <td>
                        <div className="modalidades-list">
                          {modalidadesArray.length > 0 
                            ? modalidadesArray.map((mod, idx) => (
                                <span key={idx} className="modalidade-tag">
                                  {mod}
                                </span>
                              ))
                            : <span className="modalidade-tag-empty">Sem modalidades</span>
                          }
                        </div>
                      </td>
                      <td>{atletica.cores}</td>
                      <td className="actions-cell">
                        <button 
                          onClick={() => handleEditar(atletica)} 
                          className="btn-editar"
                          title="Editar"
                        >
                          <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                            <path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168l10-10zM11.207 2.5 13.5 4.793 14.793 3.5 12.5 1.207 11.207 2.5zm1.586 3L10.5 3.207 4 9.707V10h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.293l6.5-6.5zm-9.761 5.175-.106.106-1.528 3.821 3.821-1.528.106-.106A.5.5 0 0 1 5 12.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.468-.325z"/>
                          </svg>
                        </button>
                        <button 
                          onClick={() => handleDeletar(atletica.id)} 
                          className="btn-deletar"
                          title="Deletar"
                        >
                          <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                            <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5Zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5Zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6Z"/>
                            <path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1ZM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118ZM2.5 3h11V2h-11v1Z"/>
                          </svg>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      <Modal
        isOpen={modalAberta}
        onClose={fecharModal}
        onSubmit={handleSubmit}
        formData={formData}
        onFormChange={handleFormChange}
        onModalidadeChange={handleModalidadeChange}
        enviando={enviando}
        editandoId={editandoId}
        estados={estados}
        cidades={cidades}
        carregandoCidades={carregandoCidades}
      />
    </div>
  );
}