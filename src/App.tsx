import React from 'react';
import { useMainController } from './controller/mainController';
import SetsColumn from './view/components/SetsColumn';
import PlaygroundColumn from './view/components/PlaygroundColumn';
import NotificationSidebar from './view/components/NotificationSidebar';
import './App.css';

function App() {
  const controller = useMainController();
  const [isNotificationsVisible, setNotificationsVisible] = React.useState(false);

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Calculadora de Conjuntos Reactiva</h1>
        <button 
          className={`notification-toggle ${controller.errors.length > 0 ? 'has-errors' : ''}`}
          onClick={() => setNotificationsVisible(v => !v)}
        >
          Notificaciones ({controller.errors.length})
        </button>
      </header>
      
      <main className="main-content">
        <SetsColumn 
          sets={controller.baseSets} 
          onUpdateElements={controller.handleUpdateBaseSetElements}
          onAddSet={controller.handleAddBaseSet}
          onRemoveSet={controller.handleRemoveBaseSet}
          onRenameSet={controller.handleRenameBaseSet}
        />
        <PlaygroundColumn 
          calculatedSets={controller.calculatedSets} 
          onDefineSet={controller.handleDefineCalculatedSet}
        />
      </main>

      <NotificationSidebar 
        isVisible={isNotificationsVisible} 
        errors={controller.errors} 
        onClearError={controller.clearError} 
        onClose={() => setNotificationsVisible(false)}
      />
    </div>
  );
}

export default App;
