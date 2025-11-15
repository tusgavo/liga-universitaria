import { useState, useRef, useEffect } from 'react';
import Swal from 'sweetalert2';
import './styles.css';
import estadosData from './estados.json';
import Modal from './Modal';
import { criarAtletica, obterAtleticas, obterAtleticaPorId, atualizarAtletica, deletarAtletica } from '../../services/atleticas';

export default function CadastroAtletica() {
  const estados = estadosData.estados;
  const selectRef = useRef(null);
  
  const [formData, setFormData] = useState({
    nome: '',
    universidade: '',
    cidade: '',
    estado: '',
    responsavel: '',
    modalidades: []
  });

  const [atleticas, setAtleticas] = useState([]);
  const [cidadesOptions, setCidadesOptions] = useState([]);
  const [loading, setLoading] = useState(false);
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

  // Carregar atléticas ao montar o componente
  useEffect(() => {
    carregarAtleticas();
  }, []);

  const carregarAtleticas = async () => {
    try {
      setCarregando(true);
      const dados = await obterAtleticas();
      setAtleticas(dados);
    } catch (error) {
      console.error('Erro ao carregar atléticas:', error);
      Swal.fire({
        icon: 'error',
        title: 'Erro!',
        text: 'Erro ao carregar atléticas.',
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

    if (name === 'estado') {
      buscarCidades(value);
      setFormData(prev => ({ 
        ...prev, 
        cidade: '' 
      }));
      setCidadesOptions([]);
      if (selectRef.current) {
        selectRef.current.clearValue();
      }
    }
  };

  const buscarCidades = async (uf) => {
    if (!uf) {
      setCidadesOptions([]);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${uf}/municipios`);
      const data = await response.json();
      const options = data
        .map(cidade => ({
          value: cidade.nome,
          label: cidade.nome
        }))
        .sort((a, b) => a.label.localeCompare(b.label));
      
      setCidadesOptions(options);
    } catch (error) {
      console.error('Erro ao buscar cidades:', error);
      setCidadesOptions([]);
    } finally {
      setLoading(false);
    }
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
      universidade: '',
      cidade: '',
      estado: '',
      responsavel: '',
      modalidades: []
    });
    setCidadesOptions([]);
    if (selectRef.current) {
      selectRef.current.clearValue();
    }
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
      if (!formData.modalidades.length) {
        Swal.fire({
          icon: 'warning',
          title: 'Aviso!',
          text: 'Selecione pelo menos uma modalidade.',
          confirmButtonText: 'OK'
        });
        return;
      }

      setEnviando(true);

      if (editandoId) {
        await atualizarAtletica(editandoId, formData);
        await Swal.fire({
          icon: 'success',
          title: 'Sucesso!',
          text: 'Atlética atualizada com sucesso!',
          confirmButtonText: 'OK'
        });
      } else {
        await criarAtletica(formData);
        await Swal.fire({
          icon: 'success',
          title: 'Sucesso!',
          text: 'Atlética cadastrada com sucesso!',
          confirmButtonText: 'OK'
        });
      }

      await carregarAtleticas();
      fecharModal();
      
    } catch (error) {
      console.error('Erro ao salvar atlética:', error);
      
      Swal.fire({
        icon: 'error',
        title: 'Erro!',
        text: 'Erro ao salvar a atlética. Tente novamente.',
        confirmButtonText: 'OK'
      });
    } finally {
      setEnviando(false);
    }
  };

  const handleEditar = async (id) => {
    try {
      const atletica = await obterAtleticaPorId(id);
      setFormData({
        nome: atletica.nome,
        universidade: atletica.universidade,
        cidade: atletica.cidade,
        estado: atletica.estado,
        responsavel: atletica.responsavel,
        modalidades: atletica.modalidades || []
      });
      setEditandoId(id);
      setModalAberta(true);
    } catch (error) {
      console.error('Erro ao carregar atlética:', error);
      Swal.fire({
        icon: 'error',
        title: 'Erro!',
        text: 'Erro ao carregar atlética.',
        confirmButtonText: 'OK'
      });
    }
  };

  const handleDeletar = async (id) => {
    try {
      const result = await Swal.fire({
        icon: 'question',
        title: 'Confirmar exclusão?',
        text: 'Tem certeza que deseja deletar esta atlética?',
        showCancelButton: true,
        confirmButtonText: 'Sim, deletar!',
        cancelButtonText: 'Cancelar'
      });

      if (result.isConfirmed) {
        await deletarAtletica(id);
        
        await Swal.fire({
          icon: 'success',
          title: 'Sucesso!',
          text: 'Atlética deletada com sucesso!',
          confirmButtonText: 'OK'
        });

        await carregarAtleticas();
      }
    } catch (error) {
      console.error('Erro ao deletar atlética:', error);
      Swal.fire({
        icon: 'error',
        title: 'Erro!',
        text: 'Erro ao deletar a atlética.',
        confirmButtonText: 'OK'
      });
    }
  };

  return (
    <div className="cadastro-atletica-container">
      <div className="header-container">
        <h2>Gerenciar Atléticas</h2>
        <button onClick={abrirModal} className="btn-nova-atletica">
          + Nova Atlética
        </button>
      </div>

      <Modal
        isOpen={modalAberta}
        onClose={fecharModal}
        onSubmit={handleSubmit}
        formData={formData}
        onFormChange={handleChange}
        onModalidadesChange={handleModalidadesChange}
        estados={estados}
        cidadesOptions={cidadesOptions}
        loading={loading}
        enviando={enviando}
        editandoId={editandoId}
        modalidadesOpcoes={modalidadesOpcoes}
        selectRef={selectRef}
      />

      <div className="tabela-container">
        {carregando ? (
          <p className="loading">Carregando atléticas...</p>
        ) : atleticas.length > 0 ? (
          <table className="tabela-atleticas">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Universidade</th>
                <th>Cidade</th>
                <th>Estado</th>
                <th>Responsável</th>
                <th>Modalidades</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {atleticas.map(atletica => (
                <tr key={atletica.id}>
                  <td>{atletica.nome}</td>
                  <td>{atletica.universidade}</td>
                  <td>{atletica.cidade}</td>
                  <td>{atletica.estado}</td>
                  <td>{atletica.responsavel}</td>
                  <td>{atletica.modalidades?.join(', ')}</td>
                  <td className="acoes">
                    <button 
                      onClick={() => handleEditar(atletica.id)} 
                      className="btn-editar"
                    >
                      Editar
                    </button>
                    <button 
                      onClick={() => handleDeletar(atletica.id)} 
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
          <p className="sem-dados">Nenhuma atlética cadastrada</p>
        )}
      </div>
    </div>
  );
}