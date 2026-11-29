# Mycelium para Despachos — Memoria viva por consulta

> **Diseñado por José Andrés Dávila Lozano ([ingeabogado®](https://www.ingeabogado.com/)) para el [Hackathon 30x](https://30x.com/).**

Prototipo funcional inspirado en [Mycelium AI Brain Starter](https://github.com/mycelium-hq/ai-brain-starter), adaptado a **despachos de profesionistas que atienden por consulta** (abogados, psicólogos, médicos y fisioterapeutas) que necesitan coordinar clientes, citas, cobros, seguimientos y conocimiento interdisciplinario sin violar el secreto profesional.

---

## El problema que resuelve

En un despacho por consulta la información vive dispersa entre WhatsApp, Gmail, Google Calendar, hojas de Excel de cobranza y carpetas en Drive. Cuando un cliente pregunta por un caso, el equipo pierde tiempo buscando contexto y corre el riesgo de mezclar notas clínicas privadas con reportes administrativos.

## Arquitectura de datos y caso de estudio ("Asunto Juan")

La base de datos separa explícitamente **quién paga** de **quién es atendido** y permite múltiples materias y profesionistas por asunto:

```text
Pablo Morales (CLIENTE: paga honorarios y recibe reporte mensual; NO es parte)
  └── Asunto EXP-2026-041: "Divorcio y protección de Juan"
        ├── Actores: Juan Morales (beneficiario) · Laura Domínguez (contraparte) · Pablo (pagador)
        ├── Materias: Familiar · Penal · Psicología Clínica
        ├── Equipo: Lic. Elena Ruiz (Abogada) · Dr. Mateo Méndez (Psicólogo)
        ├── Citas, cobros a Pablo, seguimientos y notas verificadas
        └── Guardia de visibilidad: notas clínicas (solo_autor) ocultas para la abogada y para Pablo
```

## Recorrido del prototipo

- **`/` — Inicio y Pitch**: planteamiento del problema, principios de Mycelium y mapa relacional interactivo del caso Juan.
- **`/onboarding` — Onboarding en 3 pasos**: entrevista inicial del despacho, mapa simulado de fuentes (Gmail, WhatsApp, Calendar, Excel, Drive) y vista del **Día 1** ya poblada con alertas accionables.
- **`/tablero` — Tablero del despacho**: cartera de clientes, asuntos activos, citas programadas, cobranza pendiente y alerta de clientes con más de 14 días sin contacto.
- **`/asuntos/$id` — Ficha del asunto**: actores con rol, materias, equipo multidisciplinario, línea de tiempo de citas, cobros al pagador, seguimientos y notas con fecha de verificación y control de visibilidad.
- **`/memoria` — Pregúntale a la memoria (IA real)**: chat respaldado por la bóveda filtrada en el servidor con los 3 casos de uso diarios:
  1. **Seguimiento**: detectar clientes sin cita ni contacto en 2 semanas y redactar borradores.
  2. **Reporte al pagador**: generar el informe mensual para Pablo con avances y saldo, excluyendo automáticamente notas clínicas privadas.
  3. **Preparación de audiencia**: armar el checklist para la audiencia familiar del jueves citando únicamente la constancia psicológica autorizada.
- **`/privacidad` — Privacidad e implicaciones legales**: secreto profesional, LFPDPPP, guardia previa a la IA y política de privacidad/cookies del sitio.

## Selector de rol en vivo

La barra superior incluye un selector (**Abogada · Lic. Ruiz** / **Psicólogo · Dr. Méndez** / **Cliente · Pablo**) para demostrar en tiempo real cómo cambia la visibilidad de expedientes, notas y respuestas de la IA.

## Privacidad e implicaciones legales

Consulta la documentación completa en [`PRIVACIDAD_Y_LEGAL.md`](./PRIVACIDAD_Y_LEGAL.md) o en la ruta `/privacidad` de la aplicación.

## Stack técnico

- **TanStack Start** (React 19 + TypeScript + SSR + funciones de servidor)
- **Tailwind CSS v4** con tokens semánticos editoriales
- **Base de datos PostgreSQL** con acceso restringido exclusivamente al servidor
- **IA con guardia previa de visibilidad** filtrada por rol en el servidor
- **Vitest** para pruebas de reglas de confidencialidad y detección de inactividad (`bun run test`)

## Desarrollo local

```bash
bun install
bun run dev
bun run test
```

## Autor y Licencia

Diseñado por **José Andrés Dávila Lozano** — [ingeabogado®](https://www.ingeabogado.com/) para **[Hackathon 30x](https://30x.com/)**.  
Distribuido bajo **[Licencia MIT](./LICENSE)**.
