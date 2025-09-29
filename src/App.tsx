import React from 'react';
import './App.css';
import SetsColumn from './view/components/SetsColumn';
import PlaygroundColumn from './view/components/PlaygroundColumn';
import { OperationsColumn } from './view/components/OperationsColumn';
import NotificationSidebar from './view/components/NotificationSidebar';
import ConfirmationModal from './view/components/ConfirmationModal'; // 1. Importar la modal
import { useMainController } from './controller/mainController';

function App() {
  const {
    baseSets,
    calculatedSets,
    customOperations,
    errors,
    isSidebarVisible,
    modalState, // 2. Obtener estado y manejadores de la modal
    clearError,
    handleCloseSidebar,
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
    <div className="app-container">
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
      <NotificationSidebar
        isVisible={isSidebarVisible}
        errors={errors}
        onClose={handleCloseSidebar}
        onClearError={clearError}
      />
      {/* 3. Renderizar la modal y pasarle las props */}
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
