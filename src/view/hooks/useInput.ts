import { ChangeEvent, FocusEvent, useState } from 'react';

// --- Interfaces ---
interface InputElement {
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onBlur: (e: FocusEvent<HTMLInputElement>) => void;
  type: string;
}

// --- Reglas de validación ---
const REGEX = {
  ONLY_UPPERCASE_LETTERS: /^[A-Z]$/,
  ELEMENTS_CHARACTERS: /^[a-z0-9\u00C0-\u017F]+$/,
};

// --- Hooks ---

/**
 * Hook para manejar el nombre de un conjunto.
 * Reglas:
 * - Solo letras mayúsculas.
 * - Sin espacios.
 */
export function useSetName(
  initialValue: string,
  id: string,
  update: (name: string, newName: string) => void = () => {}
): InputElement {
  const [value, setValue] = useState<string>(initialValue);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const newValue = event.target.value.toUpperCase().replace(/\s/g, '');
    if (
      newValue === '' ||
      REGEX.ONLY_UPPERCASE_LETTERS.test(newValue.slice(-1))
    ) {
      setValue(newValue);
    }
  };

  const handleBlur = (): void => {
    if (value.length === 0) {
      setValue(initialValue);
    } else {
      update(id, value);
    }
  };

  return { value, onChange: handleChange, type: 'text', onBlur: handleBlur };
}

/**
 * Hook para manejar los elementos de un conjunto.
 * Reglas:
 * - Elementos separados por coma.
 * - Sin comas trailing.
 * - Solo letras minúsculas, números y tildes.
 */
export function useSetElements(
  initialValue: string | null,
  initialValues: string[] | null,
  id: string,
  update: (id: string, valores: string[]) => void
): InputElement {
  const [value, setValue] = useState(
    initialValue !== null
      ? initialValue
      : initialValues !== null
      ? initialValues.join(',')
      : ''
  );

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const newValue = event.target.value;
    const elements = newValue.split(',');
    const lastElement = elements[elements.length - 1];

    if (
      newValue.length < value.length || // Permite borrar
      newValue.slice(-1) === ',' || // Permite añadir comas
      lastElement === '' || // Permite borrar un elemento por completo
      REGEX.ELEMENTS_CHARACTERS.test(lastElement)
    ) {
      setValue(newValue.toLowerCase());
    }
  };

  const handleBlur = (): void => {
    // Eliminar comas al final y espacios en blanco
    const cleanedValue = value.replace(/,\s*$/, '').trim();
    setValue(cleanedValue);
    const finalElements = cleanedValue.split(',').filter((el) => el !== '');
    update(id, finalElements);
  };

  return { value, onChange: handleChange, type: 'text', onBlur: handleBlur };
}


// --- Mapa de Operaciones ---

// Aquí defines las funciones para cada operación de conjuntos
const setOperations = {
  union: (setA: Set<string>, setB: Set<string>): Set<string> => {
    return new Set([...setA, ...setB]);
  },
  intersection: (setA: Set<string>, setB: Set<string>): Set<string> => {
    return new Set([...setA].filter(x => setB.has(x)));
  },
  difference: (setA: Set<string>, setB: Set<string>): Set<string> => {
    return new Set([...setA].filter(x => !setB.has(x)));
  },
  // ... puedes añadir más operaciones aquí (diferencia simétrica, etc.)
};

/**
 * Hook para manejar la entrada de operaciones entre conjuntos.
 * Utiliza el mapa de operaciones para realizar los cálculos.
 */
export function useSetOperation(initialOperation: string = 'A u B') {
  const [operationString, setOperationString] = useState(initialOperation);

  const performOperation = (sets: { [key: string]: Set<string> }): Set<string> => {
    // Esta es una implementación simple, se puede hacer más robusta
    // para manejar operaciones complejas y paréntesis.
    const parts = operationString.split(' ');
    if (parts.length !== 3) {
      throw new Error('Formato de operación no válido. Use "A u B".');
    }

    const [setNameA, operation, setNameB] = parts;
    const setA = sets[setNameA];
    const setB = sets[setNameB];

    if (!setA || !setB) {
      throw new Error('Uno o ambos conjuntos no existen.');
    }

    switch (operation.toLowerCase()) {
      case 'u':
        return setOperations.union(setA, setB);
      case 'n':
        return setOperations.intersection(setA, setB);
      case '-':
        return setOperations.difference(setA, setB);
      default:
        throw new Error(`Operación "${operation}" no reconocida.`);
    }
  };

  const operationInput: InputElement = {
    value: operationString,
    onChange: (e: ChangeEvent<HTMLInputElement>) => setOperationString(e.target.value),
    onBlur: () => {}, // Se podría añadir validación aquí si se desea
    type: 'text',
  };

  return {
    operationInput,
    performOperation,
  };
}
