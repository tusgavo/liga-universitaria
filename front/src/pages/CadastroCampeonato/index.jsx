import { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import './styles.css';
import Modal from './Modal';
import { 
  criarCampeonato, 
  obterCampeonatos, 
  obterCampeonatoPorId, 
  atualizarCampeonato, 
  deletarCampeonato,
  listarAssociacoesPorCampeonato,
  syncAtleticasDoCampeonato
} from '../../services/campeonatos';
import { obterAtleticas } from '../../services/atleticas'; // novo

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

const mostrarAviso = (mensagem) => {
  Swal.fire({
    icon: 'warning',
    title: 'Aviso!',
    text: mensagem,
    confirmButtonText: 'OK'
  });
};

export default function CadastroCampeonato() {
  const [formData, setFormData] = useState({
    nome: '',
    descricao: '',
    dataInicio: '',
    dataFim: '',
    local: '',
    modalidades: [],
    participantes: '',
    atleticasIds: [] // novo
  });

  const [campeonatos, setCampeonatos] = useState([]);
  const [enviando, setEnviando] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [modalAberta, setModalAberta] = useState(false);
  const [atleticasOptions, setAtleticasOptions] = useState([]);
  // Modalidade selecionada (regra: 1 modalidade)
  const selectedModalidade = formData.modalidades[0] || '';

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
    carregarAtleticasOptions(); // novo
  }, []);

  const carregarCampeonatos = async () => {
    try {
      setCarregando(true);
      const dados = await obterCampeonatos();
      setCampeonatos(dados);
    } catch (error) {
      console.error('Erro ao carregar campeonatos:', error);
      mostrarErro('Erro!', 'Erro ao carregar campeonatos.');
    } finally {
      setCarregando(false);
    }
  };

  const carregarAtleticasOptions = async () => {
    try {
      const lista = await obterAtleticas();
      const options = Array.isArray(lista)
        ? lista.map(a => ({
            id: a.id ?? a._id ?? a.uuid,
            nome: a.nome,
            // normaliza modalidades da atlética (array ou string)
            modalidades: Array.isArray(a.modalidades)
              ? a.modalidades
              : (a.modalidade ? [a.modalidade] : [])
          })).filter(o => !!o.id && !!o.nome)
        : [];
      setAtleticasOptions(options);
    } catch (e) {
      console.error('Erro ao carregar atléticas:', e);
      setAtleticasOptions([]);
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
    setFormData(prev => {
      const novaModalidade = checked ? [value] : [];
      // remove atléticas incompatíveis ao trocar a modalidade
      const permitidas = new Set(
        atleticasOptions
          .filter(a => a.modalidades?.includes(value))
          .map(a => String(a.id))
      );
      const novosIds = checked
        ? prev.atleticasIds.filter(id => permitidas.has(String(id)))
        : [];
      return { ...prev, modalidades: novaModalidade, atleticasIds: novosIds };
    });
  };

  // novo: selecionar/desselecionar atléticas por ID
  const handleAtleticasChange = (e) => {
    const { checked, value } = e.target; // value = id da atlética (string)
    setFormData(prev => {
      const atual = new Set(prev.atleticasIds);
      if (checked) atual.add(value);
      else atual.delete(value);
      return { ...prev, atleticasIds: Array.from(atual) };
    });
  };

  const limparFormulario = () => {
    setFormData({
      nome: '',
      descricao: '',
      dataInicio: '',
      dataFim: '',
      local: '',
      modalidades: [],
      participantes: '',
      atleticasIds: [] // novo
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

  // Garantia adicional: sempre que modalidade/opções mudarem, limpe incompatíveis
  useEffect(() => {
    if (!selectedModalidade) return;
    const permitidas = new Set(
      atleticasOptions
        .filter(a => a.modalidades?.includes(selectedModalidade))
        .map(a => String(a.id))
    );
    setFormData(prev => ({
      ...prev,
      atleticasIds: prev.atleticasIds.filter(id => permitidas.has(String(id)))
    }));
  }, [selectedModalidade, atleticasOptions]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEnviando(true);

    try {
      console.log('=== FORM DATA ANTES DE PROCESSAR ===');
      console.log('formData.atleticasIds:', formData.atleticasIds);
      
      const payload = {
        nome: formData.nome,
        descricao: formData.descricao,
        dataInicio: formData.dataInicio,
        dataFim: formData.dataFim,
        local: formData.local,
        modalidades: formData.modalidades,
        atleticasIds: formData.atleticasIds.map(id => parseInt(id, 10))
      };

      console.log('=== PAYLOAD ENVIADO ===');
      console.log(JSON.stringify(payload, null, 2));

      if (editandoId) {
        const resultado = await atualizarCampeonato(editandoId, payload);
        console.log('Resultado atualização:', resultado);
        mostrarSucesso('Campeonato atualizado com sucesso!');
      } else {
        const resultado = await criarCampeonato(payload);
        console.log('Resultado criação:', resultado);
        mostrarSucesso('Campeonato cadastrado com sucesso!');
      }

      fecharModal();
      carregarCampeonatos();
    } catch (erro) {
      console.error('Erro ao salvar campeonato:', erro);
      mostrarErro('Erro!', erro.message || 'Erro ao salvar campeonato.');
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
      
      console.log('=== CAMPEONATO CARREGADO ===');
      console.log('Campeonato completo:', campeonato);

      const modalidadesArray = campeonato.modalidade
        ? campeonato.modalidade.split(',').map(m => m.trim()).filter(Boolean)
        : [];

      // Tenta buscar atleticasIds do campeonato ou da tabela de associações
      let atlIds = [];
      
      if (Array.isArray(campeonato.atleticasIds) && campeonato.atleticasIds.length > 0) {
        atlIds = campeonato.atleticasIds.map(id => String(id));
        console.log('atleticasIds do campeonato:', atlIds);
      } else if (campeonato.atleticas && Array.isArray(campeonato.atleticas)) {
        atlIds = campeonato.atleticas.map(a => String(a.id || a._id || a.uuid)).filter(Boolean);
        console.log('atleticasIds do array atleticas:', atlIds);
      } else {
        // Busca da tabela de associações como último recurso
        try {
          const assoc = await listarAssociacoesPorCampeonato(id);
          console.log('Associações retornadas:', assoc);
          atlIds = Array.isArray(assoc)
            ? assoc.map(a => String(a.atleticaId ?? a.idAtletica ?? a.atletica_id ?? a.atletica)).filter(Boolean)
            : [];
          console.log('atleticasIds das associações:', atlIds);
        } catch (error) {
          console.warn('Não foi possível carregar associações:', error);
        }
      }

      setFormData({
        nome: campeonato.nome,
        descricao: campeonato.descricao || '',
        dataInicio: formatarDataParaInput(campeonato.dataInicio),
        dataFim: formatarDataParaInput(campeonato.dataFim),
        local: campeonato.local,
        modalidades: modalidadesArray,
        participantes: campeonato.participantes || '',
        atleticasIds: atlIds
      });
      
      console.log('FormData final setado:', {
        modalidades: modalidadesArray,
        atleticasIds: atlIds
      });
      
      setEditandoId(id);
      setModalAberta(true);
    } catch (error) {
      console.error('Erro ao carregar campeonato:', error);
      mostrarErro('Erro!', 'Erro ao carregar campeonato.');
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
        mostrarSucesso('Campeonato deletado com sucesso!');
        await carregarCampeonatos();
      }
    } catch (error) {
      console.error('Erro ao deletar campeonato:', error);
      mostrarErro('Erro!', 'Erro ao deletar o campeonato.');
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
        onAtleticasChange={handleAtleticasChange}    // novo
        selectedModalidade={selectedModalidade}   // novo
        atleticasOptions={atleticasOptions}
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