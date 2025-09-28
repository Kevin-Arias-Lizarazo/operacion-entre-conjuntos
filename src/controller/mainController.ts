import { setsModel, TBaseSetCollection, TCalculatedSetCollection } from '../model/setsModel';
import { useState, useCallback, useEffect } from 'react';

export interface IError {
  message: string;
  timestamp: string;
}

export function useMainController() {
  const [baseSets, setBaseSets] = useState<TBaseSetCollection>(setsModel.getBaseSets());
  const [calculatedSets, setCalculatedSets] = useState<TCalculatedSetCollection>(setsModel.getCalculatedSets());
  const [errors, setErrors] = useState<IError[]>([]);

  const refreshAllState = useCallback(() => {
    setBaseSets(setsModel.getBaseSets());
    setCalculatedSets(setsModel.getCalculatedSets());
  }, []);

  useEffect(() => {
    const handler = () => refreshAllState();
    // Usamos el eventManager exportado públicamente del modelo
    setsModel.eventManager.subscribe('change', 'mainController', handler);
    return () => {
      setsModel.eventManager.unsubscribe('change', 'mainController');
    };
  }, [refreshAllState]);

  const addError = useCallback((message: string) => {
    const newError: IError = { message, timestamp: new Date().toLocaleTimeString() };
    setErrors(prev => [newError, ...prev]);
  }, []);

  const clearError = useCallback((index: number) => {
    setErrors(prev => prev.filter((_, i) => i !== index));
  }, []);

  // --- MANEJADORES DE CONJUNTOS BASE ---

  const handleAddBaseSet = useCallback(() => {
    const availableChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split('');
    const allNames = [
        ...Array.from(setsModel.baseSets.keys()), 
        ...Array.from(setsModel.calculatedSets.keys())
    ];
    const newName = availableChars.find(char => !allNames.includes(char));

    if (newName) {
      setsModel.addBaseSet(newName);
    } else {
      addError("No hay más nombres de conjuntos disponibles.");
    }
  }, [addError]);

  const handleRemoveBaseSet = useCallback((name: string) => {
    if (!setsModel.removeBaseSet(name)) {
       // La lógica de alerta ya está en el modelo, pero podríamos añadir un error aquí si quisiéramos.
    }
  }, []);

  const handleRenameBaseSet = useCallback((oldName: string, newName: string) => {
    if (!/^[A-Z]$/.test(newName)) {
      addError(`El nombre "${newName}" es inválido. Debe ser una única letra mayúscula.`);
      return;
    }
    if ((setsModel.baseSets.has(newName) || setsModel.calculatedSets.has(newName)) && oldName !== newName) {
        addError(`El nombre de conjunto "${newName}" ya está en uso.`);
        return;
    }
    if (!setsModel.renameBaseSet(oldName, newName)) {
        addError("Error desconocido al renombrar el conjunto.");
    }
  }, [addError]);

  const handleUpdateBaseSetElements = useCallback((name: string, elements: string[]) => {
    setsModel.updateBaseSetElements(name, elements);
  }, []);

  // --- MANEJADOR DE CONJUNTOS CALCULADOS ---

  const handleDefineCalculatedSet = useCallback((fullDefinition: string) => {
    const parts = fullDefinition.split('=').map(p => p.trim());
    if (parts.length !== 2) {
      addError("Formato inválido. Use: NOMBRE = CONJUNTO op CONJUNTO");
      return;
    }
    const name = parts[0];
    const definition = parts[1];
    const result = setsModel.defineCalculatedSet(name, definition);
    if (!result.success) {
      addError(result.error || "Error desconocido al definir el conjunto.");
    }
  }, [addError]);

  // --- EXPOSICIÓN DEL CONTROLADOR ---
  return {
    baseSets,
    calculatedSets,
    errors,
    clearError,
    handleAddBaseSet,
    handleRemoveBaseSet,
    handleRenameBaseSet,
    handleUpdateBaseSetElements,
    handleDefineCalculatedSet,
  };
}
