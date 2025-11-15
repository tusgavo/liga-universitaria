const API_URL = 'http://localhost:4200/atleticas';

// GET - Listar todas as atléticas
export const obterAtleticas = async () => {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error('Erro ao buscar atléticas');
    }
    return await response.json();
  } catch (error) {
    console.error('Erro ao obter atléticas:', error);
    throw error;
  }
};

// GET - Obter atlética por ID
export const obterAtleticaPorId = async (id) => {
  try {
    const response = await fetch(`${API_URL}/${id}`);
    if (!response.ok) {
      throw new Error('Erro ao buscar atlética');
    }
    return await response.json();
  } catch (error) {
    console.error('Erro ao obter atlética:', error);
    throw error;
  }
};

// POST - Criar nova atlética
export const criarAtletica = async (dados) => {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(dados)
    });
    if (!response.ok) {
      throw new Error('Erro ao criar atlética');
    }
    return await response.json();
  } catch (error) {
    console.error('Erro ao criar atlética:', error);
    throw error;
  }
};

// PUT - Atualizar atlética
export const atualizarAtletica = async (id, dados) => {
  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(dados)
    });
    if (!response.ok) {
      throw new Error('Erro ao atualizar atlética');
    }
    return await response.json();
  } catch (error) {
    console.error('Erro ao atualizar atlética:', error);
    throw error;
  }
};

// DELETE - Deletar atlética
export const deletarAtletica = async (id) => {
  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    });
    if (!response.ok) {
      throw new Error('Erro ao deletar atlética');
    }
    return await response.json();
  } catch (error) {
    console.error('Erro ao deletar atlética:', error);
    throw error;
  }
};