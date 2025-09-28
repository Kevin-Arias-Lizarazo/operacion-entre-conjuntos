import React from 'react';
import './App.css';
import SetsColumn from './view/components/SetsColumn';
import PlaygroundColumn from './view/components/PlaygroundColumn';
import { OperationsColumn } from './view/components/OperationsColumn'; // Corregido: import nombrado
import NotificationSidebar from './view/components/NotificationSidebar';
import { useMainController } from './controller/mainController';

function App() {
  const {
    baseSets,
    calculatedSets,
    customOperations,
    errors,
    isSidebarVisible,
    clearError,
    handleCloseSidebar,
    handleAddBaseSet,
    handleRemoveBaseSet,
    handleRenameBaseSet,
    handleUpdateBaseSetElements,
    handleDefineCalculatedSet,
    handleDefineOperation,
    handleRemoveOperation,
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
    </div>
  );
}

export default App;
