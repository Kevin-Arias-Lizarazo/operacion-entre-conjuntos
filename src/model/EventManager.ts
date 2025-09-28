type TListener = () => void;

export class EventManager {
  private listeners: Map<string, TListener[]> = new Map();

  public on(event: string, listener: TListener): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(listener);

    // Devuelve una función para darse de baja (unsubscribe)
    return () => {
      const eventListeners = this.listeners.get(event);
      if (eventListeners) {
        const index = eventListeners.indexOf(listener);
        if (index > -1) {
          eventListeners.splice(index, 1);
        }
      }
    };
  }

  public emit(event: string): void {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      [...eventListeners].forEach(listener => listener());
    }
  }
}
