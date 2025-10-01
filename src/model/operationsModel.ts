import { EventManager } from './EventManager';

// --- TIPOS DE DATOS ---

export const BASE_OPERATIONS = {
  'u': (a: Set<string>, b: Set<string>) => new Set([...a, ...b]),
  'n': (a: Set<string>, b: Set<string>) => new Set([...a].filter(x => b.has(x))),
  '-': (a: Set<string>, b: Set<string>) => new Set([...a].filter(x => !b.has(x))),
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

  constructor(){
    this.defineCustomOperation('DIF_SIM(A,B) = (A - B) u (B - A)');
  }

  public getCustomOperations(): Map<string, ICustomOperation> {
    return new Map(this.customOperations);
  }

  private notifyChange() {
    this.eventManager.emit('change');
  }

  public defineCustomOperation(definition: string): { success: boolean, error?: string } {
    const match = definition.match(/^([A-Z_]+)\s*\(([A-Z,]+)\)\s*=\s*(.+)$/);
    if (!match) {
      return { success: false, error: 'Sintaxis inválida. Use: NOMBRE(A,B) = A op B' };
    }

    const name = match[1];
    const params = match[2].split(',');
    const expressionStr = match[3].trim();
    const expression = expressionStr.split(' ').filter(t => t);

    if (this.customOperations.has(name) || name in BASE_OPERATIONS) {
      return { success: false, error: `El nombre de operación "${name}" ya está en uso.` };
    }
    if (expression.length !== 3 || !(expression[1] in BASE_OPERATIONS)) {
      return { success: false, error: 'La expresión debe ser de la forma "A op B".' };
    }
    if(!params.includes(expression[0]) || !params.includes(expression[2])) {
      return { success: false, error: 'Los operandos de la expresión deben ser parámetros de la operación.' };
    }

    const newOp: ICustomOperation = { name, params, expression };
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
