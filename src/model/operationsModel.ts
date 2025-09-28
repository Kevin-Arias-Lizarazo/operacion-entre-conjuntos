export type TOperation = (setA: Set<string>, setB: Set<string>) => Set<string>;

// --- Operaciones Base Inmutables ---
const baseOperations = new Map<string, TOperation>([
  ['u', (setA, setB) => new Set([...setA, ...setB])],
  ['n', (setA, setB) => new Set([...setA].filter(x => setB.has(x)))],
  ['-', (setA, setB) => new Set([...setA].filter(x => !setB.has(x)))],
]);

class OperationsModel {
  // Mapa para operaciones personalizadas: nombre -> definición de la operación (ej. "A u B")
  private customOperations: Map<string, string>;

  constructor() {
    this.customOperations = new Map<string, string>();
  }

  // --- Gestión de Operaciones Base ---
  getBaseOperation(symbol: string): TOperation | undefined {
    return baseOperations.get(symbol);
  }

  getBaseOperations(): Map<string, TOperation> {
    return new Map(baseOperations);
  }

  // --- Gestión de Operaciones Personalizadas ---
  defineOperation(name: string, definition: string): boolean {
    // Validar que el nombre no exista ya y sea válido
    if (this.customOperations.has(name) || baseOperations.has(name) || !/^[A-Z_]+$/.test(name)) {
      return false;
    }
    // Aquí podríamos añadir una validación más compleja de la `definition` si quisiéramos
    this.customOperations.set(name, definition);
    return true;
  }

  getOperationDefinition(name: string): string | undefined {
    return this.customOperations.get(name);
  }

  getAllCustomOperations(): Map<string, string> {
    return new Map(this.customOperations);
  }
}

export const operationsModel = new OperationsModel();
