const BASE_URL =
  (typeof import.meta !== 'undefined' && import.meta?.env?.VITE_API_URL) ||
  (typeof process !== 'undefined' && process?.env?.REACT_APP_API_URL) ||
  'http://localhost:4200';

const path = (p) => `${BASE_URL.replace(/\/$/, '')}/${p.replace(/^\//, '')}`;

export const login = async (email, senha) => {
  try {
    const res = await fetch(path('/auth/login'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, senha }),
    });

    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || 'Erro ao fazer login');
    }

    const data = await res.json();
    
    // Salva token e dados do usuário no localStorage
    if (data.token) {
      localStorage.setItem('token', data.token);
    }
    
    if (data.usuario) {
      localStorage.setItem('usuario', JSON.stringify(data.usuario));
    }

    return data;
  } catch (error) {
    console.error('Erro no login:', error);
    throw error;
  }
};

export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
  window.location.href = '/login';
};

export const obterUsuarioLogado = () => {
  const usuarioStr = localStorage.getItem('usuario');
  if (!usuarioStr) return null;
  
  try {
    return JSON.parse(usuarioStr);
  } catch {
    return null;
  }
};

// Alias para compatibilidade
export const getUsuarioLogado = obterUsuarioLogado;

export const verificarAutenticacao = () => {
  const token = localStorage.getItem('token');
  const usuario = localStorage.getItem('usuario');
  
  return !!(token && usuario);
};

// Alias para compatibilidade
export const isAuthenticated = verificarAutenticacao;

export const obterToken = () => {
  return localStorage.getItem('token');
};

// Alias para compatibilidade
export const getToken = obterToken;

export const isAdmin = () => {
  const usuario = obterUsuarioLogado();
  return usuario?.tipo === 'admin';
};

export const isAtletica = () => {
  const usuario = obterUsuarioLogado();
  return usuario?.tipo === 'atletica';
};

export const obterAtleticaId = () => {
  const usuario = obterUsuarioLogado();
  return usuario?.atletica_id || null;
};