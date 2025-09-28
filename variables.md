# Glosario de Variables y Funciones Clave

Este documento detalla las variables, funciones y estructuras de datos más importantes en la nueva arquitectura de la aplicación.

## Arquitectura General

La aplicación sigue un patrón similar a `Model-View-Presenter` (MVP), adaptado para React:

- **Modelo (`/model`):** La única fuente de verdad para los datos. Contiene la lógica para almacenar y manipular los conjuntos y las operaciones. No tiene conocimiento del controlador ni de la vista.
- **Controlador (`/controller`):** Un Hook de React (`useMainController`) que actúa como intermediario. Contiene toda la lógica de negocio, gestiona el estado de la aplicación y expone datos y funciones a la vista.
- **Vista (`/view`):** Componentes de React "tontos" que se limitan a renderizar los datos que les pasa el controlador y a llamar a las funciones de este en respuesta a eventos del usuario.

---

## 1. Capa del Modelo (`src/model`)

### `setsModel.ts`
| Variable/Función | Tipo | Descripción |
|---|---|---|
| `sets` | `Map<string, TSet>` | Estructura de datos principal que almacena los conjuntos. La clave es el nombre del conjunto (ej. "A") y el valor es un `Set` de strings con sus elementos. |
| `TSet` | `Set<string>` | Alias de tipo para un conjunto. |
| `setsModel` | `SetsModel` | Instancia Singleton del modelo de conjuntos, exportada para ser usada por el controlador. |
| `addSet(name)` | `void` | Añade un nuevo conjunto vacío. |
| `removeSet(name)` | `boolean` | Elimina un conjunto por su nombre. |
| `renameSet(old, new)` | `boolean` | Cambia el nombre de un conjunto. |
| `updateElements(name, elements)` | `boolean` | Reemplaza los elementos de un conjunto. |
| `getSet(name)` | `TSet | undefined` | Obtiene un conjunto por su nombre. |
| `getAllSets()` | `Map<string, TSet>` | Devuelve una copia de todos los conjuntos. |

### `operationsModel.ts`
| Variable/Función | Tipo | Descripción |
|---|---|---|
| `baseOperations` | `Map<string, TOperation>` | Almacena las operaciones base inmutables ('u', 'n', '-'). |
| `customOperations` | `Map<string, string>` | Almacena las definiciones de las operaciones personalizadas creadas por el usuario. |
| `TOperation` | `(Set, Set) => Set` | Firma de función para una operación de conjuntos. |
| `operationsModel` | `OperationsModel` | Instancia Singleton del modelo de operaciones. |
| `defineOperation(name, def)` | `boolean` | Registra una nueva operación personalizada. Valida que el nombre no esté en uso. |
| `getBaseOperation(symbol)` | `TOperation | undefined` | Obtiene la función de una operación base. |

---

## 2. Capa del Controlador (`src/controller`)

### `mainController.ts`
| Variable/Función | Tipo | Descripción |
|---|---|---|
| `useMainController()` | `Hook` | Hook principal que encapsula toda la lógica de la aplicación. Devuelve el objeto `controller`. |
| `sets`, `customOps`, `errors`, `result` | `useState` | Estados de React que almacenan los datos de la aplicación. Se sincronizan con el Modelo. |
| `IError` | `interface` | Define la estructura de un objeto de error (`{ message, timestamp }`). |
| `refreshState()` | `useCallback` | Función interna que lee los datos de los modelos (`setsModel`, `operationsModel`) y actualiza los estados de React. |
| `addError(message)` | `useCallback` | Añade un nuevo error a la lista de notificaciones. |
| `handle...()` | `useCallback` | Conjunto de funciones (ej. `handleAddSet`, `handleDefineOperation`, `calculateResult`) que contienen la lógica de negocio y son expuestas a la Vista para ser llamadas por eventos de usuario. |

---

## 3. Capa de la Vista (`src/view`)

### `hooks/useSetName.ts` y `hooks/useSetElements.ts`
| Variable/Función | Tipo | Descripción |
|---|---|---|
| `useSetName(initial, onBlur)` | `Hook` | Encapsula la lógica de validación (regex, mayúsculas) para el input del nombre del conjunto. |
| `useSetElements(initial, onBlur)` | `Hook` | Encapsula la lógica de validación y formateo para el input de los elementos del conjunto. |
| `value` | `string` | El valor actual del campo de input. |
| `onChange`, `onBlur`| `(e) => void`| Manejadores de eventos para ser destructurados en un `<input>`. `onBlur` llama al *callback* del controlador para actualizar el modelo. |

### `components/`
| Componente | Props Clave | Descripción |
|---|---|---|
| `App.tsx` | - | Componente raíz. Llama a `useMainController` y distribuye el objeto `controller` a los componentes de columna. Gestiona la visibilidad de la barra de notificaciones. |
| `SetsColumn.tsx` | `controller` | Muestra la lista de todos los conjuntos (`Conjunto.tsx`). |
| `OperationsColumn.tsx`| `controller` | Muestra las operaciones base y personalizadas, y el formulario para crear nuevas. |
| `PlaygroundColumn.tsx`| `controller` | Contiene el input para escribir expresiones y el área para mostrar el resultado. |
| `Conjunto.tsx` | `name`, `elements`, `on...` | Representa una única fila de conjunto. Usa los hooks `useSetName` y `useSetElements` para gestionar sus inputs. Llama a las funciones del controlador (`onRename`, etc.) cuando los datos cambian. |
| `NotificationSidebar.tsx` | `isVisible`, `errors`, `on...` | Barra lateral que muestra la lista de errores/notificaciones. |
