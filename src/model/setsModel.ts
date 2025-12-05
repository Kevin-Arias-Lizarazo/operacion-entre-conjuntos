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
    this.load();
    if (this.baseSets.size === 0) {
      this.addBaseSet('A', new Set(['1', '2', '3', '4']));
      this.addBaseSet('B', new Set(['3', '4', '5', '6']));
      this.addBaseSet('C', new Set(['5', '6', '7', '8']));
    }
    this.updateUniversalSet();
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
    this.save();
  }

  private save() {
    try {
      const baseSetsData = Array.from(this.baseSets.entries()).map(([name, set]) => [name, Array.from(set)]);
      const calculatedSetsData = Array.from(this.calculatedSets.values()).map(s => ({ name: s.name, definition: s.definition }));

      localStorage.setItem('baseSets', JSON.stringify(baseSetsData));
      localStorage.setItem('calculatedSets', JSON.stringify(calculatedSetsData));
    } catch (e) {
      console.error('Error saving sets:', e);
    }
  }

  private load() {
    try {
      const baseSetsData = localStorage.getItem('baseSets');
      if (baseSetsData) {
        const parsedBase = JSON.parse(baseSetsData);
        this.baseSets = new Map(parsedBase.map(([name, elements]: [string, string[]]) => [name, new Set(elements)]));
      }

      const calculatedSetsData = localStorage.getItem('calculatedSets');
      if (calculatedSetsData) {
        const parsedCalculated = JSON.parse(calculatedSetsData);
        // Re-definir conjuntos calculados para restablecer dependencias y listeners
        parsedCalculated.forEach((item: { name: string, definition: string }) => {
          this.defineCalculatedSet(item.name, item.definition);
        });
      }
    } catch (e) {
      console.error('Error loading sets:', e);
    }
  }

  // --- GESTIÓN DE CONJUNTOS BASE ---

  private updateUniversalSet() {
    const allElements = new Set<string>();
    this.baseSets.forEach((elements, name) => {
      if (name !== 'U') {
        elements.forEach(e => allElements.add(e));
      }
    });
    this.baseSets.set('U', allElements);
    this.eventManager.emit('U');
    // We don't call notifyChange here to avoid infinite recursion if called from within a change handler, 
    // but since this is internal, it should be fine. However, 'U' is derived, so we might not need to save it explicitly 
    // if we always recalculate it on load. But for consistency with views, we save it.
  }

  public addBaseSet(name: string, elements?: TSet): { success: boolean, error?: string } {
    if (name === 'U') return { success: false, error: "El conjunto 'U' es reservado para el Universo." };
    if (!/^[A-Z]$/.test(name) || this.baseSets.has(name) || this.calculatedSets.has(name)) {
      return { success: false, error: `Nombre de conjunto inválido o ya en uso: "${name}"` };
    }
    this.baseSets.set(name, elements || new Set());
    this.updateUniversalSet();
    this.eventManager.emit(name);
    this.notifyChange();
    return { success: true };
  }

  public removeBaseSet(name: string): boolean {
    if (name === 'U') return false; // Cannot remove Universal Set
    const success = this.baseSets.delete(name);
    if (success) {
      this.updateUniversalSet();
      this.eventManager.emit(name);
      this.notifyChange();
    }
    return success;
  }

  public renameBaseSet(oldName: string, newName: string): { success: boolean, error?: string } {
    if (oldName === 'U' || newName === 'U') return { success: false, error: "No se puede renombrar o usar el nombre del conjunto Universo 'U'." };
    if (!this.baseSets.has(oldName)) return { success: false, error: "El conjunto a renombrar no existe." };
    if (oldName === newName) return { success: true };
    if (!/^[A-Z]$/.test(newName) || this.baseSets.has(newName) || this.calculatedSets.has(newName)) {
      return { success: false, error: `El nuevo nombre "${newName}" es inválido o ya está en uso.` };
    }

    const elements = this.baseSets.get(oldName)!;
    this.baseSets.delete(oldName);
    this.baseSets.set(newName, elements);

    this.updateUniversalSet();

    this.eventManager.emit(oldName);
    this.eventManager.emit(newName);

    this.calculatedSets.forEach(calcSet => {
      if (calcSet.dependencies.includes(oldName)) {
        const newDefinition = calcSet.definition.replace(new RegExp(`\\b${oldName}\\b`, 'g'), newName);
        this.removeCalculatedSet(calcSet.name, true);
        this.defineCalculatedSet(calcSet.name, newDefinition);
      }
    });

    this.notifyChange();
    return { success: true };
  }

  public updateBaseSetElements(name: string, elements: TSet): boolean {
    if (name === 'U') return false; // Cannot manually update Universal Set
    if (!this.baseSets.has(name)) return false;
    this.baseSets.set(name, elements);
    this.updateUniversalSet();
    this.eventManager.emit(name);
    this.notifyChange();
    return true;
  }

  // --- GESTIÓN DE CONJUNTOS CALCULADOS ---

  // Parser Recursivo y Lógica de Evaluación
  private tempResults = new Map<string, TSet>();

  private tokenize(expression: string): string[] {
    return expression
      .replace(/\(/g, ' ( ')
      .replace(/\)/g, ' ) ')
      .trim()
      .split(/\s+/)
      .filter(t => t.length > 0);
  }

  private resolveToken(token: string, dependencies: Set<string>): TSet {
    if (this.tempResults.has(token)) return this.tempResults.get(token)!;

    // Resolver conjunto base
    if (this.baseSets.has(token)) {
      dependencies.add(token);
      return this.baseSets.get(token)!;
    }
    // Resolver conjunto calculado
    if (this.calculatedSets.has(token)) {
      dependencies.add(token);
      return this.calculatedSets.get(token)!.result;
    }

    // Resolver operación personalizada compacta: mi_op(A,B)
    const customOpMatch = token.match(/^([a-z_]+)\((.+)\)$/);
    if (customOpMatch) {
      const opName = customOpMatch[1];
      const argsStr = customOpMatch[2];
      const args = argsStr.split(',').map(a => a.trim());

      const op = operationsModel.customOperations.get(opName);
      if (!op) throw new Error(`Operación no encontrada: ${opName}`);
      if (op.params.length !== args.length) throw new Error(`Argumentos incorrectos para ${opName}`);

      const argSets = new Map<string, TSet>();
      for (let i = 0; i < op.params.length; i++) {
        argSets.set(op.params[i], this.resolveToken(args[i], dependencies));
      }

      // Lógica recursiva para operaciones complejas dentro de la llamada funcional
      // Mapeamos los argumentos a IDs temporales y evaluamos la expresión de la operación
      const argMap = new Map<string, string>();
      op.params.forEach((param) => {
        const id = `__ARG_${param}_${Math.random().toString(36).substr(2, 5)}`;
        this.tempResults.set(id, argSets.get(param)!);
        argMap.set(param, id);
      });

      const opTokens = op.expression.map(t => argMap.get(t) || t);
      return this.evaluateRecursiveLogic([...opTokens], dependencies);
    }

    throw new Error(`Identificador desconocido: "${token}"`);
  }

  private evaluateFlatExpressionLogic(tokens: string[], dependencies: Set<string>): TSet {
    if (tokens.length === 0) return new Set();

    const resolved: (TSet | string)[] = [];
    for (const t of tokens) {
      if (t in BASE_OPERATIONS || operationsModel.customOperations.has(t)) resolved.push(t);
      else resolved.push(this.resolveToken(t, dependencies));
    }

    if (resolved.length % 2 === 0) throw new Error("Expresión incompleta");

    let current = resolved[0] as TSet;
    for (let i = 1; i < resolved.length; i += 2) {
      const op = resolved[i] as string;
      const next = resolved[i + 1] as TSet;

      let func = BASE_OPERATIONS[op as keyof typeof BASE_OPERATIONS];

      if (!func) {
        const customOp = operationsModel.customOperations.get(op);
        if (customOp) {
          // Lógica para operaciones personalizadas complejas (Infix)
          // 1. Mapear argumentos a parámetros
          // customOp.params[0] -> current (primer operando)
          // customOp.params[1] -> next (segundo operando)

          const argMap = new Map<string, string>();
          // Generamos IDs temporales para los operandos actuales para evitar re-evaluación
          const idA = `__ARG_A_${Math.random().toString(36).substr(2, 5)}`;
          const idB = `__ARG_B_${Math.random().toString(36).substr(2, 5)}`;

          this.tempResults.set(idA, current);
          this.tempResults.set(idB, next);

          argMap.set(customOp.params[0], idA);
          argMap.set(customOp.params[1], idB);

          // 2. Sustituir parámetros en la expresión de la operación por los IDs de los argumentos
          const opTokens = customOp.expression.map(t => argMap.get(t) || t);

          // 3. Evaluar recursivamente la expresión resultante
          // Usamos evaluateRecursiveLogic para manejar paréntesis dentro de la definición de la op
          current = this.evaluateRecursiveLogic([...opTokens], dependencies);
          continue;
        }
        throw new Error(`Operador inválido: ${op}`);
      }

      current = func(current, next);
    }
    return current;
  }

  private evaluateRecursiveLogic(tokens: string[], dependencies: Set<string>): TSet {
    while (tokens.includes(')')) {
      const closeIndex = tokens.indexOf(')');
      let openIndex = -1;
      for (let i = closeIndex - 1; i >= 0; i--) {
        if (tokens[i] === '(') {
          openIndex = i;
          break;
        }
      }
      if (openIndex === -1) throw new Error("Paréntesis desbalanceados");

      const innerTokens = tokens.slice(openIndex + 1, closeIndex);
      const innerResult = this.evaluateFlatExpressionLogic(innerTokens, dependencies);

      const tempId = `__TEMP_${Math.random().toString(36).substr(2, 5)}`;
      this.tempResults.set(tempId, innerResult);
      tokens.splice(openIndex, closeIndex - openIndex + 1, tempId);
    }
    return this.evaluateFlatExpressionLogic(tokens, dependencies);
  }

  // Métodos Públicos y Privados de Gestión

  private _parseDefinition(definition: string): { dependencies: string[], opDependency?: ICalculatedSet['opDependency'], error?: string } {
    try {
      const tokens = this.tokenize(definition);
      const deps = new Set<string>();

      // Simulación de evaluación para extraer dependencias y validar sintaxis
      this.tempResults.clear();
      this.evaluateRecursiveLogic([...tokens], deps); // Copia de tokens porque splice los modifica

      return { dependencies: Array.from(deps) };
    } catch (e: any) {
      return { error: e.message, dependencies: [] };
    }
  }

  private _recalculateSet(name: string): { result: TSet, error?: string } {
    const setInfo = this.calculatedSets.get(name);
    if (!setInfo) return { result: new Set(), error: "Set no encontrado" };

    try {
      this.tempResults.clear();
      const tokens = this.tokenize(setInfo.definition);
      const deps = new Set<string>();
      const result = this.evaluateRecursiveLogic(tokens, deps);
      return { result };
    } catch (e: any) {
      return { result: new Set(), error: e.message };
    }
  }

  public removeCalculatedSet(name: string, silent = false): boolean {
    const setToRemove = this.calculatedSets.get(name);
    if (!setToRemove) return false;

    setToRemove.listeners.forEach(unsub => unsub());
    this.calculatedSets.delete(name);

    if (!silent) {
      this.eventManager.emit(name);
      this.notifyChange();
    }
    return true;
  }

  public defineCalculatedSet(name: string, definition: string): { success: boolean, error?: string } {
    if (!/^[A-Z]$/.test(name) || this.baseSets.has(name)) {
      return { success: false, error: `Nombre de conjunto inválido o ya en uso: "${name}"` };
    }
    if (this.calculatedSets.has(name)) {
      this.removeCalculatedSet(name, true);
    }

    const parseResult = this._parseDefinition(definition);
    if (parseResult.error) {
      return { success: false, error: parseResult.error };
    }

    const { dependencies } = parseResult;

    const callback = () => {
      const { result, error } = this._recalculateSet(name);
      const currentSet = this.calculatedSets.get(name)!;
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

    listeners.push(operationsModel.eventManager.on('change', callback));

    const newSet: ICalculatedSet = {
      name,
      definition,
      dependencies,
      result: new Set(),
      listeners,
    };

    this.calculatedSets.set(name, newSet);
    callback();
    this.notifyChange();

    return { success: true };
  }

  public previewOperation(definition: string): { result?: string[], error?: string } {
    try {
      this.tempResults.clear();
      const tokens = this.tokenize(definition);
      const deps = new Set<string>();
      const resultSet = this.evaluateRecursiveLogic(tokens, deps);
      return { result: Array.from(resultSet) };
    } catch (e: any) {
      return { error: e.message };
    }
  }
}

export const setsModel = new SetsModel();
