import React from 'react';
import { ICalculatedSet } from '../../model/setsModel';

interface IProps {
  set: ICalculatedSet;
  onRemove: (name: string) => void;
  // Podríamos añadir funciones para editar en el futuro
}

/**
 * Muestra un único conjunto calculado, su definición y su resultado.
 */
const CalculatedSetView: React.FC<IProps> = ({ set, onRemove }) => {
  const elementsString = Array.from(set.result).sort().join(', ');

  return (
    <div className="calculated-set-view">
      <div className="header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="name">{set.name}</span>
          <span className="definition">= {set.definition}</span>
        </div>
        <button
          onClick={() => onRemove(set.name)}
          className="delete-button"
          title="Eliminar conjunto calculado"
        >
          &times;
        </button>
      </div>

      {!set.error ? (
        <div className="result">
          {'{ '}{elementsString || '∅'}{' }'}
        </div>
      ) : (
        <div className="error">
          {set.error}
        </div>
      )}
    </div>
  );
};

export default CalculatedSetView;
