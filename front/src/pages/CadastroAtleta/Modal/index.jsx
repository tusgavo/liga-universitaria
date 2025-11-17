import { useState } from 'react';
import './modal.css';

export default function Modal({ 
  isOpen, 
  onClose, 
  onSubmit, 
  formData, 
  onFormChange, 
  onModalidadeChange,
  modalidadesDisponiveis,
  enviando, 
  editandoId,
  atleticas,
  isAdmin 
}) {
  const [abaAtiva, setAbaAtiva] = useState('dados-pessoais');

  if (!isOpen) return null;

  // Funções de formatação
  const formatarTelefone = (valor) => {
    const numeros = valor.replace(/\D/g, '');
    
    if (numeros.length <= 2) {
      return numeros;
    } else if (numeros.length <= 7) {
      return `(${numeros.slice(0, 2)}) ${numeros.slice(2)}`;
    } else if (numeros.length <= 11) {
      return `(${numeros.slice(0, 2)}) ${numeros.slice(2, 7)}-${numeros.slice(7, 11)}`;
    }
    return `(${numeros.slice(0, 2)}) ${numeros.slice(2, 7)}-${numeros.slice(7, 11)}`;
  };

  const formatarCPF = (valor) => {
    const numeros = valor.replace(/\D/g, '');
    if (numeros.length <= 11) {
      return numeros.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
    }
    return valor;
  };

  // Handlers
  const handleTelefoneChange = (e) => {
    const valorFormatado = formatarTelefone(e.target.value);
    onFormChange({ target: { name: 'telefone', value: valorFormatado } });
  };

  const handleCPFChange = (e) => {
    const valorFormatado = formatarCPF(e.target.value);
    onFormChange({ target: { name: 'cpf', value: valorFormatado } });
  };

  // Validação de campos preenchidos por aba
  const validarAba = (aba) => {
    if (aba === 'dados-pessoais') {
      return formData.nome && formData.cpf && formData.rg && formData.data_nascimento;
    }
    if (aba === 'contato') {
      return formData.telefone;
    }
    if (aba === 'academico') {
      return formData.curso && formData.semestre;
    }
    return true;
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div className="header-content">
            <div className="header-icon-wrapper">
              <div className="header-icon">{editandoId ? '✏️' : '➕'}</div>
            </div>
            <div className="header-text">
              <h2 className="modal-title">{editandoId ? 'Editar Atleta' : 'Novo Atleta'}</h2>
              <p className="modal-subtitle">Preencha todos os dados do atleta</p>
            </div>
          </div>
          <button onClick={onClose} className="btn-close" disabled={enviando}>
            <svg width="24" height="24" fill="currentColor" viewBox="0 0 16 16">
              <path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8 2.146 2.854Z"/>
            </svg>
          </button>
        </div>

        {/* Form Content */}
        <form onSubmit={onSubmit} className="modal-form">
          <div className="form-content">
            {/* Seção: Dados Pessoais */}
            <div className="form-section">
              <div className="section-header">
                <div className="section-icon">👤</div>
                <h3 className="section-title">Dados Pessoais</h3>
              </div>

              <div className="form-grid">
                <div className="form-group full-width">
                  <label htmlFor="nome" className="form-label">
                    Nome Completo *
                  </label>
                  <input
                    type="text"
                    id="nome"
                    name="nome"
                    value={formData.nome}
                    onChange={onFormChange}
                    required
                    disabled={enviando}
                    placeholder="Digite o nome completo"
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="cpf" className="form-label">
                    CPF *
                  </label>
                  <input
                    type="text"
                    id="cpf"
                    name="cpf"
                    value={formData.cpf}
                    onChange={handleCPFChange}
                    required
                    disabled={enviando}
                    placeholder="000.000.000-00"
                    className="form-input"
                    maxLength="14"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="rg" className="form-label">
                    RG *
                  </label>
                  <input
                    type="text"
                    id="rg"
                    name="rg"
                    value={formData.rg}
                    onChange={onFormChange}
                    required
                    disabled={enviando}
                    placeholder="00.000.000-0"
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="data_nascimento" className="form-label">
                    Data de Nascimento *
                  </label>
                  <input
                    type="date"
                    id="data_nascimento"
                    name="data_nascimento"
                    value={formData.data_nascimento}
                    onChange={onFormChange}
                    required
                    disabled={enviando}
                    className="form-input"
                    max={new Date().toISOString().split('T')[0]}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="telefone" className="form-label">
                    Telefone *
                  </label>
                  <input
                    type="tel"
                    id="telefone"
                    name="telefone"
                    value={formData.telefone}
                    onChange={handleTelefoneChange}
                    required
                    disabled={enviando}
                    placeholder="(00) 00000-0000"
                    className="form-input"
                    maxLength="15"
                  />
                </div>
              </div>
            </div>

            {/* Seção: Informações Acadêmicas */}
            <div className="form-section">
              <div className="section-header">
                <div className="section-icon">🎓</div>
                <h3 className="section-title">Informações Acadêmicas</h3>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="curso" className="form-label">
                    Curso *
                  </label>
                  <input
                    type="text"
                    id="curso"
                    name="curso"
                    value={formData.curso}
                    onChange={onFormChange}
                    required
                    disabled={enviando}
                    placeholder="Ex: Engenharia, Medicina..."
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="semestre" className="form-label">
                    Semestre *
                  </label>
                  <input
                    type="number"
                    id="semestre"
                    name="semestre"
                    value={formData.semestre}
                    onChange={onFormChange}
                    required
                    disabled={enviando}
                    placeholder="Ex: 1, 2, 3..."
                    className="form-input"
                    min="1"
                    max="20"
                  />
                </div>

                {isAdmin && atleticas && atleticas.length > 0 && (
                  <div className="form-group full-width">
                    <label htmlFor="atletica_id" className="form-label">
                      Atlética *
                    </label>
                    <select
                      id="atletica_id"
                      name="atletica_id"
                      value={formData.atletica_id}
                      onChange={onFormChange}
                      required
                      disabled={enviando}
                      className="form-input form-select"
                    >
                      <option value="">Selecione uma atlética</option>
                      {atleticas.map((atletica) => (
                        <option key={atletica.id} value={atletica.id}>
                          {atletica.nome} ({atletica.sigla})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>

            {/* Seção: Modalidades */}
            <div className="form-section">
              <div className="section-header">
                <div className="section-icon">🏆</div>
                <h3 className="section-title">Modalidades Esportivas</h3>
                <span className="modalidades-contador">
                  {formData.modalidades?.length || 0} selecionada{formData.modalidades?.length !== 1 ? 's' : ''}
                </span>
              </div>

              <div className="modalidades-grid-cards">
                {modalidadesDisponiveis?.map(modalidade => (
                  <div
                    key={modalidade}
                    className={`modalidade-card ${formData.modalidades?.includes(modalidade) ? 'selected' : ''} ${enviando ? 'disabled' : ''}`}
                    onClick={() => !enviando && onModalidadeChange(modalidade)}
                  >
                    <input
                      type="checkbox"
                      checked={formData.modalidades?.includes(modalidade)}
                      onChange={() => onModalidadeChange(modalidade)}
                      disabled={enviando}
                      className="modalidade-checkbox"
                    />
                    <div className="modalidade-icon">
                      {modalidade === 'Futsal' && '⚽'}
                      {modalidade === 'Futebol' && '⚽'}
                      {modalidade === 'Vôlei' && '🏐'}
                      {modalidade === 'Basquete' && '🏀'}
                      {modalidade === 'Handebol' && '🤾'}
                      {modalidade === 'Natação' && '🏊'}
                      {modalidade === 'Tênis' && '🎾'}
                      {modalidade === 'Xadrez' && '♟️'}
                      {modalidade === 'E-sports' && '🎮'}
                    </div>
                    <div className="modalidade-nome">{modalidade}</div>
                    <div className="modalidade-check">✓</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="modal-footer">
            <button 
              type="button" 
              onClick={onClose} 
              className="btn-cancel"
              disabled={enviando}
            >
              <svg width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
                <path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8 2.146 2.854Z"/>
              </svg>
              Cancelar
            </button>

            <button 
              type="submit" 
              className="btn-submit"
              disabled={enviando || (formData.modalidades?.length || 0) === 0}
            >
              {enviando ? (
                <>
                  <div className="spinner-small"></div>
                  <span>Salvando...</span>
                </>
              ) : (
                <>
                  <svg width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
                    <path d="M10.97 4.97a.75.75 0 0 1 1.07 1.05l-3.99 4.99a.75.75 0 0 1-1.08.02L4.324 8.384a.75.75 0 1 1 1.06-1.06l2.094 2.093 3.473-4.425a.267.267 0 0 1 .02-.022z"/>
                  </svg>
                  <span>{editandoId ? 'Atualizar Atleta' : 'Cadastrar Atleta'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}