import { setsModel, TBaseSetCollection, TCalculatedSetCollection } from '../model/setsModel';
import { operationsModel, ICustomOperation } from '../model/operationsModel';
import { useState, useCallback, useEffect } from 'react';

export interface IError {
  message: string;
  timestamp: string;
}

export function useMainController() {
  // --- ESTADOS ---
  const [baseSets, setBaseSets] = useState<TBaseSetCollection>(new Map());
  const [calculatedSets, setCalculatedSets] = useState<TCalculatedSetCollection>(new Map());
  const [customOperations, setCustomOperations] = useState<Map<string, ICustomOperation>>(new Map());
  const [errors, setErrors] = useState<IError[]>([]);
  const [isSidebarVisible, setIsSidebarVisible] = useState(false);

  // --- SINCRONIZACIÓN CON LOS MODELOS ---
  useEffect(() => {
    const syncSets = () => {
      setBaseSets(setsModel.getBaseSets());
      setCalculatedSets(setsModel.getCalculatedSets());
    };
    const syncOps = () => {
      setCustomOperations(operationsModel.getCustomOperations());
    };

    const setsUnsubscribe = setsModel.eventManager.on('change', syncSets);
    const opsUnsubscribe = operationsModel.eventManager.on('change', syncOps);

    syncSets();
    syncOps();

    return () => {
      setsUnsubscribe();
      opsUnsubscribe();
    };
  }, []);

  // --- GESTIÓN DE ERRORES Y SIDEBAR ---
  const addError = useCallback((message: string) => {
    setErrors(prev => [{ message, timestamp: new Date().toLocaleTimeString() }, ...prev].slice(0, 10));
    setIsSidebarVisible(true);
  }, []);

  const clearError = useCallback((index: number) => {
    setErrors(prev => prev.filter((_, i) => i !== index));
  }, []);

  const handleCloseSidebar = useCallback(() => {
    setIsSidebarVisible(false);
  }, []);

  // --- MANEJADORES DE ACCIONES ---

  const handleAddBaseSet = useCallback(() => {
    const allNames = [
      ...Array.from(baseSets.keys()),
      ...Array.from(calculatedSets.keys())
    ];
    
    let nextName = '';
    for (let i = 65; i <= 90; i++) { // A-Z ASCII codes
      const letter = String.fromCharCode(i);
      if (!allNames.includes(letter)) {
        nextName = letter;
        break;
      }
    }

    if (nextName) {
      const result = setsModel.addBaseSet(nextName);
      if (!result.success) {
        addError(result.error || 'Error añadiendo conjunto base.');
      }
    } else {
      addError("No se pueden añadir más conjuntos base (A-Z están en uso).");
    }
  }, [baseSets, calculatedSets, addError]);

  const handleRemoveBaseSet = useCallback((name: string) => {
    setsModel.removeBaseSet(name);
  }, []);

  const handleRenameBaseSet = useCallback((oldName: string, newName: string) => {
    const result = setsModel.renameBaseSet(oldName, newName);
    if (!result.success) addError(result.error || 'Error renombrando conjunto base.');
  }, [addError]);

  const handleUpdateBaseSetElements = useCallback((name: string, elements: string[]) => {
    setsModel.updateBaseSetElements(name, new Set(elements));
  }, []);
  
  const handleDefineCalculatedSet = useCallback((definition: string) => {
    const [name, ...exprParts] = definition.split('=');
    const expression = exprParts.join('=').trim();
    if (!name || !expression) {
      addError('La definición debe tener el formato "C = A u B".');
      return;
    }
    const result = setsModel.defineCalculatedSet(name.trim(), expression);
    if (!result.success) {
      addError(result.error || 'Error al definir el conjunto calculado.');
    }
  }, [addError]);

  const handleDefineOperation = useCallback((definition: string) => {
    const result = operationsModel.defineCustomOperation(definition);
    if (!result.success) {
      addError(result.error || 'Error al definir la operación.');
    }
  }, [addError]);

  const handleRemoveOperation = useCallback((name: string) => {
    operationsModel.removeCustomOperation(name);
  }, []);


  // --- EXPOSICIÓN DEL CONTROLADOR ---
  return {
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
  };
}
