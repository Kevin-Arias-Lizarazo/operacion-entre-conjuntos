import { setsModel, TBaseSetCollection, TCalculatedSetCollection } from '../model/setsModel';
import { operationsModel, ICustomOperation } from '../model/operationsModel';
import { useState, useCallback, useEffect } from 'react';

export interface IError {
  message: string;
  timestamp: string;
}

// Tipos para la modal y la detección de dependencias
export type TTargetType = 'baseSet' | 'calculatedSet' | 'operation';

export interface IModalState {
  isOpen: boolean;
  title: string;
  message: string;
  targetName: string | null;
  targetType: TTargetType | null;
  dependencies: string[];
}

export function useMainController() {
  // --- ESTADOS ---
  const [baseSets, setBaseSets] = useState<TBaseSetCollection>(() => setsModel.getBaseSets());
  const [calculatedSets, setCalculatedSets] = useState<TCalculatedSetCollection>(() => setsModel.getCalculatedSets());
  const [customOperations, setCustomOperations] = useState<Map<string, ICustomOperation>>(() => operationsModel.getCustomOperations());
  const [errors, setErrors] = useState<IError[]>([]);
  const [isSidebarVisible, setIsSidebarVisible] = useState(false);
  const [modalState, setModalState] = useState<IModalState>({
    isOpen: false, title: '', message: '', targetName: null, targetType: null, dependencies: []
  });

  // --- SINCRONIZACIÓN CON LOS MODELOS ---
  useEffect(() => {
    const syncAll = () => {
      setBaseSets(setsModel.getBaseSets());
      setCalculatedSets(setsModel.getCalculatedSets());
      setCustomOperations(operationsModel.getCustomOperations());
    };
    const setsUnsubscribe = setsModel.eventManager.on('change', syncAll);
    const opsUnsubscribe = operationsModel.eventManager.on('change', syncAll);
    // syncAll(); // No longer needed as initial state is set correctly
    return () => {
      setsUnsubscribe();
      opsUnsubscribe();
    };
  }, []);

  // --- LÓGICA DE DETECCIÓN DE DEPENDENCIAS ---
  const getDependencyTree = useCallback((name: string): string[] => {
    const dependencies = new Set<string>();
    const toCheck = [name];

    while (toCheck.length > 0) {
      const currentName = toCheck.pop()!;
      if (dependencies.has(currentName)) continue;
      dependencies.add(currentName);

      const regex = new RegExp(`\\b${currentName}\\b`);

      calculatedSets.forEach((set, setName) => {
        if (regex.test(set.definition)) {
          toCheck.push(setName);
        }
      });

      customOperations.forEach((op, opName) => {
        if (regex.test(op.expression.join(' '))) {
          toCheck.push(opName);
        }
      });
    }

    return Array.from(dependencies);
  }, [calculatedSets, customOperations]);

  // --- MANEJADORES DE LA MODAL ---
  const handleCloseModal = () => {
    setModalState({ isOpen: false, title: '', message: '', targetName: null, targetType: null, dependencies: [] });
  };

  const handleConfirmCascadingDelete = () => {
    if (!modalState.targetName || !modalState.targetType) return;

    // Elimina en orden inverso para evitar errores de dependencia
    const reversedDependencies = [...modalState.dependencies].reverse();

    reversedDependencies.forEach(depName => {
      if (calculatedSets.has(depName)) {
        setsModel.removeCalculatedSet(depName);
      } else if (customOperations.has(depName)) {
        operationsModel.removeCustomOperation(depName);
      } else if (baseSets.has(depName)) {
        setsModel.removeBaseSet(depName);
      }
    });

    handleCloseModal();
  };

  // Lógica para mostrar dependencias (a implementar con resaltado)
  const handleShowDependencies = () => {
    console.log("Dependencias a resaltar:", modalState.dependencies);
    // Aquí se implementará la lógica de resaltado
    handleCloseModal(); // Por ahora, solo cerramos la modal
  };

  // --- MANEJADORES DE ACCIONES (CON LÓGICA DE MODAL) ---
  const createDeleteHandler = (targetType: TTargetType) => useCallback((name: string) => {
    const deps = getDependencyTree(name);
    const otherDeps = deps.filter(d => d !== name);

    if (otherDeps.length > 0) {
      setModalState({
        isOpen: true,
        title: 'Confirmar Eliminación',
        message: `El elemento \'${name}\' es usado por ${otherDeps.length} otro(s) elemento(s). Si lo eliminas, se eliminarán todas las dependencias en cascada.`,
        targetName: name,
        targetType,
        dependencies: deps,
      });
    } else {
      // Sin dependencias, eliminar directamente
      if (targetType === 'baseSet') setsModel.removeBaseSet(name);
      if (targetType === 'calculatedSet') setsModel.removeCalculatedSet(name);
      if (targetType === 'operation') operationsModel.removeCustomOperation(name);
    }
  }, [getDependencyTree]);

  const handleRemoveBaseSet = createDeleteHandler('baseSet');
  const handleRemoveCalculatedSet = createDeleteHandler('calculatedSet');
  const handleRemoveOperation = createDeleteHandler('operation');

  // ... (otros manejadores con la corrección)
  const addError = useCallback((message: string) => {
    setErrors(prev => [{ message, timestamp: new Date().toLocaleTimeString() }, ...prev].slice(0, 10));
    setIsSidebarVisible(true);
  }, []);

  const clearError = (index: number) => setErrors(prev => prev.filter((_, i) => i !== index));
  const handleCloseSidebar = () => setIsSidebarVisible(false);
  const handleOpenSidebar = () => setIsSidebarVisible(true);

  const handleAddBaseSet = useCallback(() => {
    const allNames = [...baseSets.keys(), ...calculatedSets.keys()];
    let nextName = '';
    for (let i = 65; i <= 90; i++) {
      const letter = String.fromCharCode(i);
      if (!allNames.includes(letter)) { nextName = letter; break; }
    }
    if (nextName) {
      const result = setsModel.addBaseSet(nextName);
      if (!result.success) addError(result.error || 'Error');
    } else {
      addError("Todos los nombres de conjuntos (A-Z) están en uso.");
    }
  }, [baseSets, calculatedSets, addError]);

  const handleRenameBaseSet = useCallback((oldName: string, newName: string) => {
    const result = setsModel.renameBaseSet(oldName, newName);
    if (!result.success) addError(result.error || 'Error');
  }, [addError]);

  const handleUpdateBaseSetElements = useCallback((name: string, elements: string[]) => {
    setsModel.updateBaseSetElements(name, new Set(elements));
  }, []);

  const handleDefineCalculatedSet = useCallback((definition: string) => {
    const [name, ...exprParts] = definition.split('=');
    if (!name || !exprParts.length) {
      addError('La definición debe tener el formato "C = A u B".');
      return;
    }
    const result = setsModel.defineCalculatedSet(name.trim(), exprParts.join('=').trim());
    if (!result.success) addError(result.error || 'Error');
  }, [addError]);

  const handleDefineOperation = useCallback((definition: string) => {
    const result = operationsModel.defineCustomOperation(definition);
    if (!result.success) addError(result.error || 'Error');
  }, [addError]);


  // --- EXPOSICIÓN DEL CONTROLADOR ---
  return {
    baseSets,
    calculatedSets,
    customOperations,
    errors,
    isSidebarVisible,
    modalState, // Exportar estado de la modal
    clearError,
    handleCloseSidebar,
    handleOpenSidebar, // <-- Añadir esta línea
    handleAddBaseSet,
    handleRemoveBaseSet,
    handleRenameBaseSet,
    handleUpdateBaseSetElements,
    handleDefineCalculatedSet,
    handleDefineOperation,
    handleRemoveOperation,
    handleRemoveCalculatedSet,
    handleCloseModal, // Exportar manejadores de la modal
    handleConfirmCascadingDelete,
    handleShowDependencies,
  };
}
