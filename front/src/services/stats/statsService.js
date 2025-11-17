import { getToken } from '../auth/authService';

const BASE_URL = 'http://localhost:4200';

const path = (p) => `${BASE_URL}${p}`;

const getHeaders = () => {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };
};

export const obterEstatisticas = async () => {
  try {
    const [atleticas, campeonatos, atletas] = await Promise.all([
      fetch(path('/atleticas'), { headers: getHeaders() }).then(res => res.json()),
      fetch(path('/campeonatos'), { headers: getHeaders() }).then(res => res.json()),
      fetch(path('/atletas'), { headers: getHeaders() }).then(res => res.json())
    ]);

    return {
      atleticas: atleticas.length || 0,
      campeonatos: campeonatos.length || 0,
      atletas: atletas.length || 0
    };
  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error);
    return {
      atleticas: 0,
      campeonatos: 0,
      atletas: 0
    };
  }
};