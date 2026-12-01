# Framework de Pruebas Funcionales E2E — Hotel Pura Vida

**Proyecto:** Proyecto 2, BISOFT-17 — Universidad CENFOTEC  
**Aplicación:** Hotel Pura Vida (Node.js, Express, MongoDB y frontend vanilla)  
**Framework:** Playwright Test con JavaScript y módulos CommonJS

## 1. Propósito y alcance

Este framework automatiza los flujos funcionales del navegador contra la aplicación desplegada localmente: registro, inicio y cierre de sesión, consulta de habitaciones, creación y consulta de reservas, edición, cancelación y protección de datos entre cuentas. Los tests utilizan la interfaz HTML real, sus scripts y la API conectada a MongoDB.

Los casos positivos verifican visibilidad, respuesta de éxito, navegación y persistencia tras actualizar o volver a consultar. Los casos negativos comprueban mensajes y validaciones, permanencia en la vista correspondiente y ausencia de cambios persistidos.

## 2. Arquitectura por capas

| Capa | Responsabilidad |
|---|---|
| `playwright.config.js` | Descubrimiento de specs, navegador, tiempos de espera, servidor web, trazas, capturas e informe HTML. |
| `e2e/config/` | Carga de variables con dotenv y configuración de URL y timeouts. |
| `e2e/pages/` | Page Objects: localizadores y acciones de cada vista, sin lógica de verificación del escenario. |
| `e2e/data/` | Escenarios positivos/negativos en JSON y catálogo central de mensajes de la interfaz. |
| `e2e/helpers/` | Generación de correos únicos, fechas dinámicas, autenticación, creación verificada de reservas y logging JSON. |
| `e2e/fixtures/` | Fixtures compartidas para Page Objects, cliente autenticado, logging automático y limpieza selectiva. |
| `e2e/tests/` | Especificaciones y aserciones basadas en los Page Objects y fixtures. |
| Carpeta temporal del sistema `hotel-pura-vida-e2e-results/` | Trazas y capturas de fallos, fuera de la carpeta sincronizada del proyecto. |
| `e2e/reports/html/` | Informe HTML generado por Playwright. |

### Page Object Model (POM)

Cada vista relevante tiene una clase: `LandingPage`, `AuthPage`, `RoomsPage`, `ReservationsPage` y `DashboardPage`. `BasePage` comparte navegación, confirmación de alertas, el flujo de sesión requerida y verificación de validez HTML. Los specs reciben los Page Objects ya instanciados desde `e2e/fixtures/e2e.fixtures.js`; los selectores y acciones de interacción permanecen encapsulados en los Page Objects.

### Data-Driven Testing

Los specs recorren arrays de casos negativos para registro, búsqueda de disponibilidad y reservas. Cada caso contiene los datos, el campo inválido o el mensaje/título esperado, sin ramificaciones dependientes del nombre del escenario. `messages.json` centraliza los textos visibles y los botones de alertas; los datos referencian las expectativas mediante claves como `alerts.roomSearchFailed.title`. `{{uniqueEmail}}` se resuelve con un correo nuevo en cada ejecución y las fechas se calculan respecto al día de la prueba.

### Fixtures y limpieza

La fixture `loggedInUser` registra e inicia sesión con una cuenta fresca para los casos autenticados. Las fixtures de Page Objects evitan construirlos en cada spec. El logger usa `{ auto: true }` y registra inicio/fin incluso en pruebas que no usan limpieza. `reservationCleanup` solo se activa en pruebas que crean reservas y elimina por API las reservas creadas por ese caso.

## 3. Estructura

```text
playwright.config.js
e2e/
  config/environment.js
  data/
    auth.json
    messages.json
    reservations.json
    room-search.json
  fixtures/
    e2e.fixtures.js
  helpers/
    auth.js
    data.js
    dates.js
    logger.js
    reservations.js
  pages/
    auth.page.js
    base.page.js
    dashboard.page.js
    landing.page.js
    reservations.page.js
    rooms.page.js
  tests/
    auth.spec.js
    reservations.spec.js
    rooms.spec.js
```

## 4. Escenarios automatizados

La suite contiene **24 casos E2E**:

### Inicio y autenticación (`auth.spec.js`) — 10 casos

1. La página inicial navega a inicio de sesión y muestra sus campos.
2. La página inicial navega al registro y muestra el formulario.
3. Registro exitoso: mensaje, navegación al login y persistencia de la vista.
4. Rechazo de email con formato inválido por validación del navegador.
5. Rechazo de contraseña inferior al mínimo.
6. Registro duplicado: mensaje de error y permanencia en el formulario.
7. El login bloquea campos vacíos.
8. El login presenta un error con credenciales inválidas.
9. Login correcto y sesión conservada al recargar.
10. Cierre de sesión impide volver al dashboard.

### Habitaciones (`rooms.spec.js`) — 4 casos

11. Visitante sin sesión redirigido desde habitaciones.
12. Búsqueda autenticada por tipo y fechas válidas, con estado de resultados visible.
13. Rango de fechas invertido: mensaje de error y permanencia en la vista.
14. Fecha obligatoria ausente: envío bloqueado y búsqueda inválida no persistida.

### Reservas (`reservations.spec.js`) — 10 casos

15. Visitante sin sesión redirigido del formulario de reserva.
16. Datos del usuario precargados, estimación visible y sesión disponible tras recarga.
17. Crear reserva: éxito, navegación, consulta, actualización y persistencia.
18. Check-out anterior al check-in: error del backend y reserva no persistida.
19. Más de 10 huéspedes: rechazo de la validación del navegador.
20. Campos obligatorios vacíos: envío bloqueado.
21. Editar reserva: datos y precio actualizados y persistidos.
22. Cancelación confirmada: reserva eliminada también tras recargar.
23. Cancelación descartada: reserva permanece tras recargar.
24. Un cliente no puede abrir la reserva perteneciente a otra cuenta. El servicio filtra por propietario y devuelve 404 (`Reservation not found`); la inicialización del formulario muestra el título genérico `Sesión requerida` y redirige al inicio.

## 5. Preparación y ejecución

1. Instalar dependencias: `npm install`.
2. Levantar MongoDB local (por ejemplo, `docker compose up -d mongodb`).
3. Verificar `.env` con `MONGODB_URI`, `JWT_SECRET` y `PORT`; la aplicación necesita una base accesible para iniciar.
4. Instalar el navegador de Playwright una vez: `npx playwright install chromium`.
5. Ejecutar `npm run test:e2e`.

La configuración inicia `npm start` y espera `GET /api/health`; en ejecución local reutiliza el servidor que ya esté activo. Para cambiar el origen, definir `E2E_BASE_URL`. Los límites de espera se pueden ajustar con `E2E_TEST_TIMEOUT`, `E2E_EXPECT_TIMEOUT`, `E2E_ACTION_TIMEOUT` y `E2E_NAVIGATION_TIMEOUT`.

| Comando | Resultado |
|---|---|
| `npm run test:e2e` | Ejecuta los tests en Chromium headless. |
| `npm run test:e2e:headed` | Ejecuta con navegador visible. |
| `npm run test:e2e:report` | Abre el último informe HTML. |

Al finalizar los casos que crean reservas, estas se eliminan mediante la API con la cookie de su usuario propietario. Los usuarios de prueba usan correos únicos `@hotelpuravida.test` porque el backend no ofrece un endpoint para borrar cuentas. Las fallas conservan trazas y capturas en la carpeta temporal `hotel-pura-vida-e2e-results/`.
