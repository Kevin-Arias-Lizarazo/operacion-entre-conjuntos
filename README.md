# Calculadora de Conjuntos v1.2

Versión refactorizada de la calculadora de conjuntos, ahora construida sobre una arquitectura robusta y escalable con el patrón Model-View-Controller (adaptado a React Hooks) y TypeScript.

## Principales Mejoras

- **Arquitectura MVC/MVP:** Separación clara de responsabilidades:
  - **Modelo:** Gestiona el estado y la lógica de datos de forma agnóstica.
  - **Controlador (React Hook):** Orquesta la lógica de negocio y la interacción entre el modelo y la vista.
  - **Vista (Componentes):** Se encarga únicamente de la presentación y la captura de eventos de usuario.
- **TypeScript en Todo el Proyecto:** Tipado estricto para mayor seguridad, autocompletado y facilidad de mantenimiento.
- **Gestión de Estado Centralizada:** Un único hook (`useMainController`) actúa como fuente de verdad para toda la UI, eliminando la necesidad de pasar props en cadena (`prop drilling`).
- **Manejo de Errores Mejorado:** Un sistema de notificaciones centralizado que no interrumpe al usuario y mantiene un historial de errores.
- **Hooks de Validación Personalizados:** La lógica de validación de los inputs se ha extraído a hooks reutilizables (`useSetName`, `useSetElements`), manteniendo los componentes de la vista limpios y centrados en la UI.
- **Interfaz de Usuario (UI) Renovada:** Reconstrucción de la UI con una estructura de 3 columnas (Conjuntos, Operaciones, Playground) para una experiencia más intuitiva.
- **Operaciones Personalizadas:** Los usuarios ahora pueden definir sus propias operaciones complejas basadas en las operaciones base.

## Estructura del Proyecto

```
src
├── model
│   ├── setsModel.ts         # Modelo para la gestión de los conjuntos (A, B, ...)
│   └── operationsModel.ts   # Modelo para la gestión de operaciones (base y personalizadas)
├── controller
│   └── mainController.ts    # Hook principal (useMainController) que actúa como controlador
├── view
│   ├── components
│   │   ├── App.tsx
│   │   ├── SetsColumn.tsx
│   │   ├── OperationsColumn.tsx
│   │   ├── PlaygroundColumn.tsx
│   │   ├── Conjunto.tsx
│   │   └── NotificationSidebar.tsx
│   └── hooks
│       ├── useSetName.ts      # Hook para la validación del input del nombre del conjunto
│       └── useSetElements.ts  # Hook para la validación del input de los elementos
└── App.css                    # Estilos principales de la aplicación
```

## Próximos Pasos

- [X] **Fase 1: Configuración del Proyecto (realizada)**
  - Inicializar un nuevo proyecto de React con TypeScript.
  - Definir la arquitectura de carpetas (model, view, controller).
- [X] **Fase 2: Implementación del Modelo (realizada)**
  - `setsModel.ts`: Lógica para añadir, eliminar, renombrar y actualizar conjuntos.
  - `operationsModel.ts`: Lógica para gestionar operaciones base y definir operaciones personalizadas.
- [X] **Fase 3: Implementación del Controlador (realizada)**
  - `mainController.ts`: Crear el hook `useMainController` para gestionar el estado, los errores y la lógica de negocio.
- [X] **Fase 4: Reconstrucción de la Vista (realizada)**
  - Re-escribir todos los componentes de React para que sean "tontos" y consuman datos y funciones del controlador.
  - Crear hooks de validación para los inputs.
- [ ] **Fase 5: Estilos Finales y Pulido**
  - Implementar los estilos definidos en `App.css` para que la interfaz sea visualmente atractiva y funcional.

