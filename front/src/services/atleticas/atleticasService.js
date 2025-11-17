import { getToken } from '../auth/authService';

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

export const obterAtleticas = async () => {
  const res = await fetch(path('/atleticas'), {
    method: 'GET',
    headers: getHeaders(),
  });

  await tratarErroResposta(res);
  return res.json();
};

export const obterAtleticaPorId = async (id) => {
  const res = await fetch(path(`/atleticas/${id}`), {
    method: 'GET',
    headers: getHeaders(),
  });

  await tratarErroResposta(res);
  return res.json();
};

export const criarAtletica = async (dados) => {
  const res = await fetch(path('/atleticas'), {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(dados),
  });

  await tratarErroResposta(res);
  return res.json();
};

export const atualizarAtletica = async (id, dados) => {
  const res = await fetch(path(`/atleticas/${id}`), {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(dados),
  });

  await tratarErroResposta(res);
  return res.json();
};

export const deletarAtletica = async (id) => {
  const res = await fetch(path(`/atleticas/${id}`), {
    method: 'DELETE',
    headers: getHeaders(),
  });

  await tratarErroResposta(res);
  return res.json();
};