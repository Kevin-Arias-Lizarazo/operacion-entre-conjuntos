import React from 'react';
import Conjunto from './Conjunto';
import { TBaseSetCollection } from '../../model/setsModel';

interface IProps {
  sets: TBaseSetCollection;
  onUpdateElements: (name: string, elements: string[]) => void;
  onAddSet: () => void;
  onRemoveSet: (name: string) => void;
  onRenameSet: (oldName: string, newName: string) => void;
}

const SetsColumn: React.FC<IProps> = ({ sets, onUpdateElements, onAddSet, onRemoveSet, onRenameSet }) => {

  const setsArray = Array.from(sets.entries());

  return (
    <section className="column">
      <header className="column-header">
        <h2>Conjuntos Base</h2>
        <button onClick={onAddSet} className="add-btn">+</button>
      </header>
      <div className="column-content">
        {setsArray.map(([name, elements]) => (
          <Conjunto
            key={name}
            name={name}
            elements={Array.from(elements)}
            onRename={onRenameSet}
            onUpdateElements={onUpdateElements}
            onRemove={onRemoveSet}
          />
        ))}
      </div>
    </section>
  );
};

export default SetsColumn;
