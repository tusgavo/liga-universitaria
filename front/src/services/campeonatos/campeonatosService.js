import { getToken } from '../auth/authService';

const BASE_URL =
  (typeof importMeta !== 'undefined' && import.meta?.env?.VITE_API_URL) ||
  (typeof process !== 'undefined' && process?.env?.REACT_APP_API_URL) ||
  'http://localhost:4200';

const path = (p) => `${BASE_URL.replace(/\/$/, '')}/${p.replace(/^\//, '')}`;

const getHeaders = () => {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };
};

const tratarErroResposta = async (res) => {
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || res.statusText || 'Erro na requisição');
  }
  return res;
};

// Normaliza objeto vindo da API para o front
const fromApi = (c) => {
  console.log('fromApi - dados recebidos:', c);
  
  let atleticasIdsProcessadas = [];
  
  // Tenta processar atleticasIds de várias formas
  if (c.atleticasIds) {
    if (typeof c.atleticasIds === 'string') {
      // Se vier como string separada por vírgula (do GROUP_CONCAT)
      atleticasIdsProcessadas = c.atleticasIds.split(',').map(id => parseInt(id.trim(), 10)).filter(id => !isNaN(id));
    } else if (Array.isArray(c.atleticasIds)) {
      atleticasIdsProcessadas = c.atleticasIds.map(id => parseInt(id, 10)).filter(id => !isNaN(id));
    }
  } else if (c.atleticas_ids) {
    if (typeof c.atleticas_ids === 'string') {
      atleticasIdsProcessadas = c.atleticas_ids.split(',').map(id => parseInt(id.trim(), 10)).filter(id => !isNaN(id));
    } else if (Array.isArray(c.atleticas_ids)) {
      atleticasIdsProcessadas = c.atleticas_ids.map(id => parseInt(id, 10)).filter(id => !isNaN(id));
    }
  } else if (Array.isArray(c.atleticas)) {
    atleticasIdsProcessadas = c.atleticas.map(a => parseInt(a.id ?? a._id ?? a.uuid, 10)).filter(id => !isNaN(id));
  }
  
  const normalizado = {
    id: c.id ?? c.idCampeonato ?? c.codigo ?? c._id ?? c.uuid,
    nome: c.nome ?? '',
    descricao: c.descricao ?? '',
    dataInicio: c.dataInicio ?? c.inicio ?? c.data_inicio ?? '',
    dataFim: c.dataFim ?? c.fim ?? c.data_fim ?? '',
    local: c.local ?? '',
    modalidade: Array.isArray(c.modalidades) ? c.modalidades.join(', ') : (c.modalidade ?? ''),
    participantes: c.participantes ?? c.numeroParticipantes ?? c.qtdParticipantes ?? c.quantidadeParticipantes ?? '',
    atleticasIds: atleticasIdsProcessadas
  };
  
  console.log('fromApi - normalizado:', normalizado);
  console.log('fromApi - atleticasIds processadas:', atleticasIdsProcessadas);
  
  return normalizado;
};

// Converte o payload do front para o formato esperado pela API
const toApi = (c) => ({
  nome: c.nome,
  descricao: c.descricao ?? '',
  dataInicio: c.dataInicio,
  dataFim: c.dataFim,
  local: c.local,
  modalidade: Array.isArray(c.modalidades) 
    ? (c.modalidades.length > 0 ? c.modalidades.join(', ') : '') 
    : (c.modalidade ?? ''),
  participantes: c.participantes ?? 0,
  atleticasIds: c.atleticasIds ?? []
});

async function tratarResposta(response) {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || response.statusText || 'Erro na requisição');
  }
  return response.json();
}

export const obterCampeonatos = async () => {
  const res = await fetch(path('/campeonatos'), {
    headers: getHeaders()
  });
  await tratarErroResposta(res);
  const data = await res.json();
  return data.map(fromApi);
};

export const obterCampeonatoPorId = async (id) => {
  console.log('=== BUSCAR CAMPEONATO POR ID ===');
  console.log('ID:', id);
  
  const res = await fetch(path(`/campeonatos/${id}`), {
    headers: getHeaders()
  });
  await tratarErroResposta(res);
  const data = await res.json();
  
  console.log('Service - Dados BRUTOS recebidos do backend:');
  console.log(JSON.stringify(data, null, 2));
  console.log('Type of data.atleticasIds:', typeof data.atleticasIds);
  console.log('Value of data.atleticasIds:', data.atleticasIds);
  
  const normalizado = fromApi(data);
  console.log('Service - Dados NORMALIZADOS:', normalizado);
  
  return normalizado;
};

export async function criarCampeonato(dados) {
  console.log('Service - Dados recebidos:', dados);
  
  try {
    const payload = {
      nome: dados.nome,
      descricao: dados.descricao || '',
      dataInicio: dados.dataInicio,
      dataFim: dados.dataFim,
      local: dados.local,
      modalidade: Array.isArray(dados.modalidades) && dados.modalidades.length > 0
        ? dados.modalidades.join(', ')
        : '',
      participantes: dados.participantes || 0,
      atleticasIds: dados.atleticasIds || []
    };

    console.log('Service - Payload montado:', payload);

    const response = await fetch(path('/campeonatos'), {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    });

    console.log('Service - Response status:', response.status);
    
    const responseText = await response.text();
    console.log('Service - Response body:', responseText);
    
    if (!response.ok) {
      let errorMessage = 'Erro ao criar campeonato';
      try {
        const errorData = JSON.parse(responseText);
        errorMessage = errorData.message || errorData.error || errorMessage;
        console.log('Service - Error data:', errorData);
      } catch (e) {
        console.log('Service - Raw error:', responseText);
      }
      throw new Error(errorMessage);
    }
    
    const resultado = JSON.parse(responseText);
    console.log('Service - Resultado:', resultado);
    
    return resultado;
  } catch (error) {
    console.error('Service - Erro completo:', error);
    throw error;
  }
}

export const atualizarCampeonato = async (id, campeonato) => {
  const payload = toApi(campeonato);
  const res = await fetch(path(`/campeonatos/${id}`), {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(payload)
  });
  await tratarErroResposta(res);
  return res.json();
};

export const deletarCampeonato = async (id) => {
  const res = await fetch(path(`/campeonatos/${id}`), {
    method: 'DELETE',
    headers: getHeaders()
  });
  await tratarErroResposta(res);
  return true;
};