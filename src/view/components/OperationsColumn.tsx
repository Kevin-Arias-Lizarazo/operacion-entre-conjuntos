import React, { useState } from 'react';
import { useMainController } from '../../controller/mainController';

interface IProps {
  controller: ReturnType<typeof useMainController>;
}

const OperationsColumn: React.FC<IProps> = ({ controller }) => {
  const { baseOps, customOps, handleDefineOperation } = controller;
  
  const [newOpName, setNewOpName] = useState('');
  const [newOpDef, setNewOpDef] = useState('');

  const baseOpsArray = Array.from(baseOps.keys());
  const customOpsArray = Array.from(customOps.entries());

  const handleDefine = () => {
    if (newOpName && newOpDef) {
      handleDefineOperation(newOpName, newOpDef);
      setNewOpName('');
      setNewOpDef('');
    }
  };

  return (
    <section className="column">
      <header className="column-header">
        <h2>Operaciones</h2>
      </header>
      <div className="column-content">
        
        <div className="operation-section">
          <h4>Operaciones Base</h4>
          <ul className="op-list">
            {baseOpsArray.map(op => (
              <li key={op}><b>{op}</b>: (A, B) → ...</li>
            ))}
          </ul>
        </div>

        <div className="operation-section">
          <h4>Operaciones Personalizadas</h4>
          <ul className="op-list">
            {customOpsArray.map(([name, definition]) => (
              <li key={name}><b>{name}</b>: {definition}</li>
            ))}
          </ul>
        </div>

        <div className="operation-section define-op-form">
          <h4>Definir Nueva Operación</h4>
          <input 
            type="text" 
            placeholder="NOMBRE_OP" 
            value={newOpName}
            onChange={e => setNewOpName(e.target.value.toUpperCase())} 
          />
          <input 
            type="text" 
            placeholder="A u B"
            value={newOpDef}
            onChange={e => setNewOpDef(e.target.value)} 
          />
          <button onClick={handleDefine}>Definir</button>
        </div>

      </div>
    </section>
  );
};

export default OperationsColumn;
