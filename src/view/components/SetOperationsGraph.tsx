import React from 'react';
import './SetOperationsGraph.css';
import VennDiagram from './VennDiagram';

const SetOperationsGraph: React.FC = () => {
  return (
    <div className="operations-list-container">
      {/* Tarjeta de Unión */}
      <div className="operation-explanation-card">
        <h3>Unión (A ∪ B)</h3>
        <p>El resultado son todos los elementos que pertenecen a A, a B, o a ambos.</p>
        <VennDiagram 
          labelA="1, 2"
          labelIntersection="3"
          labelB="4, 5"
          highlightA={true}
          highlightIntersection={true}
          highlightB={true}
        />
        <div className="sets-display">
          <div className="input-sets">
            <div className="set-box">A = {'{1, 2, 3}'}</div>
            <div className="set-box">B = {'{3, 4, 5}'}</div>
          </div>
          <div className="result-set"><b>A ∪ B = {'{1, 2, 3, 4, 5}'}</b></div>
        </div>
      </div>

      {/* Tarjeta de Intersección */}
      <div className="operation-explanation-card">
        <h3>Intersección (A ∩ B)</h3>
        <p>El resultado son únicamente los elementos que A y B tienen en común.</p>
        <VennDiagram 
          labelA="1, 2"
          labelIntersection="3, 4"
          labelB="5, 6"
          highlightIntersection={true}
        />
        <div className="sets-display">
          <div className="input-sets">
            <div className="set-box">A = {'{1, 2, 3, 4}'}</div>
            <div className="set-box">B = {'{3, 4, 5, 6}'}</div>
          </div>
          <div className="result-set"><b>A ∩ B = {'{3, 4}'}</b></div>
        </div>
      </div>

      {/* Tarjeta de Diferencia */}
      <div className="operation-explanation-card">
        <h3>Diferencia (A - B)</h3>
        <p>El resultado son los elementos que están en A, pero no están en B.</p>
        <VennDiagram 
          labelA="1, 2"
          labelIntersection="3, 4"
          labelB="5, 6"
          highlightA={true}
        />
        <div className="sets-display">
          <div className="input-sets">
            <div className="set-box">A = {'{1, 2, 3, 4}'}</div>
            <div className="set-box">B = {'{3, 4, 5, 6}'}</div>
          </div>
          <div className="result-set"><b>A - B = {'{1, 2}'}</b></div>
        </div>
      </div>
    </div>
  );
};

export default SetOperationsGraph;
