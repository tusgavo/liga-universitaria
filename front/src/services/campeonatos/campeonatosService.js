const API_URL = 'http://localhost:4200/campeonatos';

// Função auxiliar para tratamento de erros
const tratarErroResposta = async (response) => {
  if (!response.ok) {
    let mensagemErro = `Erro HTTP ${response.status}`;
    try {
      const erro = await response.json();
      console.error('Erro da API:', erro);
      mensagemErro = erro.message || erro.erro || erro.error || mensagemErro;
    } catch (e) {
      mensagemErro = response.statusText || mensagemErro;
    }
    throw new Error(mensagemErro);
  }
  return response;
};

// Função auxiliar para formatar data para yyyy-MM-dd
const formatarDataParaAPI = (data) => {
  if (!data) return null;
  const dataObj = new Date(data);
  const ano = dataObj.getFullYear();
  const mes = String(dataObj.getMonth() + 1).padStart(2, '0');
  const dia = String(dataObj.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
};

// GET - Listar todos os campeonatos
export const obterCampeonatos = async () => {
  try {
    console.log('Buscando campeonatos...');
    const response = await fetch(API_URL);
    await tratarErroResposta(response);
    const dados = await response.json();
    console.log('Campeonatos carregados:', dados);
    return dados;
  } catch (error) {
    console.error('Erro ao obter campeonatos:', error);
    throw error;
  }
};

// GET - Obter campeonato por ID
export const obterCampeonatoPorId = async (id) => {
  try {
    if (!id) {
      throw new Error('ID do campeonato é obrigatório');
    }
    console.log('Buscando campeonato:', id);
    const response = await fetch(`${API_URL}/${id}`);
    await tratarErroResposta(response);
    const dados = await response.json();
    console.log('Campeonato carregado:', dados);
    return dados;
  } catch (error) {
    console.error('Erro ao obter campeonato:', error);
    throw error;
  }
};

// POST - Criar novo campeonato
export const criarCampeonato = async (dados) => {
  try {
    // Validações básicas
    if (!dados) {
      throw new Error('Dados do campeonato são obrigatórios');
    }
    
    if (!dados.nome || dados.nome.trim() === '') {
      throw new Error('Nome do campeonato é obrigatório');
    }
    
    if (!dados.dataInicio) {
      throw new Error('Data de início é obrigatória');
    }
    
    if (!dados.dataFim) {
      throw new Error('Data de fim é obrigatória');
    }
    
    if (!dados.local || dados.local.trim() === '') {
      throw new Error('Local é obrigatório');
    }
    
    if (!dados.modalidades || dados.modalidades.length === 0) {
      throw new Error('Selecione pelo menos uma modalidade');
    }

    // Validar se as datas são válidas
    const dataInicio = new Date(dados.dataInicio);
    const dataFim = new Date(dados.dataFim);
    
    if (dataInicio > dataFim) {
      throw new Error('A data de início não pode ser maior que a data de fim');
    }

    // Preparar dados para envio - converter array de modalidades em string
    const dadosEnvio = {
      nome: dados.nome.trim(),
      descricao: dados.descricao ? dados.descricao.trim() : '',
      modalidade: dados.modalidades.join(', '), // Converter array para string separada por vírgula
      local: dados.local.trim(),
      dataInicio: formatarDataParaAPI(dados.dataInicio),
      dataFim: formatarDataParaAPI(dados.dataFim),
      participantes: dados.participantes ? parseInt(dados.participantes) : 0
    };

    console.log('Enviando dados para criar campeonato:', JSON.stringify(dadosEnvio, null, 2));

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(dadosEnvio)
    });

    console.log('Status da resposta:', response.status, response.statusText);

    await tratarErroResposta(response);
    const resultado = await response.json();
    console.log('Campeonato criado com sucesso:', resultado);
    return resultado;
  } catch (error) {
    console.error('Erro ao criar campeonato:', error);
    throw error;
  }
};

// PUT - Atualizar campeonato
export const atualizarCampeonato = async (id, dados) => {
  try {
    if (!id) {
      throw new Error('ID do campeonato é obrigatório');
    }

    if (!dados) {
      throw new Error('Dados do campeonato são obrigatórios');
    }
    
    if (!dados.nome || dados.nome.trim() === '') {
      throw new Error('Nome do campeonato é obrigatório');
    }
    
    if (!dados.dataInicio) {
      throw new Error('Data de início é obrigatória');
    }
    
    if (!dados.dataFim) {
      throw new Error('Data de fim é obrigatória');
    }
    
    if (!dados.local || dados.local.trim() === '') {
      throw new Error('Local é obrigatório');
    }
    
    if (!dados.modalidades || dados.modalidades.length === 0) {
      throw new Error('Selecione pelo menos uma modalidade');
    }

    // Validar se as datas são válidas
    const dataInicio = new Date(dados.dataInicio);
    const dataFim = new Date(dados.dataFim);
    
    if (dataInicio > dataFim) {
      throw new Error('A data de início não pode ser maior que a data de fim');
    }

    // Preparar dados para envio - converter array de modalidades em string
    const dadosEnvio = {
      nome: dados.nome.trim(),
      descricao: dados.descricao ? dados.descricao.trim() : '',
      modalidade: dados.modalidades.join(', '), // Converter array para string separada por vírgula
      local: dados.local.trim(),
      dataInicio: formatarDataParaAPI(dados.dataInicio),
      dataFim: formatarDataParaAPI(dados.dataFim),
      participantes: dados.participantes ? parseInt(dados.participantes) : 0
    };

    console.log('Atualizando campeonato', id, 'com dados:', JSON.stringify(dadosEnvio, null, 2));

    const response = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(dadosEnvio)
    });

    console.log('Status da resposta:', response.status, response.statusText);

    await tratarErroResposta(response);
    const resultado = await response.json();
    console.log('Campeonato atualizado com sucesso:', resultado);
    return resultado;
  } catch (error) {
    console.error('Erro ao atualizar campeonato:', error);
    throw error;
  }
};

// DELETE - Deletar campeonato
export const deletarCampeonato = async (id) => {
  try {
    if (!id) {
      throw new Error('ID do campeonato é obrigatório');
    }

    console.log('Deletando campeonato:', id);

    const response = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    });

    console.log('Status da resposta:', response.status, response.statusText);

    await tratarErroResposta(response);
    const resultado = await response.json();
    console.log('Campeonato deletado com sucesso:', resultado);
    return resultado;
  } catch (error) {
    console.error('Erro ao deletar campeonato:', error);
    throw error;
  }
};