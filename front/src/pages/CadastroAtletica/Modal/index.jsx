import { useRef, useEffect } from 'react';
import Select from 'react-select';
import './modal.css';

const MODALIDADES_DISPONIVEIS = [
  { nome: 'Futsal', icone: '⚽' },
  { nome: 'Futebol', icone: '🏈' },
  { nome: 'Vôlei', icone: '🏐' },
  { nome: 'Basquete', icone: '🏀' },
  { nome: 'Handebol', icone: '🤾' },
  { nome: 'Natação', icone: '🏊' },
  { nome: 'Tênis', icone: '🎾' },
  { nome: 'Xadrez', icone: '♟️' },
  { nome: 'E-sports', icone: '🎮' }
];

export default function Modal({ 
  isOpen, 
  onClose, 
  onSubmit, 
  formData, 
  onFormChange,
  onModalidadeChange,
  enviando,
  editandoId,
  estados,
  cidades,
  carregandoCidades
}) {
  if (!isOpen) return null;

  // Converte cidades para formato do react-select
  const cidadesOptions = cidades.map(cidade => ({
    value: cidade.nome,
    label: cidade.nome
  }));

  // Valor selecionado do react-select
  const cidadeSelecionada = formData.cidade 
    ? { value: formData.cidade, label: formData.cidade }
    : null;

  // Handler para mudança de cidade
  const handleCidadeChange = (selectedOption) => {
    const event = {
      target: {
        name: 'cidade',
        value: selectedOption ? selectedOption.value : ''
      }
    };
    onFormChange(event);
  };

  // Estilos customizados para o react-select
  const customStyles = {
    control: (base, state) => ({
      ...base,
      padding: '0.375rem',
      borderColor: state.isFocused ? '#667eea' : '#e0e0e0',
      borderWidth: '2px',
      borderRadius: '8px',
      boxShadow: state.isFocused ? '0 0 10px rgba(102, 126, 234, 0.2)' : 'none',
      '&:hover': {
        borderColor: '#667eea'
      }
    }),
    option: (base, state) => ({
      ...base,
      backgroundColor: state.isSelected 
        ? '#667eea' 
        : state.isFocused 
          ? '#f0f0f0' 
          : 'white',
      color: state.isSelected ? 'white' : '#2c3e50',
      cursor: 'pointer',
      '&:active': {
        backgroundColor: '#667eea'
      }
    }),
    placeholder: (base) => ({
      ...base,
      color: '#95a5a6'
    })
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{editandoId ? 'Editar Atlética' : 'Nova Atlética'}</h2>
          <button className="btn-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={onSubmit} className="modal-form">
          <div className="form-section">
            <h3>📋 Dados da Atlética</h3>
            
            <div className="form-group">
              <label htmlFor="nome">Nome: *</label>
              <input
                type="text"
                id="nome"
                name="nome"
                value={formData.nome}
                onChange={onFormChange}
                required
                disabled={enviando}
                placeholder="Ex: Atlética de Engenharia"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="sigla">Sigla: *</label>
                <input
                  type="text"
                  id="sigla"
                  name="sigla"
                  value={formData.sigla}
                  onChange={onFormChange}
                  required
                  disabled={enviando}
                  placeholder="Ex: AE"
                  maxLength={10}
                />
              </div>

              <div className="form-group">
                <label htmlFor="dataFundacao">Data de Fundação: *</label>
                <input
                  type="date"
                  id="dataFundacao"
                  name="dataFundacao"
                  value={formData.dataFundacao}
                  onChange={onFormChange}
                  required
                  disabled={enviando}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="instituicao">Instituição: *</label>
              <input
                type="text"
                id="instituicao"
                name="instituicao"
                value={formData.instituicao}
                onChange={onFormChange}
                required
                disabled={enviando}
                placeholder="Ex: UNIFESP"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="estado">Estado: *</label>
                <select
                  id="estado"
                  name="estado"
                  value={formData.estado}
                  onChange={onFormChange}
                  required
                  disabled={enviando}
                >
                  <option value="">Selecione um estado</option>
                  {estados.map(estado => (
                    <option key={estado.sigla} value={estado.sigla}>
                      {estado.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="cidade">Cidade: *</label>
                <Select
                  id="cidade"
                  name="cidade"
                  value={cidadeSelecionada}
                  onChange={handleCidadeChange}
                  options={cidadesOptions}
                  isDisabled={enviando || !formData.estado || carregandoCidades}
                  isLoading={carregandoCidades}
                  placeholder={
                    !formData.estado 
                      ? 'Selecione um estado primeiro' 
                      : carregandoCidades 
                        ? 'Carregando cidades...' 
                        : 'Digite para buscar...'
                  }
                  noOptionsMessage={() => 'Nenhuma cidade encontrada'}
                  loadingMessage={() => 'Carregando...'}
                  styles={customStyles}
                  isClearable
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="modalidades-label">
                🏆 Modalidades: * 
                <span className="modalidades-contador">
                  ({formData.modalidades.length} selecionada{formData.modalidades.length !== 1 ? 's' : ''})
                </span>
              </label>
              <div className="modalidades-grid-cards">
                {MODALIDADES_DISPONIVEIS.map(modalidade => (
                  <div
                    key={modalidade.nome}
                    className={`modalidade-card ${formData.modalidades.includes(modalidade.nome) ? 'selected' : ''} ${enviando ? 'disabled' : ''}`}
                    onClick={() => !enviando && onModalidadeChange(modalidade.nome)}
                  >
                    <input
                      type="checkbox"
                      checked={formData.modalidades.includes(modalidade.nome)}
                      onChange={() => onModalidadeChange(modalidade.nome)}
                      disabled={enviando}
                      className="modalidade-checkbox"
                    />
                    <div className="modalidade-icone">{modalidade.icone}</div>
                    <div className="modalidade-nome">{modalidade.nome}</div>
                    <div className="modalidade-check">✓</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="cores">Cores: *</label>
              <input
                type="text"
                id="cores"
                name="cores"
                value={formData.cores}
                onChange={onFormChange}
                required
                disabled={enviando}
                placeholder="Ex: Azul e Branco"
              />
            </div>

            <div className="form-group">
              <label htmlFor="logoUrl">URL do Logo:</label>
              <input
                type="url"
                id="logoUrl"
                name="logoUrl"
                value={formData.logoUrl}
                onChange={onFormChange}
                disabled={enviando}
                placeholder="https://exemplo.com/logo.png"
              />
            </div>
          </div>

          {!editandoId && (
            <div className="form-section">
              <h3>👤 Dados do Usuário da Atlética</h3>
              <p className="section-description">
                Esses dados serão usados para criar o login de acesso da atlética
              </p>

              <div className="form-group">
                <label htmlFor="nomeUsuario">Nome do Responsável: *</label>
                <input
                  type="text"
                  id="nomeUsuario"
                  name="nomeUsuario"
                  value={formData.nomeUsuario}
                  onChange={onFormChange}
                  required={!editandoId}
                  disabled={enviando}
                  placeholder="Ex: João Silva"
                />
              </div>

              <div className="form-group">
                <label htmlFor="emailUsuario">E-mail de Login: *</label>
                <input
                  type="email"
                  id="emailUsuario"
                  name="emailUsuario"
                  value={formData.emailUsuario}
                  onChange={onFormChange}
                  required={!editandoId}
                  disabled={enviando}
                  placeholder="atletica@example.com"
                />
              </div>

              <div className="form-group">
                <label htmlFor="senhaUsuario">Senha: *</label>
                <input
                  type="password"
                  id="senhaUsuario"
                  name="senhaUsuario"
                  value={formData.senhaUsuario}
                  onChange={onFormChange}
                  required={!editandoId}
                  disabled={enviando}
                  placeholder="Mínimo 6 caracteres"
                  minLength={6}
                />
              </div>
            </div>
          )}

          <div className="modal-footer">
            <button 
              type="button" 
              onClick={onClose} 
              className="btn-cancelar"
              disabled={enviando}
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              className="btn-salvar"
              disabled={enviando}
            >
              {enviando ? 'Salvando...' : editandoId ? 'Atualizar' : 'Criar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}