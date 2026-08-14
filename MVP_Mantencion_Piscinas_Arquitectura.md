# Blueprint de Arquitectura & Plan de Implementación MVP
## Sistema de Agendamiento Zonal para Mantención de Piscinas

---

## 1. Resumen Ejecutivo & Objetivos

Este documento especifica la arquitectura de software, la estrategia de integración y el plan de despliegue para el **Mínimo Producto Viable (MVP)** de una plataforma web de captación y agendamiento inteligente para servicios de mantención de piscinas.

### Objetivos Principales
- **Maximizar Conversión:** Convertir visitantes de la web en agendamientos confirmados mediante una experiencia fluida y optimizada para dispositivos móviles.
- **Optimización Logística por Comuna:** Eliminar pérdidas de tiempo y combustible restringiendo la disponibilidad del calendario según la comuna o zona del cliente (*Geofencing* logístico).
- **Cero Carga de Servidores / Bajo Costo (MVP):** Utilizar un stack No-Code/Low-Code robusto, con costo cercano a $0 USD iniciales y capacidad de salir a producción en 48-72 horas.
- **Trazabilidad de Clientes:** Centralizar todas las solicitudes en una base de datos ligera tipo CRM para gestión visual de estados (*Lead*, *Agendado*, *En Ruta*, *Finalizado*, *Cobrado*).

---

## 2. Arquitectura del Sistema (System Design)

### Diagrama de Flujo de Datos

```
[ Cliente Web (Mobile / Desktop) ]
               │
               ▼
   [ Landing Page (Carrd / Framer) ]
               │
               ▼
   [ Formulario Zonal (Fillout / Tally) ]
       ├── Selección de Comuna
       └── Aplicación de Lógica Condicional (Días permitidos)
               │
               ▼ (Webhook / Payload)
   [ Middleware de Automatización (Make.com) ]
       ├── 1. Inserta registro en Base de Datos (Airtable)
       ├── 2. Crea evento en Google Calendar (Gestión de Ruta)
       └── 3. Envía Notificación Push / WhatsApp a Operaciones
```

---

## 3. Matriz de Zonificación & Reglas de Negocio

Para garantizar la eficiencia en traslados, el sistema restringe los días disponibles para agendar según el agrupamiento geográfico de comunas.

### Ejemplo de Configuración de Zonas (Santiago de Chile)

| Zona | Comunas Incluidas | Días Disponibles | Capacidad Máxima Diaria |
| :--- | :--- | :--- | :--- |
| **Zona Oriente 1** | Las Condes, Vitacura, Lo Barnechea | Lunes y Miércoles | 5 Piscinas / día |
| **Zona Oriente 2** | La Reina, Ñuñoa, Peñalolén, Providencia | Martes y Jueves | 5 Piscinas / día |
| **Zona Norte / Chicureo** | Colina, Lampa, Quilicura | Viernes | 4 Piscinas / día |
| **Zona Sur / Poniente** | Maipú, La Florida, San Bernardo | Sábado | 4 Piscinas / día |

### Reglas de Negocio a Nivel de Aplicación
1. **Bloqueo por Capacidad:** Una vez alcanzado el cupo máximo diario por zona, la fecha se deshabilita automáticamente.
2. **Anticipación Mínima:** No se permiten agendamientos con menos de 24 horas de anticipación.
3. **Validación de Dirección:** El usuario debe ingresar calle, número y comuna. Opcionalmente se valida la dirección vía API de Google Maps o Mapbox.

---

## 4. Stack Tecnológico Seleccionado

| Componente | Tecnología Recomendada | Alternativa | Función |
| :--- | :--- | :--- | :--- |
| **Frontend / Landing Page** | **Carrd.co** / **Framer** | Webflow | Hosting, diseño responsive, captura de leads, SEO local. |
| **Motor de Formulario & Lógica** | **Fillout** / **Tally.so** | Typeform | Formularios dinámicos con lógica condicional y selección de fechas. |
| **Base de Datos & CRM** | **Airtable** | Google Sheets | Almacenamiento relacional de clientes, rutas, pagos y estados. |
| **Orquestador (Middleware)** | **Make.com** | Zapier / n8n | Automatización de flujos de trabajo y envío de datos vía Webhooks. |
| **Calendario / Rutas** | **Google Calendar** | Outlook Cal | Control de agenda de trabajo y vista de mapas por día. |
| **Notificaciones** | **WhatsApp Business API** / **Telegram Bot** | Twilio / SMS | Alertas instantáneas al administrador y confirmaciones al cliente. |

---

## 5. Estructura de Datos (Data Schema - Airtable / DB)

### Tabla 1: `Clientes`
| Campo | Tipo | Descripción |
| :--- | :--- | :--- |
| `id_cliente` | Autonumber / UUID | Identificador único del cliente |
| `nombre_completo` | Single line text | Nombre y apellido del cliente |
| `telefono` | Phone number | Número de contacto (Formato E.164: +569...) |
| `email` | Email | Correo electrónico para confirmaciones |
| `direccion` | Single line text | Calle y número |
| `comuna` | Single select | Comuna (relacionada con la zona) |

### Tabla 2: `Agendamientos`
| Campo | Tipo | Descripción |
| :--- | :--- | :--- |
| `id_reserva` | Autonumber / UUID | Código de reserva |
| `cliente_id` | Link to `Clientes` | Relación con el cliente |
| `fecha_servicio` | Date | Fecha agendada |
| `bloque_horario` | Single select | Mañana (09:00 - 13:00) / Tarde (14:00 - 18:00) |
| `tamano_piscina` | Single select | Pequeña (<20m³), Mediana (20-50m³), Grande (>50m³) |
| `tipo_agua` | Single select | Cloro / Salada |
| `estado` | Single select | `Pendiente`, `Confirmado`, `En Ruta`, `Completado`, `Cancelado` |
| `monto_estimado` | Currency | Valor base del servicio |

---

## 6. Guía de Implementación Paso a Paso (Sprints)

### Sprint 1: Base de Datos & Formulario (Día 1)
1. **Crear Base en Airtable:**
   - Configurar las tablas `Clientes` y `Agendamientos` según el esquema del Punto 5.
   - Crear una vista **Kanban** agrupada por el campo `estado`.
2. **Configurar Formulario en Fillout / Tally:**
   - Crear preguntas: Nombre, Teléfono, Correo, Dirección, Comuna, Tipo/Tamaño de Piscina.
   - **Lógica de Ramificación (Routing Rules):**
     - *IF Comuna = "Las Condes" O "Vitacura" O "Lo Barnechea"* → Mostrar calendario con disponibilidad sólo Lunes y Miércoles.
     - *IF Comuna = "La Reina" O "Providencia"* → Mostrar calendario con disponibilidad sólo Martes y Jueves.
   - Activar la opción de conectar con Google Calendar para verificar solapamientos.

### Sprint 2: Landing Page & Captación (Día 1 - Día 2)
1. **Diseñar la Landing Page en Carrd / Framer:**
   - **Hero Section:** Titular atractivo (*"Tu piscina cristalina y lista para usar sin mover un dedo"*).
   - **Propuesta de Valor:** Puntualidad, productos químicos incluidos, personal calificado.
   - **Sección de Precios / Transparencia:** Planes por tamaño de piscina o mantención puntual vs. mensual.
   - **Sección de Testimonios / Galería:** Fotos de "Antes y Después" de piscinas tratadas.
   - **Call to Action (CTA):** Botón flotante y principal *"Agendar Mantención en mi Comuna"*.
2. **Embeber el Formulario:** Insertar el widget de Fillout/Tally directamente dentro de un modal o sección de la landing page.

### Sprint 3: Automatización & Notificaciones en Make.com (Día 2)
1. **Crear Escenario en Make.com:**
   - **Modulo 1 (Webhook):** Escucha nuevos envíos del formulario.
   - **Modulo 2 (Airtable):** Busca si el cliente existe por teléfono/email. Si existe, usa su ID; si no, crea un nuevo registro.
   - **Modulo 3 (Airtable):** Crea el registro en la tabla `Agendamientos`.
   - **Modulo 4 (Google Calendar):** Agrega el evento a la agenda con el título: `[Mantención] Nombre Cliente - Comuna` y la ubicación exacta en la descripción.
   - **Modulo 5 (WhatsApp / Bot Telegram):** Envía alerta inmediata al operador:
     ```text
     🔔 NUEVA RESERVA RECIBIDA
     --------------------------
     Cliente: {{nombre}}
     Comuna: {{comuna}}
     Dirección: {{direccion}}
     Fecha: {{fecha}} ({{bloque_horario}})
     Teléfono: {{telefono}}
     ```
   - **Modulo 6 (Email confirmation):** Envía un correo automático al cliente confirmando que la solicitud fue recibida y coordinada.

---

## 7. Plan de Escalamiento Futuro (Post-MVP)

Cuando el volumen supere las 50-100 mantenciones mensuales, se recomienda migrar del stack No-Code a un **Desarrollo a Medida (Custom Web App)**:

- **Frontend:** Next.js (React) + Tailwind CSS + Shadcn UI.
- **Backend & DB:** Supabase (PostgreSQL) con funciones *Row Level Security* (RLS).
- **Mapas & Optimización de Rutas:** Integración directa con **Mapbox Matrix API** o **Google Maps Distance Matrix API** para calcular automáticamente la ruta óptima de la camioneta/técnico en función del tráfico en tiempo real.
- **Pasarela de Pagos:** Integración con **Flow**, **Mercado Pago** o **Stripe** para cobrar suscripciones recurrentes automáticas (mantención semanal/quincenal).

---

## 8. Checklist de Salida a Producción (Go-Live)

- [ ] Dominio personalizado comprado y configurado con registros DNS (A record / CNAME).
- [ ] Certificado SSL (HTTPS) habilitado en la Landing Page.
- [ ] Formulario probado con 3 comunas distintas (verificar que sólo abra los días permitidos).
- [ ] Flujo de Make.com probado en modo *Testing* sin errores de payload.
- [ ] Notificaciones de WhatsApp / Telegram llegando correctamente al teléfono móvil.
- [ ] Píxel de Meta / Google Analytics configurado para medir conversiones.
