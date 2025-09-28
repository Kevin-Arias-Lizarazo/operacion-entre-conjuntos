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

  const nameInput = useSetName(name, (newName) => onRename(name, newName));
  const elementsInput = useSetElements(elements, (newElements) => onUpdateElements(name, newElements));
  
  const isUniverse = name === 'U';

  return (
    <div className={`conjunto-container ${isUniverse ? 'is-universe' : ''}`}>
      <input 
        {...nameInput} 
        className="set-name-input" 
        readOnly={isUniverse} 
      />
      <span className="set-equals"> = </span>
      <span className="set-brace">{'{'}</span>
      <input 
        {...elementsInput} 
        className="set-elements-input" 
        readOnly={isUniverse} 
      />
      <span className="set-brace">{'}'}</span>
      <button 
        onClick={() => onRemove(name)} 
        className="remove-btn" 
        disabled={isUniverse}
      >
        ×
      </button>
    </div>
  );
};

export default Conjunto;
