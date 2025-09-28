/**
 * El tipo de función que un suscriptor proporciona. 
 * No necesita parámetros, ya que el suscriptor ya sabe a qué evento está reaccionando.
 */
export type TListener = () => void;

/**
 * Un mapa donde la clave es el ID del suscriptor (para facilitar la desuscripción)
 * y el valor es la función a la que llamar.
 */
type TSubscriberMap = Map<string, TListener>;


/**
 * Gestiona la suscripción y emisión de eventos de forma asíncrona.
 * Como bien sugeriste, usamos nombres de conjuntos como IDs de eventos.
 */
export class EventManager {
  /**
   * El corazón del sistema. Mapea un nombre de evento (ej. 'A') a un mapa de suscriptores.
   * ej. { 'A': { 'C': callbackDeC, 'D': callbackDeD } }
   */
  private subscriptions: Map<string, TSubscriberMap> = new Map();

  /**
   * Suscribe a un listener a un evento.
   * @param event El nombre del evento al que suscribirse (ej. 'A').
   * @param subscriberId El ID único del suscriptor (ej. 'C'). Esto evita duplicados y facilita la desuscripción.
   * @param callback La función que se ejecutará cuando el evento se emita.
   */
  subscribe(event: string, subscriberId: string, callback: TListener): void {
    if (!this.subscriptions.has(event)) {
      this.subscriptions.set(event, new Map());
    }
    this.subscriptions.get(event)!.set(subscriberId, callback);
  }

  /**
   * Desuscribe a un listener de un evento.
   * @param event El nombre del evento.
   * @param subscriberId El ID del suscriptor a eliminar.
   */
  unsubscribe(event: string, subscriberId: string): void {
    const subscribers = this.subscriptions.get(event);
    if (subscribers) {
      subscribers.delete(subscriberId);
    }
  }

  /**
   * Emite un evento, notificando a todos sus suscriptores de forma asíncrona.
   * @param event El nombre del evento a emitir (ej. 'A').
   */
  emit(event: string): void {
    const subscribers = this.subscriptions.get(event);
    if (!subscribers) {
      return;
    }

    // Usamos un setTimeout para hacer la llamada asíncrona, como sugeriste.
    // Esto previene que una larga cadena de recalculos bloquee el hilo principal de la UI.
    setTimeout(() => {
      subscribers.forEach((callback, subscriberId) => {
        console.log(`Evento emitido: '${event}'. Notificando al suscriptor: '${subscriberId}'`);
        try {
          callback();
        } catch (e) {
          console.error(`Error al ejecutar el listener del suscriptor '${subscriberId}' para el evento '${event}':`, e);
        }
      });
    }, 0);
  }
}
