import './App.css';
import { useMainController } from './controller/mainController';
import SetsColumn from './view/components/SetsColumn';
import PlaygroundColumn from './view/components/PlaygroundColumn';
import { OperationsColumn } from './view/components/OperationsColumn';
import NotificationSidebar from './view/components/NotificationSidebar';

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
    <div className="App">
      <header className="App-header">
        <h1>Calculadora de Conjuntos Reactiva</h1>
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
        onClearError={clearError}
        onClose={handleCloseSidebar}
      />
    </div>
  );
}

export default App;
