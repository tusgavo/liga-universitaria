import { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import './styles.css';
import Modal from './Modal';
import { 
  criarCampeonato, 
  obterCampeonatos, 
  obterCampeonatoPorId, 
  atualizarCampeonato, 
  deletarCampeonato 
} from '../../services/campeonatos';

export default function CadastroCampeonato() {
  const [formData, setFormData] = useState({
    nome: '',
    descricao: '',
    dataInicio: '',
    dataFim: '',
    local: '',
    modalidades: [],
    participantes: ''
  });

  const [campeonatos, setCampeonatos] = useState([]);
  const [enviando, setEnviando] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [modalAberta, setModalAberta] = useState(false);

  const modalidadesOpcoes = [
    'Futsal',
    'Futebol de campo',
    'Vôlei',
    'Basquete',
    'Handebol',
    'Atletismo',
    'Natação',
    'Tênis de Mesa',
    'Xadrez'
  ];

  // Carregar campeonatos ao montar o componente
  useEffect(() => {
    carregarCampeonatos();
  }, []);

  const carregarCampeonatos = async () => {
    try {
      setCarregando(true);
      const dados = await obterCampeonatos();
      setCampeonatos(dados);
    } catch (error) {
      console.error('Erro ao carregar campeonatos:', error);
      Swal.fire({
        icon: 'error',
        title: 'Erro!',
        text: 'Erro ao carregar campeonatos.',
        confirmButtonText: 'OK'
      });
    } finally {
      setCarregando(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));
  };

  const handleModalidadesChange = (e) => {
    const { checked, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      modalidades: checked 
        ? [...prevState.modalidades, value]
        : prevState.modalidades.filter(mod => mod !== value)
    }));
  };

  const limparFormulario = () => {
    setFormData({
      nome: '',
      descricao: '',
      dataInicio: '',
      dataFim: '',
      local: '',
      modalidades: [],
      participantes: ''
    });
    setEditandoId(null);
  };

  const abrirModal = () => {
    limparFormulario();
    setModalAberta(true);
  };

  const fecharModal = () => {
    setModalAberta(false);
    limparFormulario();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!formData.nome || !formData.dataInicio || !formData.dataFim || !formData.local) {
        Swal.fire({
          icon: 'warning',
          title: 'Aviso!',
          text: 'Preencha todos os campos obrigatórios.',
          confirmButtonText: 'OK'
        });
        return;
      }

      if (!formData.modalidades.length) {
        Swal.fire({
          icon: 'warning',
          title: 'Aviso!',
          text: 'Selecione pelo menos uma modalidade.',
          confirmButtonText: 'OK'
        });
        return;
      }

      // Validar datas
      const dataInicio = new Date(formData.dataInicio);
      const dataFim = new Date(formData.dataFim);
      
      if (dataInicio > dataFim) {
        Swal.fire({
          icon: 'warning',
          title: 'Aviso!',
          text: 'A data de início não pode ser maior que a data de fim.',
          confirmButtonText: 'OK'
        });
        return;
      }

      setEnviando(true);

      if (editandoId) {
        // Atualizar campeonato
        await atualizarCampeonato(editandoId, formData);
        await Swal.fire({
          icon: 'success',
          title: 'Sucesso!',
          text: 'Campeonato atualizado com sucesso!',
          confirmButtonText: 'OK'
        });
      } else {
        // Criar novo campeonato
        await criarCampeonato(formData);
        await Swal.fire({
          icon: 'success',
          title: 'Sucesso!',
          text: 'Campeonato cadastrado com sucesso!',
          confirmButtonText: 'OK'
        });
      }

      await carregarCampeonatos();
      fecharModal();
      
    } catch (error) {
      console.error('Erro ao salvar campeonato:', error);
      console.error('Stack trace:', error.stack);
      
      Swal.fire({
        icon: 'error',
        title: 'Erro ao salvar!',
        html: `
          <p>${error.message || 'Erro ao salvar o campeonato.'}</p>
          <p style="font-size: 12px; color: #999; margin-top: 10px;">
            Verifique o console (F12) para mais detalhes.
          </p>
        `,
        confirmButtonText: 'OK'
      });
    } finally {
      setEnviando(false);
    }
  };

  const formatarDataParaInput = (data) => {
    if (!data) return '';
    const dataObj = new Date(data);
    const ano = dataObj.getFullYear();
    const mes = String(dataObj.getMonth() + 1).padStart(2, '0');
    const dia = String(dataObj.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
  };

  const handleEditar = async (id) => {
    try {
      const campeonato = await obterCampeonatoPorId(id);
      
      // Converter string de modalidade em array
      const modalidadesArray = campeonato.modalidade 
        ? campeonato.modalidade.split(', ').map(m => m.trim()) 
        : [];

      setFormData({
        nome: campeonato.nome,
        descricao: campeonato.descricao || '',
        dataInicio: formatarDataParaInput(campeonato.dataInicio),
        dataFim: formatarDataParaInput(campeonato.dataFim),
        local: campeonato.local,
        modalidades: modalidadesArray,
        participantes: campeonato.participantes || ''
      });
      setEditandoId(id);
      setModalAberta(true);
    } catch (error) {
      console.error('Erro ao carregar campeonato:', error);
      Swal.fire({
        icon: 'error',
        title: 'Erro!',
        text: 'Erro ao carregar campeonato.',
        confirmButtonText: 'OK'
      });
    }
  };

  const handleDeletar = async (id) => {
    try {
      const result = await Swal.fire({
        icon: 'question',
        title: 'Confirmar exclusão?',
        text: 'Tem certeza que deseja deletar este campeonato?',
        showCancelButton: true,
        confirmButtonText: 'Sim, deletar!',
        cancelButtonText: 'Cancelar'
      });

      if (result.isConfirmed) {
        await deletarCampeonato(id);
        
        await Swal.fire({
          icon: 'success',
          title: 'Sucesso!',
          text: 'Campeonato deletado com sucesso!',
          confirmButtonText: 'OK'
        });

        await carregarCampeonatos();
      }
    } catch (error) {
      console.error('Erro ao deletar campeonato:', error);
      Swal.fire({
        icon: 'error',
        title: 'Erro!',
        text: 'Erro ao deletar o campeonato.',
        confirmButtonText: 'OK'
      });
    }
  };

  const formatarData = (data) => {
    if (!data) return '-';
    return new Date(data).toLocaleDateString('pt-BR');
  };

  return (
    <div className="cadastro-campeonato-container">
      <div className="header-container">
        <h2>Gerenciar Campeonatos</h2>
        <button onClick={abrirModal} className="btn-novo-campeonato">
          + Novo Campeonato
        </button>
      </div>

      <Modal
        isOpen={modalAberta}
        onClose={fecharModal}
        onSubmit={handleSubmit}
        formData={formData}
        onFormChange={handleChange}
        onModalidadesChange={handleModalidadesChange}
        enviando={enviando}
        editandoId={editandoId}
        modalidadesOpcoes={modalidadesOpcoes}
      />

      <div className="tabela-container">
        {carregando ? (
          <p className="loading">Carregando campeonatos...</p>
        ) : campeonatos.length > 0 ? (
          <table className="tabela-campeonatos">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Data Início</th>
                <th>Data Fim</th>
                <th>Local</th>
                <th>Modalidades</th>
                <th>Participantes</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {campeonatos.map(campeonato => (
                <tr key={campeonato.id}>
                  <td>{campeonato.nome}</td>
                  <td>{formatarData(campeonato.dataInicio)}</td>
                  <td>{formatarData(campeonato.dataFim)}</td>
                  <td>{campeonato.local}</td>
                  <td>{campeonato.modalidade || '-'}</td>
                  <td>{campeonato.participantes || '-'}</td>
                  <td className="acoes">
                    <button 
                      onClick={() => handleEditar(campeonato.id)} 
                      className="btn-editar"
                    >
                      Editar
                    </button>
                    <button 
                      onClick={() => handleDeletar(campeonato.id)} 
                      className="btn-deletar"
                    >
                      Deletar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="sem-dados">Nenhum campeonato cadastrado</p>
        )}
      </div>
    </div>
  );
}