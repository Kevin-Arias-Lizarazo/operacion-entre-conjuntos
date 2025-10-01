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
  const elementsString = Array.from(set.result).join(', ');

  return (
    <div className="calculated-set-view set-item-wrapper">
      <div className="set-item">
        <span className="set-name">{set.name}</span>
        <span className="set-equals"> = </span>
        <span className="set-definition">{set.definition}</span>
        <div className="set-result">
          <span className="set-brace">{'{'}</span>
          <span className="set-elements">{elementsString}</span>
          <span className="set-brace">{'}'}</span>
          {set.error && <span className="error-badge">ERROR</span>}
        </div>
      </div>
      <button 
        onClick={() => onRemove(set.name)} 
        className="delete-button"
        aria-label={`Eliminar conjunto ${set.name}`}
      >
        &times;
      </button>
    </div>
  );
};

export default CalculatedSetView;
