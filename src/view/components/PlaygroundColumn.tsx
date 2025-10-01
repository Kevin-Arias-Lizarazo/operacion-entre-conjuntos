import React, { useState } from 'react';
import { TCalculatedSetCollection } from '../../model/setsModel';
import CalculatedSetView from './CalculatedSetView';

interface IProps {
  calculatedSets: TCalculatedSetCollection;
  onDefineSet: (definition: string) => void;
  onRemoveSet: (name: string) => void;
}

/**
 * Columna derecha de la UI. Contiene el área para definir y ver conjuntos calculados.
 */
const PlaygroundColumn: React.FC<IProps> = ({ calculatedSets, onDefineSet, onRemoveSet }) => {
  const [newDefinition, setNewDefinition] = useState('');

  const handleDefineClick = () => {
    if (newDefinition.trim()) {
      onDefineSet(newDefinition);
      setNewDefinition(''); // Limpiar el input después de enviar
    }
  };

  return (
    <div className="column playground-column">
      <h3>Playground (Conjuntos Calculados)</h3>
      
      <div className="definition-area">
        <input 
          type="text"
          value={newDefinition}
          onChange={(e) => setNewDefinition(e.target.value)}
          placeholder="Ej: C = A u B"
          className="definition-input"
        />
        <button onClick={handleDefineClick}>Definir</button>
      </div>

      <hr />

      <div className="calculated-sets-list">
        {Array.from(calculatedSets.values()).map(set => (
          <CalculatedSetView 
            key={set.name} 
            set={set}
            onRemove={onRemoveSet}
          />
        ))}
      </div>
    </div>
  );
};

export default PlaygroundColumn;
