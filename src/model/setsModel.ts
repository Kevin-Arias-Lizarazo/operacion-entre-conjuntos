import { operationsModel } from './operationsModel';
import { EventManager } from './EventManager';

// --- TIPOS DE DATOS ---
export type TSet = Set<string>;
export type TBaseSetCollection = Map<string, TSet>;

export interface ICalculatedSet {
  name: string;
  definition: string;
  dependencies: string[];
  result: TSet;
  error?: string;
}

export type TCalculatedSetCollection = Map<string, ICalculatedSet>;

// --- CLASE DEL MODELO ---

class SetsModel {
  public baseSets: TBaseSetCollection;
  public calculatedSets: TCalculatedSetCollection;
  public eventManager: EventManager;

  constructor() {
    this.baseSets = new Map<string, TSet>([
      ['A', new Set(['a', 'b', 'c'])],
      ['B', new Set(['c', 'd', 'e'])]
    ]);
    this.calculatedSets = new Map<string, ICalculatedSet>();
    this.eventManager = new EventManager();
  }

  private notifyChange = () => {
    this.eventManager.emit('change');
  }

  // --- GESTIÓN DE CONJUNTOS BASE ---

  addBaseSet(name: string): boolean {
    if (this.baseSets.has(name) || this.calculatedSets.has(name) || !/^[A-Z]$/.test(name)) {
      return false;
    }
    this.baseSets.set(name, new Set());
    this.notifyChange();
    return true;
  }

  removeBaseSet(name: string): boolean {
    // No se pueden eliminar conjuntos que tienen dependientes
    for (const [, calcSet] of this.calculatedSets) {
      if (calcSet.dependencies.includes(name)) {
        // En una futura versión, podríamos permitirlo y marcar los sets con error.
        // Por ahora, lo prohibimos para mayor seguridad.
        alert(`No se puede eliminar el conjunto "${name}" porque el conjunto calculado "${calcSet.name}" depende de él.`);
        return false;
      }
    }
    const result = this.baseSets.delete(name);
    if (result) {
        this.notifyChange();
    }
    return result;
  }

  updateBaseSetElements(name: string, elements: string[]): boolean {
    if (!this.baseSets.has(name)) return false;
    this.baseSets.set(name, new Set(elements));
    this.eventManager.emit(name); // Emite evento específico para la cadena de cálculo
    this.notifyChange(); // Emite evento genérico para la UI
    return true;
  }

  renameBaseSet(oldName: string, newName: string): boolean {
    if (this.baseSets.has(newName) || this.calculatedSets.has(newName) || !this.baseSets.has(oldName)) {
        return false;
    }
    const elements = this.baseSets.get(oldName)!;
    this.baseSets.delete(oldName);
    this.baseSets.set(newName, elements);

    // Actualizar dependencias en los conjuntos calculados
    this.calculatedSets.forEach((calcSet) => {
        if (calcSet.dependencies.includes(oldName)) {
            // 1. Actualizar la lista de dependencias
            calcSet.dependencies = calcSet.dependencies.map(dep => dep === oldName ? newName : dep);
            // 2. Actualizar la string de definición (de forma segura)
            const regex = new RegExp(`\\b${oldName}\\b`, 'g');
            calcSet.definition = calcSet.definition.replace(regex, newName);
            // 3. Actualizar suscripciones de eventos
            const callback = () => this.recalculateSet(calcSet.name);
            this.eventManager.unsubscribe(oldName, calcSet.name);
            this.eventManager.subscribe(newName, calcSet.name, callback);
        }
    });
    
    this.notifyChange();
    return true;
  }

  // --- LÓGICA DE CÁLCULO Y DEPENDENCIA ---

  defineCalculatedSet(name: string, definition: string): { success: boolean, error?: string } {
    if (this.baseSets.has(name) || !/^[A-Z]$/.test(name)) {
      return { success: false, error: `El nombre "${name}" es inválido o ya está en uso.` };
    }
    const dependencies = this.parseDependencies(definition);
    if (!dependencies) return { success: false, error: "Definición inválida." };

    const cycle = this.findCircularDependency(name, dependencies);
    if (cycle) return { success: false, error: `Dependencia circular: ${cycle}` };

    if (this.calculatedSets.has(name)) {
        const oldSet = this.calculatedSets.get(name)!;
        oldSet.dependencies.forEach(dep => this.eventManager.unsubscribe(dep, name));
    }

    const recalculateCallback = () => this.recalculateSet(name);
    dependencies.forEach(dep => this.eventManager.subscribe(dep, name, recalculateCallback));

    const newCalculatedSet: ICalculatedSet = { name, definition, dependencies, result: new Set() };
    this.calculatedSets.set(name, newCalculatedSet);

    this.recalculateSet(name, false); // Calcular por primera vez sin notificar a la UI
    this.notifyChange(); // Notificar a la UI al final

    return { success: true };
  }

  private recalculateSet(name: string, notify = true) {
    if (!this.calculatedSets.has(name)) return;

    const set = this.calculatedSets.get(name)!;
    const { definition } = set;
    const parts = definition.trim().split(' ').filter(p => p);
    const [setA_name, op, setB_name] = parts;

    const setA = this.getSet(setA_name);
    const setB = this.getSet(setB_name);
    const operation = operationsModel.getBaseOperation(op);

    if (!setA || !setB || !operation) {
      set.error = `Error al evaluar. Dependencia no encontrada o la operación es inválida.`;
    } else {
      set.result = operation(setA, setB);
      delete set.error;
    }

    this.eventManager.emit(name); // Notificar a los dependientes de este conjunto
    if(notify) this.notifyChange();
  }

  private parseDependencies(definition: string): string[] | null {
    const parts = definition.trim().split(' ').filter(p => p);
    if (parts.length !== 3) return null;
    return [parts[0], parts[2]].filter(p => /^[A-Z]$/.test(p));
  }

  private findCircularDependency(setName: string, dependencies: string[]): string | null {
    for (const dep of dependencies) {
      const path = [setName, dep];
      if (this.isDependency(dep, setName, path)) return path.join(' -> ');
    }
    return null;
  }

  private isDependency(node: string, target: string, path: string[]): boolean {
    if (node === target) return true;
    const calculatedSet = this.calculatedSets.get(node);
    if (calculatedSet) {
      for (const dep of calculatedSet.dependencies) {
        path.push(dep);
        if (this.isDependency(dep, target, path)) return true;
        path.pop();
      }
    }
    return false;
  }

  // --- MÉTODOS DE ACCESO ---
  getBaseSets = () => new Map(this.baseSets);
  getCalculatedSets = () => new Map(this.calculatedSets);
  getSet = (name: string): TSet | undefined => {
    if (this.baseSets.has(name)) return this.baseSets.get(name);
    return this.calculatedSets.get(name)?.result;
  }
}

export const setsModel = new SetsModel();
