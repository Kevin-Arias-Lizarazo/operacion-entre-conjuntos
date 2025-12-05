import { ChangeEvent, FocusEvent, useState } from 'react';

export interface InputElement {
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onBlur: (e: FocusEvent<HTMLInputElement>) => void;
  type: string;
}

const REGEX = {
  ONLY_UPPERCASE_LETTERS: /^[A-Z]$/,
};

/**
 * Hook para manejar el nombre de un conjunto.
 * Reglas:
 * - Solo letras mayúsculas.
 * - Sin espacios.
 */
export function useSetName(
  initialValue: string,
  id: string,
  update: (name: string, newName: string) => void = () => { }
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
