import React, { useState } from 'react';
import { ICustomOperation } from '../../model/operationsModel';

interface OperationsColumnProps {
  customOperations: Map<string, ICustomOperation>;
  handleDefineOperation: (definition: string) => void;
  handleRemoveOperation: (name: string) => void;
}

export function OperationsColumn({
  customOperations,
  handleDefineOperation,
  handleRemoveOperation,
}: OperationsColumnProps) {
  const [opDefinition, setOpDefinition] = useState('mi_union(A,B) = A u B');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (opDefinition.trim()) {
      handleDefineOperation(opDefinition);
    }
  };

  return (
    <div className="column">
      <header className="column-header">
        <h2>Operaciones Personalizadas</h2>
      </header>
      <div className="sets-list">
        {Array.from(customOperations.values()).map((op) => (
          <div key={op.name} className="set-item-wrapper custom-op-item">
            <div className="set-item">
              <span className="set-name">{op.name}</span>
              <span className="set-def" title={`Parámetros: ${op.params.join(', ')}`}>
                ({op.params.join(', ')}) = {op.expression.join(' ')}
              </span>
            </div>
            <button
              onClick={() => handleRemoveOperation(op.name)}
              className="delete-button"
              aria-label={`Eliminar operación ${op.name}`}
              title="Eliminar operación"
            >
              &times;
            </button>
          </div>
        ))}
      </div>
      <hr />
      <p className="description">Define plantillas reutilizables. Usa letras mayúsculas para los parámetros.</p>
      <form onSubmit={handleSubmit} className="definition-form">
        <input
          value={opDefinition}
          onChange={(e) => setOpDefinition(e.target.value)}
          type="text"
          placeholder="mi_op(A,B) = A n B"
          aria-label="Definir nueva operación"
          className="definition-input"
        />
        <button type="submit" className="add-btn-primary">Definir</button>
      </form>
    </div>
  );
}
