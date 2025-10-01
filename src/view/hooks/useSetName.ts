import { useState, useEffect } from 'react';

// Hook para gestionar la lógica del input del NOMBRE del conjunto
export const useSetName = (
  initialName: string,
  onRename: (newName: string) => void
) => {
  const [name, setName] = useState(initialName);

  // EFECTO: Sincronizar el estado interno si la prop inicial cambia desde el padre
  useEffect(() => {
    setName(initialName);
  }, [initialName]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const upperCaseValue = e.target.value.toUpperCase().replace(/[^A-Z]/g, '');
    setName(upperCaseValue);
  };

  const handleBlur = () => {
    // Llamar a la función de renombrado solo si el nombre ha cambiado y no está vacío
    if (name !== initialName && name.trim() !== '') {
      onRename(name);
    } else {
      // Si el nombre no cambió o está vacío, revertir al valor original para evitar inconsistencias
      setName(initialName);
    }
  };

  return {
    value: name,
    onChange: handleChange,
    onBlur: handleBlur,
    maxLength: 15
  };
};
