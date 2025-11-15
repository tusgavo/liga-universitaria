import './modal.css';

export default function Modal({ 
  isOpen, 
  onClose, 
  onSubmit, 
  formData, 
  onFormChange,
  onModalidadesChange,
  enviando,
  editandoId,
  modalidadesOpcoes
}) {
  
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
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

          <div className="form-group">
            <label htmlFor="participantes">Participantes:</label>
            <input
              type="number"
              id="participantes"
              name="participantes"
              value={formData.participantes}
              onChange={onFormChange}
              required
              disabled={enviando}
              min="0"
            />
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