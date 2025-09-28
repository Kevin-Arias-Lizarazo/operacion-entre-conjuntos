import React from 'react';
import { IError } from '../../controller/mainController';

interface IProps {
  isVisible: boolean;
  errors: IError[];
  onClearError: (index: number) => void;
  onClose: () => void;
}

const NotificationSidebar: React.FC<IProps> = ({ isVisible, errors, onClearError, onClose }) => {

  return (
    <aside className={`notification-sidebar ${isVisible ? 'visible' : ''}`}>
      <header className="sidebar-header">
        <h3>Notificaciones</h3>
        <button onClick={onClose} className="close-btn">×</button>
      </header>
      <div className="sidebar-content">
        {errors.length === 0 ? (
          <p className="no-errors">No hay notificaciones.</p>
        ) : (
          <ul className="error-list">
            {errors.map((error, index) => (
              <li key={index} className="error-item">
                <span className="error-message">{error.message}</span>
                <span className="error-timestamp">{error.timestamp}</span>
                <button onClick={() => onClearError(index)} className="clear-error-btn">×</button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
};

export default NotificationSidebar;
