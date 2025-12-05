import { ChangeEvent, useState, useEffect } from 'react';
import { InputElement } from './useSetName';

const REGEX = {
  ELEMENTS_CHARACTERS: /^[a-z0-9\u00C0-\u017F]+$/,
};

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

  // Sincronizar estado cuando cambian las props (ej: actualización externa del conjunto Universo)
  useEffect(() => {
    if (initialValues !== null) {
      setValue(initialValues.join(','));
    }
  }, [initialValues]);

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
