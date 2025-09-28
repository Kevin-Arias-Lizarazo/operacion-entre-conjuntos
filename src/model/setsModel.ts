import { EventManager } from './EventManager';
import { operationsModel, BASE_OPERATIONS } from './operationsModel';

// --- TIPOS DE DATOS ---

export type TSet = Set<string>;
export type TBaseSetCollection = Map<string, TSet>;
export type TCalculatedSetCollection = Map<string, ICalculatedSet>;

export interface ICalculatedSet {
  name: string;
  definition: string;
  dependencies: string[];
  opDependency?: {
    name: string;
    args: string[];
  };
  result: TSet;
  error?: string;
  listeners: (() => void)[];
}

// --- CLASE DEL MODELO ---

class SetsModel {
  public baseSets: TBaseSetCollection = new Map();
  public calculatedSets: TCalculatedSetCollection = new Map();
  public readonly eventManager = new EventManager();

  constructor() {
    this.addBaseSet('A', new Set(['1', '2', '3', '4']));
    this.addBaseSet('B', new Set(['3', '4', '5', '6']));
  }

  // --- GETTERS ---
  public getBaseSets(): TBaseSetCollection {
    return new Map(this.baseSets);
  }

  public getCalculatedSets(): TCalculatedSetCollection {
    return new Map(this.calculatedSets);
  }

  private notifyChange() {
    this.eventManager.emit('change');
  }

  // --- GESTIÓN DE CONJUNTOS BASE ---

  public addBaseSet(name: string, elements?: TSet): { success: boolean, error?: string } {
    if (!/^[A-Z]$/.test(name) || this.baseSets.has(name) || this.calculatedSets.has(name)) {
      return { success: false, error: `Nombre de conjunto inválido o ya en uso: "${name}"` };
    }
    this.baseSets.set(name, elements || new Set());
    this.eventManager.emit(name);
    this.notifyChange();
    return { success: true };
  }

  public removeBaseSet(name: string): boolean {
    const success = this.baseSets.delete(name);
    if (success) {
      // Emitir el evento para que los dependientes sepan que ha cambiado (y entrarán en estado de error).
      this.eventManager.emit(name);
      this.notifyChange();
    }
    return success;
  }

  public renameBaseSet(oldName: string, newName: string): { success: boolean, error?: string } {
    if (!this.baseSets.has(oldName)) return { success: false, error: "El conjunto a renombrar no existe." };
    if (oldName === newName) return { success: true }; // No hay nada que hacer
    if (!/^[A-Z]$/.test(newName) || this.baseSets.has(newName) || this.calculatedSets.has(newName)) {
      return { success: false, error: `El nuevo nombre "${newName}" es inválido o ya está en uso.` };
    }

    const elements = this.baseSets.get(oldName)!;
    this.baseSets.delete(oldName);
    this.baseSets.set(newName, elements);

    // Notificar a los que dependían del nombre antiguo para que recalculen y fallen
    this.eventManager.emit(oldName);
    // Notificar a los que (potencialmente) dependían del nuevo para que recalculen y funcionen
    this.eventManager.emit(newName);

    // Actualizar dependencias en conjuntos calculados
    this.calculatedSets.forEach(calcSet => {
      if (calcSet.dependencies.includes(oldName)) {
        const newDefinition = calcSet.definition.replace(new RegExp(`\\b${oldName}\\b`, 'g'), newName);
        this.removeCalculatedSet(calcSet.name, true); // Eliminar sin notificar cambio global aún
        this.defineCalculatedSet(calcSet.name, newDefinition); 
      }
    });

    this.notifyChange();
    return { success: true };
  }

  public updateBaseSetElements(name: string, elements: TSet): boolean {
    if (!this.baseSets.has(name)) return false;
    this.baseSets.set(name, elements);
    this.eventManager.emit(name);
    this.notifyChange();
    return true;
  }
  
  // --- GESTIÓN DE CONJUNTOS CALCULADOS ---

  private _parseDefinition(definition: string): { dependencies: string[], opDependency?: ICalculatedSet['opDependency'], error?: string } {
    const tokens = definition.split(' ').filter(t => t);

    if (tokens.length < 2) {
        return { error: "La expresión es demasiado corta." , dependencies: []};
    }
    
    // CASO 1: Operación base (ej: X u Y)
    if (tokens.length === 3 && tokens[1] in BASE_OPERATIONS) {
      const [dep1, , dep2] = tokens;
      if (!this.baseSets.has(dep1) && !this.calculatedSets.has(dep1)) return { error: `El conjunto "${dep1}" no existe.`, dependencies: [] };
      if (!this.baseSets.has(dep2) && !this.calculatedSets.has(dep2)) return { error: `El conjunto "${dep2}" no existe.`, dependencies: [] };
      return { dependencies: [dep1, dep2] };
    }

    // CASO 2: Operación personalizada (ej: MI_OP X Y)
    const opName = tokens[0];
    const opArgs = tokens.slice(1);
    const customOp = operationsModel.customOperations.get(opName);

    if (customOp) {
      if (customOp.params.length !== opArgs.length) {
        return { error: `La operación "${opName}" espera ${customOp.params.length} argumentos, pero recibió ${opArgs.length}.`, dependencies: [] };
      }
      for (const arg of opArgs) {
        if (!this.baseSets.has(arg) && !this.calculatedSets.has(arg)) {
          return { error: `El conjunto "${arg}" usado como argumento no existe.`, dependencies: [] };
        }
      }
      return {
        dependencies: opArgs,
        opDependency: { name: opName, args: opArgs }
      };
    }

    return { error: `Sintaxis no reconocida. Use "A op B" o "OPERACION A B".`, dependencies: [] };
  }

  private _recalculateSet(name: string): { result: TSet, error?: string } {
    const setInfo = this.calculatedSets.get(name);
    if (!setInfo) return { result: new Set(), error: "El conjunto no existe." };

    // Comprobar si las dependencias directas siguen existiendo
    for (const dep of setInfo.dependencies) {
      if (!this.baseSets.has(dep) && !this.calculatedSets.has(dep)) {
        return { result: new Set(), error: `Dependencia rota: El conjunto "${dep}" fue eliminado o renombrado.` };
      }
    }

    if (setInfo.opDependency) {
      const op = operationsModel.customOperations.get(setInfo.opDependency.name);
      if (!op) return { result: new Set(), error: `La operación "${setInfo.opDependency.name}" ya no existe.` };

      const argSets = new Map<string, TSet>();
      for(let i = 0; i < op.params.length; i++) {
        const paramName = op.params[i];
        const argSetName = setInfo.opDependency.args[i];
        const argSet = this.baseSets.get(argSetName) || this.calculatedSets.get(argSetName)?.result;
        if (!argSet) return { result: new Set(), error: 'Error interno obteniendo argumentos.'};
        argSets.set(paramName, argSet);
      }
      
      // Ejecución de la operación (simplificado para 1-op)
      const [paramA, opSymbol, paramB] = op.expression;
      const setA = argSets.get(paramA)!;
      const setB = argSets.get(paramB)!;
      const baseOpFunc = BASE_OPERATIONS[opSymbol as keyof typeof BASE_OPERATIONS];
      return { result: baseOpFunc(setA, setB) };

    } else { // Es una operación base
      const [dep1, opSymbol, dep2] = setInfo.definition.split(' ').filter(t => t);
      const set1 = this.baseSets.get(dep1) || this.calculatedSets.get(dep1)?.result;
      const set2 = this.baseSets.get(dep2) || this.calculatedSets.get(dep2)?.result;
      const operation = BASE_OPERATIONS[opSymbol as keyof typeof BASE_OPERATIONS];
      if (set1 && set2 && operation) {
        return { result: operation(set1, set2) };
      }
    }

    return { result: new Set(), error: "Error al calcular la expresión." };
  }

  private removeCalculatedSet(name: string, silent = false): boolean {
    const setToRemove = this.calculatedSets.get(name);
    if (!setToRemove) return false;

    setToRemove.listeners.forEach(unsub => unsub());
    this.calculatedSets.delete(name);
    
    if (!silent) {
      this.eventManager.emit(name); // Notificar que el conjunto ya no existe
      this.notifyChange();
    }
    return true;
  }

  public defineCalculatedSet(name: string, definition: string): { success: boolean, error?: string } {
    if (!/^[A-Z]$/.test(name) || this.baseSets.has(name)) {
      return { success: false, error: `Nombre de conjunto inválido o ya en uso: "${name}"` };
    }
    // Si el conjunto ya existe, lo eliminamos primero para "actualizarlo"
    if(this.calculatedSets.has(name)){
      this.removeCalculatedSet(name, true);
    }

    const parseResult = this._parseDefinition(definition);
    if (parseResult.error) {
      return { success: false, error: parseResult.error };
    }

    const { dependencies, opDependency } = parseResult;

    const callback = () => {
      const { result, error } = this._recalculateSet(name);
      const currentSet = this.calculatedSets.get(name)!;
      // Si el set fue eliminado mientras se recalculaba (ej. por un rename)
      if (!currentSet) return;
      currentSet.result = result;
      currentSet.error = error;
      this.eventManager.emit(name);
      this.notifyChange();
    };

    const listeners: (() => void)[] = [];
    dependencies.forEach(dep => {
      listeners.push(this.eventManager.on(dep, callback));
    });
    
    if (opDependency) {
        listeners.push(
            operationsModel.eventManager.on(`OP_CHANGE_${opDependency.name}`, callback)
        );
    }

    const newSet: ICalculatedSet = {
      name,
      definition,
      dependencies,
      opDependency,
      result: new Set(),
      listeners,
    };

    this.calculatedSets.set(name, newSet);
    callback(); // Calcular el valor inicial
    this.notifyChange();

    return { success: true };
  }
}

export const setsModel = new SetsModel();
