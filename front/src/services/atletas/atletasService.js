const BASE_URL =
  (typeof import.meta !== 'undefined' && import.meta?.env?.VITE_API_URL) ||
  (typeof process !== 'undefined' && process?.env?.REACT_APP_API_URL) ||
  'http://localhost:4200';

const path = (p) => `${BASE_URL.replace(/\/$/, '')}/${p.replace(/^\//, '')}`;

const getHeaders = () => {
  const token = localStorage.getItem('token');
  
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return headers;
};

const tratarErroResposta = async (res) => {
  if (!res.ok) {
    let errorMessage = 'Erro na requisição';
    
    try {
      const errorData = await res.json();
      console.error('Erro da API:', errorData);
      errorMessage = errorData.message || errorData.error || errorMessage;
    } catch {
      errorMessage = res.statusText || errorMessage;
    }

    // Se for erro 401 (não autorizado), redireciona para login
    if (res.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      window.location.href = '/login';
      throw new Error('Sessão expirada. Faça login novamente.');
    }

    throw new Error(errorMessage);
  }
  return res;
};

// Verifica se o usuário está autenticado
export const verificarAutenticacao = () => {
  const token = localStorage.getItem('token');
  const usuario = localStorage.getItem('usuario');
  
  if (!token || !usuario) {
    return false;
  }
  
  return true;
};

// Obtém dados do usuário logado
export const obterUsuarioLogado = () => {
  const usuarioStr = localStorage.getItem('usuario');
  if (!usuarioStr) return null;
  
  try {
    return JSON.parse(usuarioStr);
  } catch {
    return null;
  }
};

// GET - Listar atletas
export const obterAtletas = async () => {
  if (!verificarAutenticacao()) {
    throw new Error('Usuário não autenticado');
  }

  const res = await fetch(path('/atletas'), {
    method: 'GET',
    headers: getHeaders(),
  });

  await tratarErroResposta(res);
  return res.json();
};

// GET - Buscar atleta por ID
export const obterAtletaPorId = async (id) => {
  if (!verificarAutenticacao()) {
    throw new Error('Usuário não autenticado');
  }

  const res = await fetch(path(`/atletas/${id}`), {
    method: 'GET',
    headers: getHeaders(),
  });

  await tratarErroResposta(res);
  return res.json();
};

// POST - Criar atleta
export const criarAtleta = async (dados) => {
  if (!verificarAutenticacao()) {
    throw new Error('Usuário não autenticado');
  }

  const res = await fetch(path('/atletas'), {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(dados),
  });

  await tratarErroResposta(res);
  return res.json();
};

// PUT - Atualizar atleta
export const atualizarAtleta = async (id, dados) => {
  if (!verificarAutenticacao()) {
    throw new Error('Usuário não autenticado');
  }

  const res = await fetch(path(`/atletas/${id}`), {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(dados),
  });

  await tratarErroResposta(res);
  return res.json();
};

// DELETE - Deletar atleta
export const deletarAtleta = async (id) => {
  try {
    const response = await fetch(`${BASE_URL}/atletas/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });

    // Verifica se a resposta foi bem-sucedida
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'Erro ao excluir atleta');
    }

    // Verifica se há conteúdo na resposta antes de fazer json()
    const text = await response.text();
    
    // Se a resposta estiver vazia, retorna um objeto de sucesso
    if (!text) {
      return { success: true, message: 'Atleta excluído com sucesso' };
    }

    // Se houver conteúdo, tenta fazer parse do JSON
    try {
      return JSON.parse(text);
    } catch (e) {
      return { success: true, message: 'Atleta excluído com sucesso' };
    }
  } catch (error) {
    console.error('Erro ao excluir atleta:', error);
    throw error;
  }
};