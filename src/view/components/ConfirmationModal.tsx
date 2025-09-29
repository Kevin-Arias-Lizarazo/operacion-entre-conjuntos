import React from 'react';

interface IProps {
  isOpen: boolean;
  title: string;
  message: string;
  onCancel: () => void;
  onShowDependencies: () => void;
  onConfirm: () => void;
}

const ConfirmationModal: React.FC<IProps> = ({
  isOpen,
  title,
  message,
  onCancel,
  onShowDependencies,
  onConfirm,
}) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>{title}</h2>
        <p>{message}</p>
        <div className="modal-actions">
          <button onClick={onCancel}>Cancelar</button>
          <button onClick={onShowDependencies}>Mostrar Dependencias</button>
          <button onClick={onConfirm} className="danger">Eliminar de todos modos</button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
