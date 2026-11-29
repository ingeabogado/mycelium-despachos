# Privacidad e Implicaciones Legales · Mycelium para Despachos

Este documento describe los principios de privacidad, secreto profesional y límites legales del prototipo **Mycelium para Despachos**, diseñado por **José Andrés Dávila Lozano ([ingeabogado®](https://www.ingeabogado.com/))** para el **[Hackathon 30x](https://30x.com/)**.

---

## 1. Carácter demostrativo y ausencia de datos reales

- Esta aplicación es un **prototipo funcional con fines demostrativos**.
- Todos los clientes, beneficiarios, contrapartes, expedientes, notas clínicas, citas y montos precargados son **ficticios**.
- No deben capturarse datos personales reales de pacientes, clientes o procesos judiciales en esta instancia de demostración.
- Las respuestas generadas por la IA son ilustrativas y **no constituyen asesoría legal, psicológica ni médica**.

## 2. Implicaciones legales en despachos multidisciplinarios por consulta

### a) Separación jurídica entre Cliente Pagador y Beneficiario
El modelo de datos distingue explícitamente al **Cliente** (quien contrata, paga honorarios y recibe reportes ejecutivos y comprobantes fiscales) de los **Actores** (quienes participan en el asunto: beneficiario/paciente, contraparte, testigos).

En el caso de estudio (*Asunto Juan*):
- **Pablo Morales** (tío) es el cliente pagador.
- **Juan Morales** es el beneficiario atendido por la abogada y el psicólogo.
- **Laura Domínguez** es la contraparte.

El hecho de cubrir los honorarios **no otorga derecho legal** para acceder a información clínica o psicológica confidencial del beneficiario.

### b) Secreto profesional y datos personales sensibles
En México y jurisdicciones equivalentes:
- Los datos de salud física y mental son **datos personales sensibles** (LFPDPPP) que exigen consentimiento expreso y por escrito para su tratamiento y transferencia.
- Las notas de psicoterapia y evolución médica forman parte del expediente clínico (NOM-004-SSA3-2012) y están amparadas por el **secreto profesional**.
- Solo las constancias expresamente autorizadas mediante consentimiento informado del beneficiario pueden compartirse con el área legal para uso procesal.

### c) Guardia determinista de visibilidad antes de la IA
Inspirado en los guardias deterministas de [AI Brain Starter](https://github.com/mycelium-hq/ai-brain-starter), cada nota lleva un nivel de visibilidad explícito (`solo_autor`, `equipo`, `cliente`) y una fecha de verificación (`verified_at`):

| Visibilidad | Abogada (Lic. Ruiz) | Psicólogo (Dr. Méndez) | Cliente pagador (Pablo) |
| --- | :---: | :---: | :---: |
| `cliente` (reportes y avances) | Sí | Sí | Sí |
| `equipo` (estrategia y constancias autorizadas) | Sí | Sí | No |
| `solo_autor` (notas clínicas privadas) | **Bloqueada** | Solo el autor | **Bloqueada** |

El filtrado ocurre **en el servidor antes de construir el contexto enviado al modelo de IA**, de modo que el modelo nunca recibe notas privadas cuando responde a un rol no autorizado.

## 3. Requisitos para llevar este prototipo a producción real

Si un despacho adopta esta arquitectura con expedientes reales, debe implementar adicionalmente:
1. **Autenticación individual y control de acceso por identidad verificada** (nunca un selector de rol demostrativo).
2. **Aviso de Privacidad Integral y Consentimiento Informado por escrito** para datos sensibles y coordinación interdisciplinaria.
3. **Bitácora inmutable de auditoría** de lecturas, exportaciones y consultas asistidas por IA.
4. **Acuerdos de encargo de tratamiento y no-entrenamiento** con el proveedor de inferencia de IA.
5. **Políticas de conservación y supresión** acordes a los plazos legales de expedientes clínicos y judiciales.

## 4. Analítica y cookies del sitio publicado

La política detallada de analítica sin cookies y la cookie estrictamente necesaria de alojamiento del sitio publicado puede consultarse directamente dentro de la aplicación en la ruta `/privacidad`.

---

Diseñado por **José Andrés Dávila Lozano** ([ingeabogado.com](https://www.ingeabogado.com/)) para **Hackathon 30x** ([30x.com](https://30x.com/)). Publicado bajo [Licencia MIT](./LICENSE).