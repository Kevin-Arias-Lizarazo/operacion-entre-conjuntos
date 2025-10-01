# Diccionario de Variables y Conceptos Clave

Este documento centraliza la terminología y las estructuras de datos más importantes del proyecto.

## Estructuras de Datos Principales (Tipos)

- **`TSet`**: `Set<string>`
  - Representa un conjunto matemático. Se utiliza un `Set` de JavaScript por su eficiencia al manejar elementos únicos.

- **`TBaseSetCollection`**: `Map<string, TSet>`
  - Colección de todos los **conjuntos base**. La clave (`string`) es el nombre del conjunto (ej. "A") y el valor (`TSet`) es el conjunto de sus elementos.
  - *Ubicación*: `setsModel.ts`

- **`ICalculatedSet`**: `interface`
  - Representa un conjunto cuya existencia y valor dependen de otros conjuntos.
    - `name: string`: Nombre del conjunto (ej. "C").
    - `definition: string`: La fórmula que lo define (ej. "A u B").
    - `dependencies: string[]`: Array con los nombres de los conjuntos de los que depende directamente (ej. `['A', 'B']`).
    - `result: TSet`: El resultado del cálculo, actualizado reactivamente.
    - `error?: string`: Mensaje de error si el cálculo falla (ej. por dependencia rota o dependencia circular).
  - *Ubicación*: `setsModel.ts`

- **`TCalculatedSetCollection`**: `Map<string, ICalculatedSet>`
  - Colección de todos los **conjuntos calculados**. La clave es el nombre y el valor es el objeto completo `ICalculatedSet`.
  - *Ubicación*: `setsModel.ts`

- **`IError`**: `interface`
  - Representa un error que se mostrará al usuario en la barra de notificaciones.
    - `message: string`: El mensaje de error.
    - `timestamp: string`: Hora en que ocurrió el error.
  - *Ubicación*: `mainController.ts`

## Componentes del Modelo

- **`setsModel`**: (Singleton de la clase `SetsModel`)
  - Es el **cerebro** de la aplicación. Contiene toda la lógica de negocio.
  - Almacena `baseSets` y `calculatedSets`.
  - Contiene los métodos para añadir, eliminar, renombrar y actualizar conjuntos.
  - Orquesta el recálculo de los conjuntos cuando sus dependencias cambian.
  - **No tiene conocimiento de la UI**.

- **`EventManager`**: (Instanciado dentro del `setsModel`)
  - Un sistema de publicación/suscripción (Pub/Sub) que permite una comunicación desacoplada.
  - **Canal `'change'`**: Evento genérico que el `mainController` escucha. El `setsModel` lo emite cada vez que hay un cambio de estado que la UI necesita reflejar.
  - **Canales por nombre de conjunto (ej. `'A'`, `'C'`)**: Usados internamente por el modelo para la cadena de recálculos. Cuando el conjunto `A` cambia, emite un evento en el canal `'A'`. Cualquier conjunto calculado que dependa de `A` está suscrito a este canal y se recalculará al recibir el evento.

## Flujo de Datos (Arquitectura Reactiva)

1.  **Interacción del Usuario**: Un usuario modifica el conjunto `A` en la `SetsColumn`.
2.  **Llamada al Controlador**: El componente `Conjunto` llama al manejador `handleUpdateBaseSetElements` del `useMainController`.
3.  **Ejecución en el Modelo**: El controlador llama al método `updateBaseSetElements('A', ...)` en `setsModel`.
4.  **Notificación de Dependencias**: El `setsModel` actualiza los elementos de `A` y luego utiliza su `eventManager` para emitir un evento en el canal `'A'`.
5.  **Recálculo en Cadena**: Cualquier conjunto calculado (ej. `C`) que estuviera suscrito al canal `'A'` ejecuta su callback de recálculo. Este, a su vez, emite un evento en su propio canal (ej. `'C'`) para notificar a sus propios dependientes.
6.  **Notificación a la UI**: Después de todos los cambios, el `setsModel` emite un evento en el canal genérico `'change'`.
7.  **Actualización de la Vista**: El `useMainController`, que está suscrito al canal `'change'`, se ejecuta de nuevo, obtiene el estado fresco del `setsModel` y actualiza sus variables de estado de React (`baseSets`, `calculatedSets`), causando que la interfaz de usuario se vuelva a renderizar con los nuevos datos.
