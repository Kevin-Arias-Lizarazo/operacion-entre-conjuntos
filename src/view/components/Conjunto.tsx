import React from 'react';
import { useSetName } from '../hooks/useSetName';
import { useSetElements } from '../hooks/useSetElements';

interface IProps {
  name: string;
  elements: string[];
  onRename: (oldName: string, newName: string) => void;
  onUpdateElements: (name: string, elements: string[]) => void;
  onRemove: (name: string) => void;
}

const Conjunto: React.FC<IProps> = ({ name, elements, onRename, onUpdateElements, onRemove }) => {

  const nameInput = useSetName(name, name, onRename);
  const elementsInput = useSetElements(null, elements, name, onUpdateElements);

  const isUniversal = name === 'U';

  return (
    <div className={'conjunto-container'}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
        <input
          {...nameInput}
          className="set-name-input"
          type="text"
          aria-label="Nombre del conjunto"
          disabled={isUniversal}
          title={isUniversal ? "El conjunto Universo no se puede renombrar" : ""}
        />
        <span className="set-equals">=</span>
        <span className="set-brace">{'{'}</span>
        <input
          {...elementsInput}
          className="set-elements-input"
          placeholder="1, 2, 3..."
          aria-label="Elementos del conjunto"
          disabled={isUniversal}
          title={isUniversal ? "El conjunto Universo se calcula automáticamente" : ""}
        />
        <span className="set-brace">{'}'}</span>
      </div>
      {!isUniversal && (
        <button
          onClick={() => onRemove(name)}
          className="remove-btn"
          title="Eliminar conjunto"
        >
          &times;
        </button>
      )}
    </div>
  );
};

export default Conjunto;
