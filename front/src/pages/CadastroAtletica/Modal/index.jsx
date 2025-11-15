import { useRef, useEffect } from 'react';
import Select from 'react-select';
import './modal.css';

export default function Modal({ 
  isOpen, 
  onClose, 
  onSubmit, 
  formData, 
  onFormChange, 
  onModalidadesChange,
  estados,
  cidadesOptions,
  loading,
  enviando,
  editandoId,
  modalidadesOpcoes,
  selectRef
}) {
  
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{editandoId ? 'Editar Atlética' : 'Cadastro de Atlética'}</h2>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>

        <form onSubmit={onSubmit} className="modal-form">
          <div className="form-group">
            <label htmlFor="nome">Nome da Atlética:</label>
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
            <label htmlFor="universidade">Universidade:</label>
            <input
              type="text"
              id="universidade"
              name="universidade"
              value={formData.universidade}
              onChange={onFormChange}
              required
              disabled={enviando}
            />
          </div>

          <div className="form-group">
            <label htmlFor="estado">Estado:</label>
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
            <label htmlFor="cidade">Cidade:</label>
            <Select
              ref={selectRef}
              id="cidade"
              name="cidade"
              value={cidadesOptions.find(option => option.value === formData.cidade)}
              onChange={(selectedOption) => {
                onFormChange({
                  target: {
                    name: 'cidade',
                    value: selectedOption ? selectedOption.value : ''
                  }
                });
              }}
              options={cidadesOptions}
              isDisabled={!formData.estado || loading || enviando}
              isLoading={loading}
              placeholder={loading ? 'Carregando cidades...' : 'Selecione uma cidade'}
              noOptionsMessage={() => 'Nenhuma cidade encontrada'}
              className="react-select-container"
              classNamePrefix="react-select"
            />
          </div>

          <div className="form-group">
            <label htmlFor="responsavel">Nome do Responsável:</label>
            <input
              type="text"
              id="responsavel"
              name="responsavel"
              value={formData.responsavel}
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