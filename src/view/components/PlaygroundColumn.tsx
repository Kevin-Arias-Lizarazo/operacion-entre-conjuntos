import React, { useState, useEffect } from 'react';
import { TCalculatedSetCollection, setsModel } from '../../model/setsModel';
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
  const [newDefinition, setNewDefinition] = useState('(A u B) - C');
  const [preview, setPreview] = useState<string>('');

  useEffect(() => {
    if (!newDefinition.trim()) {
      setPreview('');
      return;
    }

    // Usar el modelo para previsualizar el resultado
    const { result, error } = setsModel.previewOperation(newDefinition);

    if (error) {
      setPreview(error);
    } else if (result) {
      setPreview(`{ ${result.join(', ')} }`);
    }
  }, [newDefinition, calculatedSets]); // Recalcular si cambia la definición o los conjuntos base/calculados

  const handleDefineClick = () => {
    if (newDefinition.trim()) {
      onDefineSet(newDefinition);
      setNewDefinition(''); // Limpiar el input después de enviar
    }
  };

  const calculatedSetsArray = Array.from(calculatedSets.values());

  return (
    <div className="column playground-column">
      <header className="column-header">
        <h2>Historial de Resultados</h2>
      </header>

      <div className="history-section">
        {calculatedSetsArray.length === 0 ? (
          <div className="empty-history">
            No hay operaciones guardadas
          </div>
        ) : (
          <div className="calculated-sets-list">
            {calculatedSetsArray.map(set => (
              <CalculatedSetView
                key={set.name}
                set={set}
                onRemove={onRemoveSet}
              />
            ))}
          </div>
        )}
      </div>

      <div className="new-operation-section">
        <h3>Nueva Operación</h3>
        <div className="definition-area">
          <input
            type="text"
            value={newDefinition}
            onChange={(e) => setNewDefinition(e.target.value)}
            placeholder="Ej: A u B"
            className="definition-input"
          />
          <button onClick={handleDefineClick} className="add-btn-primary">Guardar</button>
        </div>
        <div style={{ marginTop: '10px', color: 'var(--color-primary)', textAlign: 'center', fontFamily: 'var(--font-family-monospace)' }}>
          {preview ? `Resultado: ${preview}` : 'Esperando operación...'}
        </div>
      </div>
    </div>
  );
};

export default PlaygroundColumn;
