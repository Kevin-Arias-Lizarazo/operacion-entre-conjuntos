import React from 'react';
import './GraphModal.css';
import SetOperationsGraph from './SetOperationsGraph'; // Importar el nuevo componente

interface GraphModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const GraphModal: React.FC<GraphModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="graph-modal-overlay">
      <div className="graph-modal-content">
        <button onClick={onClose} className="graph-modal-close-btn">
          &times;
        </button>
        <SetOperationsGraph /> {/* Renderizar el componente de grafos */}
      </div>
    </div>
  );
};

export default GraphModal;
