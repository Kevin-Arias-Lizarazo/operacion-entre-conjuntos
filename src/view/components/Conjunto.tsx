import React from 'react';
import { useSetName, useSetElements } from '../hooks/useInput';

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
  
  return (
    <div className={'conjunto-container'}>
      <input 
        {...nameInput} 
        className="set-name-input" 
      />
      <span className="set-equals"> = </span>
      <span className="set-brace">{'{'}</span>
      <input 
        {...elementsInput} 
        className="set-elements-input" 
      />
      <span className="set-brace">{'}'}</span>
      <button 
        onClick={() => onRemove(name)} 
        className="remove-btn"
      >
        ×
      </button>
    </div>
  );
};

export default Conjunto;
