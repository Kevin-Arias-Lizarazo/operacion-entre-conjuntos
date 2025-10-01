import React from 'react';
import './App.css';
import SetsColumn from './view/components/SetsColumn';
import PlaygroundColumn from './view/components/PlaygroundColumn';
import { OperationsColumn } from './view/components/OperationsColumn';
import NotificationSidebar from './view/components/NotificationSidebar';
import ConfirmationModal from './view/components/ConfirmationModal';
import { useMainController } from './controller/mainController';

function App() {
  const {
    baseSets,
    calculatedSets,
    customOperations,
    errors,
    isSidebarVisible,
    modalState,
    clearError,
    handleCloseSidebar,
    handleOpenSidebar, // <-- Añadir esta línea
    handleAddBaseSet,
    handleRemoveBaseSet,
    handleRenameBaseSet,
    handleUpdateBaseSetElements,
    handleDefineCalculatedSet,
    handleRemoveCalculatedSet,
    handleDefineOperation,
    handleRemoveOperation,
    handleCloseModal,
    handleConfirmCascadingDelete,
    handleShowDependencies,
  } = useMainController();

  return (
    <div className="App">
      <header className="App-header">
        <h1>Calculadora de Conjuntos</h1>
        {errors.length > 0 && (
          <button onClick={handleOpenSidebar} className="notification-button">
            <span className="notification-badge">{errors.length}</span>
            Notificaciones
          </button>
        )}
      </header>
      <main className="main-container">
        <SetsColumn 
          sets={baseSets}
          onAddSet={handleAddBaseSet}
          onRemoveSet={handleRemoveBaseSet}
          onRenameSet={handleRenameBaseSet}
          onUpdateElements={handleUpdateBaseSetElements}
        />
        <PlaygroundColumn 
          calculatedSets={calculatedSets}
          onDefineSet={handleDefineCalculatedSet}
          onRemoveSet={handleRemoveCalculatedSet}
        />
        <OperationsColumn 
          customOperations={customOperations}
          handleDefineOperation={handleDefineOperation}
          handleRemoveOperation={handleRemoveOperation}
        />
      </main>
      <NotificationSidebar
        isVisible={isSidebarVisible}
        errors={errors}
        onClose={handleCloseSidebar}
        onClearError={clearError}
      />
      <ConfirmationModal 
        isOpen={modalState.isOpen}
        title={modalState.title}
        message={modalState.message}
        onCancel={handleCloseModal}
        onShowDependencies={handleShowDependencies}
        onConfirm={handleConfirmCascadingDelete}
      />
    </div>
  );
}

export default App;
