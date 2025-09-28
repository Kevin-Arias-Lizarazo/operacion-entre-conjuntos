import { useState, useCallback } from 'react';

// Hook para gestionar la lógica del input de los ELEMENTOS del conjunto
export const useSetElements = (
  initialElements: string[],
  onUpdate: (newElements: string[]) => void
) => {
  // Convertimos el array inicial a un string para el input
  const [elementsStr, setElementsStr] = useState(initialElements.join(', '));

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setElementsStr(e.target.value);
  };

  const handleBlur = () => {
    // 1. Limpiar y procesar el string para crear un array de elementos
    const cleanedStr = elementsStr.replace(/\s/g, ''); // Quitar espacios
    const newElements = cleanedStr.split(',').filter(el => el !== ''); // Dividir por comas y quitar vacíos
    const uniqueElements = Array.from(new Set(newElements)); // Asegurar elementos únicos

    // 2. Comprobar si los elementos han cambiado realmente
    const initialElementsSet = new Set(initialElements);
    const newElementsSet = new Set(uniqueElements);

    let areEqual = initialElementsSet.size === newElementsSet.size && [...initialElementsSet].every(value => newElementsSet.has(value));

    if (!areEqual) {
      onUpdate(uniqueElements);
    }
    
    // 3. Reformatear el input para mostrar el valor limpio
    setElementsStr(uniqueElements.join(', '));
  };

  return {
    value: elementsStr,
    onChange: handleChange,
    onBlur: handleBlur,
    placeholder: 'elem1,elem2,elem3'
  };
};
