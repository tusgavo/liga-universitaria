import { useMemo, useState } from 'react';
import './modal.css';

export default function Modal({
  isOpen,
  onClose,
  onSubmit,
  formData,
  onFormChange,
  onModalidadesChange,
  onAtleticasChange,
  atleticasOptions = [],
  enviando,
  editandoId,
  modalidadesOpcoes
}) {
  const [search, setSearch] = useState('');

  // Filtra atléticas compatíveis com as modalidades selecionadas
  const atleticasCompativeis = useMemo(() => {
    if (!formData.modalidades || formData.modalidades.length === 0) {
      return [];
    }

    return (atleticasOptions || []).filter(atletica => {
      return formData.modalidades.some(mod => 
        Array.isArray(atletica.modalidades) && atletica.modalidades.includes(mod)
      );
    });
  }, [atleticasOptions, formData.modalidades]);

  const atleticasFiltradas = useMemo(() => {
    const term = search.trim().toLowerCase();
    return term
      ? atleticasCompativeis.filter(a => (a.nome || '').toLowerCase().includes(term))
      : atleticasCompativeis;
  }, [search, atleticasCompativeis]);

  const selecionadasCount = formData.atleticasIds?.length || 0;

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>{editandoId ? 'Editar Campeonato' : 'Novo Campeonato'}</h2>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>

        <form onSubmit={onSubmit} className="modal-form">
          <div className="form-group">
            <label htmlFor="nome">Nome do Campeonato:</label>
            <input
              type="text"
              id="nome"
              name="nome"
              value={formData.nome}
              onChange={onFormChange}
              required
              disabled={enviando}
            />
          </div>

          <div className="form-group">
            <label htmlFor="descricao">Descrição:</label>
            <textarea
              id="descricao"
              name="descricao"
              value={formData.descricao}
              onChange={onFormChange}
              rows="4"
              disabled={enviando}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="dataInicio">Data de Início:</label>
              <input
                type="date"
                id="dataInicio"
                name="dataInicio"
                value={formData.dataInicio}
                onChange={onFormChange}
                required
                disabled={enviando}
              />
            </div>

            <div className="form-group">
              <label htmlFor="dataFim">Data de Fim:</label>
              <input
                type="date"
                id="dataFim"
                name="dataFim"
                value={formData.dataFim}
                onChange={onFormChange}
                required
                disabled={enviando}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="local">Local:</label>
            <input
              type="text"
              id="local"
              name="local"
              value={formData.local}
              onChange={onFormChange}
              required
              disabled={enviando}
            />
          </div>

          <div className="form-group">
            <label>Modalidades:</label>
            <div className="modalidades-grid">
              {modalidadesOpcoes.map(modalidade => (
                <div key={modalidade} className="modalidade-item">
                  <input
                    type="checkbox"
                    id={modalidade}
                    name="modalidades"
                    value={modalidade}
                    checked={formData.modalidades.includes(modalidade)}
                    onChange={onModalidadesChange}
                    disabled={enviando}
                  />
                  <label htmlFor={modalidade}>{modalidade}</label>
                </div>
              ))}
            </div>
          </div>

          <div className="form-group atleticas-section">
            <div className="atleticas-header">
              <div className="header-left">
                <label>Atléticas Participantes</label>
                <span className="subtitle">Selecione as atléticas que participarão do campeonato</span>
              </div>
              <span className="count-badge">
                <span className="count-number">{selecionadasCount}</span>
                <span className="count-text">selecionada{selecionadasCount !== 1 ? 's' : ''}</span>
              </span>
            </div>

            {formData.modalidades.length === 0 ? (
              <div className="hint-box">
                <svg className="hint-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="hint">Selecione pelo menos uma modalidade para ver as atléticas disponíveis.</p>
              </div>
            ) : (
              <>
                <div className="atleticas-toolbar">
                  <div className="search-container">
                    <svg className="search-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input
                      type="text"
                      className="search-input"
                      placeholder="Buscar atlética..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      disabled={enviando}
                    />
                    {search && (
                      <button 
                        type="button"
                        className="clear-search"
                        onClick={() => setSearch('')}
                      >
                        ×
                      </button>
                    )}
                  </div>
                  <div className="results-info">
                    {atleticasFiltradas.length} atlética{atleticasFiltradas.length !== 1 ? 's' : ''} disponíve{atleticasFiltradas.length !== 1 ? 'is' : 'l'}
                  </div>
                </div>

                <div className="atleticas-grid">
                  {atleticasFiltradas.length === 0 ? (
                    <div className="empty-state">
                      <svg className="empty-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <p>
                        {search 
                          ? 'Nenhuma atlética encontrada com esse nome.' 
                          : 'Nenhuma atlética disponível para as modalidades selecionadas.'}
                      </p>
                    </div>
                  ) : (
                    atleticasFiltradas.map(atletica => {
                      const checked = formData.atleticasIds?.includes(String(atletica.id));
                      return (
                        <label
                          key={atletica.id}
                          className={'atletica-item ' + (checked ? 'checked' : '')}
                        >
                          <input
                            type="checkbox"
                            className="visually-hidden"
                            value={String(atletica.id)}
                            checked={checked}
                            onChange={onAtleticasChange}
                            disabled={enviando}
                          />
                          <div className="atletica-card">
                            <div className="atletica-logo">
                              {atletica.imagem ? (
                                <img 
                                  src={`http://localhost:4200/uploads/atleticas/${atletica.imagem}`}
                                  alt={atletica.nome}
                                  onError={(e) => {
                                    e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60"><rect width="60" height="60" fill="%23ddd"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-size="24" fill="%23999">?</text></svg>';
                                  }}
                                />
                              ) : (
                                <div className="atletica-logo-placeholder">
                                  {atletica.nome?.charAt(0)?.toUpperCase() || '?'}
                                </div>
                              )}
                            </div>
                            <div className="atletica-info">
                              <div className="atletica-name">{atletica.nome}</div>
                              {Array.isArray(atletica.modalidades) && atletica.modalidades.length > 0 && (
                                <div className="atletica-tags">
                                  {atletica.modalidades.map(m => (
                                    <span
                                      key={m}
                                      className={'tag ' + (formData.modalidades.includes(m) ? 'tag-match' : 'tag-normal')}
                                    >
                                      {m}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                            {checked && (
                              <div className="check-icon">
                                <svg fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              </div>
                            )}
                          </div>
                        </label>
                      );
                    })
                  )}
                </div>
              </>
            )}
          </div>

          <div className="modal-actions">
            <button type="submit" disabled={enviando} className="btn-submit">
              {enviando ? 'Processando...' : (editandoId ? 'Atualizar' : 'Cadastrar')}
            </button>
            <button type="button" onClick={onClose} disabled={enviando} className="btn-cancel">
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}