# Khaord

**KHAORD — Chaos into Creation.** Cliente web de la plataforma que convierte ideas en lenguaje natural en aplicaciones web mediante agentes de IA que colaboran entre sí.

Este repositorio contiene la interfaz. La API y los agentes viven en [khaord-server](https://github.com/LuisafdaEM18/khaord-server).

## Vistas del MVP

| Vista | Qué hace el usuario |
| --- | --- |
| Landing | Conoce qué es KHAORD y empieza a crear una app |
| Login / Registro | Inicia sesión o crea su cuenta |
| Proyectos | Ve sus proyectos y crea uno nuevo |
| Detalle del proyecto | Describe su idea, responde preguntas del agente y aprueba o edita los requisitos |

Las vistas de Workspace, Ajustes y prompts, y Exportar ZIP se agregan después del MVP.

## Stack

| Tecnología | Uso |
| --- | --- |
| React + TypeScript | Interfaz de usuario |
| Vite | Entorno de desarrollo y build |
| Tailwind CSS | Estilos |
| TanStack Query | Consultas al servidor y caché |
| SSE (EventSource) | Progreso de los agentes en tiempo real |

## Estructura

El código se organiza por **features**: cada una agrupa su llamada a la API, sus tipos y sus componentes.

```text
src/
├── pages/               # una por vista; solo combinan features
├── features/
│   ├── auth/            # login, registro, sesión y rutas protegidas
│   ├── projects/        # lista y creación de proyectos
│   └── requirements/    # preguntas, revisión y aprobación de requisitos
└── shared/
    ├── api/             # cliente HTTP y SSE
    └── ui/              # componentes visuales reutilizables
```

**Reglas de importación**

1. `pages` → `features` → `shared`, nunca al revés.
2. Una feature no importa archivos internos de otra.
3. Solo `features/*/api` llama al servidor, siempre a través de `shared/api`.
4. `shared/ui` no conoce nada de KHAORD.

## Requisitos previos

- Node.js 20 o superior
- [khaord-server](https://github.com/LuisafdaEM18/khaord-server) corriendo localmente

## Puesta en marcha

> En construcción: los comandos se completarán cuando se configure el proyecto.

```bash
# 1. Copiar las variables de entorno (VITE_API_URL)
cp .env.example .env

# 2. Instalar dependencias
npm install

# 3. Ejecutar en modo desarrollo
npm run dev
```

## Contribuir

- `main` está protegida: cada tarea va en su propia rama (`feat/`, `fix/`, `docs/`).
- Todo cambio entra por pull request, revisado por al menos otra persona del equipo.
- Mensajes de commit con el formato `tipo: descripción` (por ejemplo, `feat: vista de aprobación de requisitos`).
