import React from 'react';
import { ICalculatedSet } from '../../model/setsModel';

interface IProps {
  set: ICalculatedSet;
  // Podríamos añadir funciones para eliminar o editar en el futuro
}

/**
 * Muestra un único conjunto calculado, su definición y su resultado.
 * Es de sólo lectura por diseño.
 */
const CalculatedSetView: React.FC<IProps> = ({ set }) => {
  const elementsString = Array.from(set.result).join(', ');

  return (
    <div className="calculated-set-view">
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
  );
};

export default CalculatedSetView;
