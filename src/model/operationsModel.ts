import { EventManager } from './EventManager';

// --- TIPOS DE DATOS ---

export const BASE_OPERATIONS = {
  'u': (a: Set<string>, b: Set<string>) => new Set([...a, ...b]),
  'n': (a: Set<string>, b: Set<string>) => new Set([...a].filter(x => b.has(x))),
  '-': (a: Set<string>, b: Set<string>) => new Set([...a].filter(x => !b.has(x))),
  '^': (a: Set<string>, b: Set<string>) => {
    const union = new Set([...a, ...b]);
    const intersection = new Set([...a].filter(x => b.has(x)));
    return new Set([...union].filter(x => !intersection.has(x)));
  },
  '+': (a: Set<string>, b: Set<string>) => new Set([...a, ...b]), // Alias for Union
  'x': (a: Set<string>, b: Set<string>) => {
    const result = new Set<string>();
    a.forEach(elemA => {
      b.forEach(elemB => {
        result.add(`(${elemA},${elemB})`);
      });
    });
    return result;
  },
  '*': (a: Set<string>, b: Set<string>) => { // Alias for Cartesian Product
    const result = new Set<string>();
    a.forEach(elemA => {
      b.forEach(elemB => {
        result.add(`(${elemA},${elemB})`);
      });
    });
    return result;
  },
};

export interface ICustomOperation {
  name: string;
  params: string[];
  expression: string[]; // Ej: ['A', 'u', 'B']
}

// --- CLASE DEL MODELO ---

class OperationsModel {
  public customOperations: Map<string, ICustomOperation> = new Map();
  public readonly eventManager = new EventManager();

  constructor() {
    this.load();
    if (this.customOperations.size === 0) {
      this.defineCustomOperation('mi_union(A,B) = A u B');
      this.defineCustomOperation('complemento(A) = U - A');
    }
  }

  public getCustomOperations(): Map<string, ICustomOperation> {
    return new Map(this.customOperations);
  }

  private notifyChange() {
    this.eventManager.emit('change');
    this.save();
  }

  private save() {
    try {
      const data = Array.from(this.customOperations.entries());
      localStorage.setItem('customOperations', JSON.stringify(data));
    } catch (e) {
      console.error('Error saving custom operations:', e);
    }
  }

  private load() {
    try {
      const data = localStorage.getItem('customOperations');
      if (data) {
        const parsed = JSON.parse(data);
        this.customOperations = new Map(parsed);
      }
    } catch (e) {
      console.error('Error loading custom operations:', e);
    }
  }

  public defineCustomOperation(definition: string): { success: boolean, error?: string } {
    // Regex updated to allow lowercase letters for operation name
    const match = definition.match(/^([a-z_]+)\s*\(([A-Z,]+)\)\s*=\s*(.+)$/);
    if (!match) {
      return { success: false, error: 'Formato incorrecto. Use: nombre_op(A,B) = A op B. Ejemplo: mi_op(A,B) = A u B' };
    }

    const name = match[1];
    const params = match[2].split(',');
    const expressionStr = match[3].trim();
    // const expression = expressionStr.split(' ').filter(t => t);

    if (this.customOperations.has(name) || name in BASE_OPERATIONS) {
      return { success: false, error: `El nombre "${name}" ya está reservado o en uso.` };
    }

    // Validación relajada para permitir expresiones complejas
    // Verificamos que todos los tokens sean operadores válidos, paréntesis o parámetros definidos
    const validTokens = new Set([...Object.keys(BASE_OPERATIONS), '(', ')', ...params]);

    // Tokenizar incluyendo paréntesis
    const tokens = expressionStr
      .replace(/\(/g, ' ( ')
      .replace(/\)/g, ' ) ')
      .trim()
      .split(/\s+/)
      .filter(t => t.length > 0);

    for (const token of tokens) {
      if (!validTokens.has(token)) {
        return { success: false, error: `Token inválido en la expresión: "${token}". Solo se permiten operadores, paréntesis y los parámetros (${params.join(',')}).` };
      }
    }

    // Guardamos la expresión tokenizada correctamente
    const newOp: ICustomOperation = { name, params, expression: tokens };
    this.customOperations.set(name, newOp);

    this.notifyChange();
    this.eventManager.emit(`OP_CHANGE_${name}`);

    return { success: true };
  }

  public removeCustomOperation(name: string): boolean {
    const success = this.customOperations.delete(name);
    if (success) {
      this.notifyChange();
      this.eventManager.emit(`OP_CHANGE_${name}`);
    }
    return success;
  }
}

export const operationsModel = new OperationsModel();
