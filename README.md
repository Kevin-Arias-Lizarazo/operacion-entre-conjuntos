# Calculadora de Conjuntos Reactiva

Esta es una aplicación web avanzada construida con React y TypeScript que reimagina la manipulación de conjuntos, transformándola en una experiencia interactiva y dinámica, similar a una hoja de cálculo.

## Características Principales

- **Modelo de Datos Reactivo**: El corazón de la aplicación es un sistema que entiende las dependencias entre conjuntos. Si un conjunto `C` se define como `A u B`, `C` "sabe" que depende de `A` y de `B`.
- **Recálculo Automático en Cadena**: Gracias a un gestor de eventos asíncrono, cualquier cambio en un conjunto base (ej. modificar los elementos de `A`) propaga un evento que hace que todos los conjuntos dependientes (`C` y cualquier otro que dependa de `C`) se recalculen automáticamente en tiempo real.
- **Playground Interactivo**: El área principal de la aplicación. Aquí puedes definir "conjuntos calculados" usando una sintaxis sencilla e intuitiva (`C = A u B`). La lista de conjuntos calculados muestra su definición, su resultado actualizado al instante, y si tienen algún error (como una dependencia rota).
- **Detección de Dependencias Circulares**: El sistema previene la creación de definiciones que llevarían a un bucle infinito de recálculos (ej. `D = C n A` cuando `C` ya depende de `D`).
- **Gestión Segura de Conjuntos**: No puedes eliminar un conjunto base si otro conjunto calculado depende de él, evitando así errores en cascada. Renombrar un conjunto base (ej. de `A` a `X`) actualiza automáticamente todas las definiciones que lo usaban (ej. `C = A u B` se convierte en `C = X u B`).
- **Operaciones Soportadas**: Unión (`u`), Intersección (`n`), Diferencia (`-`).

## Arquitectura

La aplicación sigue un patrón Model-View-Controller (MVC) adaptado a React:

- **Model (`/src/model`)**: Contiene la lógica de negocio pura, sin conocimiento de la interfaz de usuario. 
  - `setsModel.ts`: Gestiona los conjuntos base y calculados, las dependencias y la lógica de recálculo.
  - `EventManager.ts`: Un sistema de pub/sub que permite la comunicación asíncrona entre las partes del modelo.
- **View (`/src/view`)**: Compuesta por componentes de React. Su única responsabilidad es renderizar el estado proporcionado por el controlador y capturar las interacciones del usuario.
- **Controller (`/src/controller`)**: El `mainController.ts` utiliza hooks de React para conectar el Modelo con la Vista. Expone los datos del modelo y las funciones (manejadores de eventos) que la vista puede llamar para modificar el estado.

## Próximos Pasos

- **Reintroducción de Operaciones Personalizadas**: Implementar la capacidad de definir plantillas de operaciones reutilizables (ej. `MI_OP = A n B`) que puedan ser aplicadas a diferentes conjuntos en el Playground. *(Tarea en curso)*
- **Visualizador con Diagramas de Venn**: Añadir un botón "Visualizar" que pueda dibujar los conjuntos y las operaciones paso a paso mediante diagramas de Venn.
- **Soporte para Expresiones Complejas**: Mejorar el parser para poder evaluar definiciones con múltiples operaciones y paréntesis (ej. `D = (A u B) n C`).
- **Persistencia de Datos**: Guardar el estado de los conjuntos y operaciones en el `localStorage` del navegador para que el trabajo no se pierda al recargar la página.
