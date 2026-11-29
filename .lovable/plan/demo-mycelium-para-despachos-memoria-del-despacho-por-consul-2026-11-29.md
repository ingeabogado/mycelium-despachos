# Demo "Mycelium para Despachos" — memoria del despacho por consulta

## Lectura del reto y de AI Brain Starter
- AI Brain Starter: una "bóveda" de notas como fuente de verdad, guardias que evitan datos corruptos, reglas con fecha de verificación y un cierre de sesión que archiva decisiones y pendientes. La IA lee de la memoria, no del chat.
- El reto pide: (1) onboarding con entrevista inicial + mapa de dónde vive la información + "día 1" con valor visible; (2) 3 casos de uso diarios con preguntas reales; (3) prototipo navegable + recorrido de una persona real.
- Área elegida: legal / servicios profesionales por consulta (abogados, psicólogos, médicos, fisioterapeutas), con equipos multidisciplinarios.

## Caso de estudio: "Asunto Juan"
```text
Pablo (CLIENTE: paga y recibe reportes)
  └── Asunto: "Divorcio y protección de Juan"
        ├── Actores: Juan (beneficiario), Esposa (contraparte, violenta), Pablo (cliente, no parte)
        ├── Materias: Familiar (juicio de divorcio) · Penal (denuncia por violencia)
        ├── Profesionistas: Abogada (Lic. Ruiz) · Psicólogo (Dr. Méndez)
        ├── Citas, cobros a Pablo, seguimientos, notas
        └── Privacidad: notas clínicas del psicólogo NO visibles para Pablo ni para la abogada
```
Esto demuestra el punto clave del reto: quién paga ≠ quién es atendido, y qué información comparte cada área (la confidencialidad clínica frente al reporte al cliente).

## Recorrido del prototipo
1. Inicio / pitch: el problema (info regada en WhatsApp, Excel, Gmail, agenda) y la propuesta.
2. Onboarding (3 pasos):
   - Entrevista: profesión, tamaño del despacho, cómo cobra, qué le quita más tiempo.
   - Mapa de fuentes: tarjetas Gmail, WhatsApp, Google Calendar, Excel de cobros, expedientes en Drive (conectar es simulado), y cómo se clasifican en Cliente / Asunto / Actor / Materia.
   - Día 1: tablero ya poblado con el asunto de Juan, agenda de la semana, saldo pendiente de Pablo y 3 alertas.
3. Tablero del despacho: clientes, asuntos activos, citas de hoy, cobranza pendiente.
4. Ficha del asunto: actores con su rol, materias, equipo, línea de tiempo, cobros, notas con nivel de visibilidad.
5. "Pregúntale a la memoria" (chat con IA real), con 3 casos de uso:
   - Seguimiento: "¿Qué clientes no han tenido cita ni contacto en 2 semanas?" → lista + borrador de mensaje.
   - Reporte al pagador: "Prepara el reporte mensual para Pablo del asunto de Juan" → resumen de avances, citas y saldo, sin datos clínicos.
   - Preparación de audiencia/consulta: "¿Qué necesito para la audiencia familiar del jueves y qué dijo el psicólogo que sí puedo usar?" → checklist + fuentes citadas.
6. Selector de rol (Abogada / Psicólogo / Cliente Pablo) para mostrar cómo cambia lo que cada quien ve.

## Diseño
Estilo editorial sobrio: fondo marfil, verde micelio profundo como acento, tipografía serif para títulos, mapas de relaciones tipo "red de hilos". Todo en español.

## Detalles técnicos
- Lovable Cloud para datos. Tablas: clients, matters (client_id), actors, matter_actors (rol: beneficiario, contraparte, testigo; is_client), subjects (materias) + matter_subjects, professionals + matter_professionals, appointments, charges/payments (al cliente), notes (visibility: equipo | solo_autor | cliente), follow_ups.
- Datos de ejemplo precargados (caso Juan + 4–5 clientes más de distintas profesiones), lectura pública para el demo, sin cuentas.
- Chat: función de servidor con Lovable AI Gateway; el contexto del asunto se arma filtrando notas por el rol seleccionado antes de enviarlo a la IA, y la respuesta cita las fuentes.
- Rutas: /, /onboarding, /tablero, /asuntos/$id, /memoria.

## Ideas opcionales
- Línea de tiempo de "reglas verificadas" estilo bi-temporal (cuándo se escribió y cuándo se verificó un dato).
- Cierre de sesión: tras una cita, la IA propone qué archivar como nota, pendiente o cobro.
