# ⬡ Octalysis Students
> **Plataforma web de sondeo motivacional y cocreación de acuerdos de clase basada en el modelo Octalysis.**

![Versión](https://img.shields.io/badge/versión-2.4.2-cyan.svg)
![Licencia](https://img.shields.io/badge/licencia-MIT-purple.svg)
![Despliegue](https://img.shields.io/badge/GitHub%20Pages-listo-emerald.svg)

---

## 📌 ¿Qué es Octalysis Students?

**Octalysis Students** es una evolución del taller docente de Octalysis, diseñada para que **cualquier profesor pueda aplicarla directamente con sus estudiantes** en el aula de clase o de forma asíncrona, **sin necesidad de clonar repositorios, instalar programas ni configurar servidores**.

Permite explorar qué impulsos psicológicos y reglas de funcionamiento motivan a los estudiantes sin sesgos teóricos previos, facilitando la negociación informada de acuerdos pedagógicos para el semestre.

---

## ✨ Características principales

### 🛡️ Usabilidad contextual y pedagogía interactiva en aula (`v2.3.2` – `v2.3.7`)
1. **Conmutador de roles inteligente (Smart Toggle):** el botón `👨‍🏫 Profesor` se oculta automáticamente para alumnos no autenticados (evitando distracciones y solicitudes de PIN en clase), pero permanece visible para el docente que ya inició sesión, permitiéndole alternar al instante entre la proyección del grupo y la experiencia estudiantil con 1 solo clic.
2. **Fundamentación pedagógica interactiva para docentes (`v2.3.7`):** en la vista de profesor, el cuadrante 2D de perfiles de aula integra al pie del gráfico dos botones centrados y nítidos (`ℹ️ Sombrero blanco vs. negro (Eje Y)` e `ℹ️ Intrínseca vs. extrínseca (Eje X)`) para consultar la distinción pedagógica con cero ruido visual ni redundancias.
3. **Prevención de salidas accidentales:** confirmación preventiva al hacer clic en `🚪 Cambiar sala` o sobre el logotipo, alertando explícitamente si el estudiante tiene reglas seleccionadas sin enviar para proteger su progreso, con botones de acción de alto contraste en temas claro y oscuro.
4. **Banner de salvavidas en bienvenida:** si alguien sale por descuido al menú principal, una barra superior le permite regresar de inmediato a su sala abierta con todas sus selecciones preservadas.
5. **Catálogo secuencial limpio sin redundancias (`v2.3.3`):** eliminación de las 48 píldoras repetitivas de sombrero y motivación en las 24 tarjetas del acordeón final; la clasificación teórica se muestra en la cabecera del Core Drive y las tarjetas individuales destacan con protagonismo absoluto las medallas de votación del alumno (`🥇`, `🥈`, `🥉`, `✓`).
6. **Claridad pedagógica en mecánicas de aula (`v2.3.4`):** incorporación de ejemplos cotidianos y aplicados en la descripción de las tarjetas (como los comodines con fecha de caducidad: prórroga de 48 horas sin penalización, reintento de actividad o descarte de la nota más baja), garantizando comprensión inmediata y sin ambigüedades en el aula.

### 🔒 Seguridad, privacidad mínima y sanitización de datos (`v2.4.1` – `v2.4.2`)
- **Participación con solo nombre o apodo (`v2.4.2`):** se retiró la solicitud de número de documento/cédula y correo institucional para publicar la plataforma sin recolección de datos personales sensibles ni sesgos regionales.
- **Límites de longitud y rechazo de código en entradas:** el nombre del estudiante (`maxlength="45"` + `normalizeStudentName()`) y el nombre de sala (`80`) rechazan etiquetas HTML o caracteres de código (`<`, `>`, `javascript:`, manejadores `on*=`) antes de guardar o enviar.
- **Protección contra XSS y parámetros URL manipulados:** `escapeHtml()` escapa `& < > " '` en toda la interfaz; `&wh=` exige el formato de ID de Apps Script (`^[A-Za-z0-9_-]{20,160}$`) y `&whu=` solo acepta URLs válidas de `https://script.google.com/.../exec`.
- **Validación estricta de JSON y *Formula Injection*:** `isValidSubmissionPayload()` y `sanitizeIncomingSubmission()` validan rangos (`0–100`) y estructuras en envíos y lecturas; tanto [`Code.gs`](google-apps-script/Code.gs) (`sanitizeSheetCell_`) como las exportaciones Excel (`.xlsx`) y CSV (`sanitizeSpreadsheetFormula`) neutralizan fórmulas iniciales (`=`, `+`, `-`, `@`).

### 🎨 Rediseño visual del flujo de bienvenida, prueba inmediata y privacidad (`v2.3.1` – `v2.4.0`)
1. **Selección inicial de perfil estilizada:** tarjetas interactivas de alto impacto visual para elegir entre **🎒 Soy estudiante** y **👨‍🏫 Soy profesor**, con micro-interacciones hover, íconos luminosos y viñetas pedagógicas de características clave.
2. **Prueba inmediata en 1 clic para ambos perfiles (`v2.4.0`):** tanto **Soy estudiante** (`👀 Probar encuesta demo`) como **Soy profesor** (`👀 Abrir panel demostrativo`) cuentan con acceso directo de 1 clic a la sala `OCTA-DEMO` para explorar el flujo completo sin registro ni configuración previa.
3. **Acceso de estudiante centrado y salas recientes:** buscador estilizado con foco activo, tarjeta de asistencia contextual para códigos QR y enlaces directos, junto con chips de acceso rápido a salas visitadas recientemente guardadas en el navegador.
4. **Portal docente simétrico y acceso multi-equipo (`v2.4.0`):** distribución equilibrada para **👀 Ver sala demo (`OCTA-DEMO`)**, **🔓 Entrar a mi sala** (acepta nombre/código, enlace completo `?sala=...` o URL `/exec` opcional al cambiar de computador) y **✨ Crear sala nueva** conectada al Google Sheet propio del docente, con visualizador/ocultador interactivo de PIN (`👁️`/`🙈`).
5. **Prevención de parpadeo de tema (Anti-FOUC):** carga síncrona inmediata en `<head>` para garantizar que la transición entre tema claro y oscuro sea instantánea sin saltos cromáticos.

### 📱 Diseño 100 % responsivo y adaptabilidad multi-pantalla
- **Móviles (desde 320px):** cabecera compacta con auto-ocultación de etiquetas de texto secundarias, rejilla fluida para las 24 tarjetas del catálogo, bandeja de selección flotante que pasa a flujo natural (`relative`) para no obstruir la lectura, botones de exportación a ancho completo (`100%`) y modales con salto de línea seguro.
- **Gráficos vectoriales auto-escalables:** el octágono analítico (`drawOctagonRadar`) y el cuadrante de dispersión 2D (`drawClassQuadrant`) recalculan dinámicamente sus dimensiones lógicas y físicas (Canvas responsive con soporte HiDPI/Retina) sin desbordamiento horizontal.
- **Tablets y portátiles:** disposición en cuadrículas fluidas de 2 columnas con navegación lateral y barras de balance motivacional proporcionales.
- **Tableros digitales y videobeams:** modo claro en blanco puro (`#ffffff`) con contraste tipográfico reforzado para legibilidad óptima en aulas iluminadas.

### ☀️ Tema claro de alto contraste para tableros digitales y proyectores
- Incluye el botón **☀️ Tema claro / 🌙 Tema oscuro** en la barra superior (con el tema oscuro como predeterminado y persistencia en el navegador).
- El **tema claro en blanco (`#ffffff`)** y el **contraste reforzado en Canvas** (red octagonal `CD1`–`CD8` y cuadrante 2D) permiten proyectar la herramienta en salones de clase iluminados y tableros digitales sin necesidad de apagar las luces.

### 🎒 Para los estudiantes (móvil y escritorio)
- **Catálogo inicial imparcial y mezclado al azar:** las 24 dinámicas del curso se presentan únicamente con su título y descripción cotidiana (sin mostrar etiquetas de *Core Drive*, sombrero blanco o negro ni tipo de motivación) para evitar sesgos de deseabilidad social. Incluye buscador por palabra clave y botón **🎲 Mezclar orden**.
- **Selección exacta de 6 reglas:** todos los participantes completan una base matemática idéntica de 6 preferencias antes de priorizar.
- **Priorización sin etiquetas teóricas:** el estudiante indica su **prioridad 1 (regla de oro, obligatoria)** y opcionalmente sus **prioridades 2 y 3**.
- **Devolución psicopedagógica interactiva inmediata:**
  1. **Red octagonal oficial (CD1 a CD8):** diagrama fiel a la geometría oficial de Yu-kai Chou con etiquetas y vértices interactivos clicables para explorar de qué trata cada *Core Drive*.
  2. **Ejes de equilibrio motivacional clicables:** barras comparativas con modales explicativos sobre la diferencia entre **sombrero blanco y sombrero negro** y entre **motivación intrínseca y motivación extrínseca**.
  3. **Estrategia de aprendizaje y autorregulación:** recomendaciones prácticas personalizadas según el perfil resultante.
  4. **Revelación opcional de las 24 tarjetas por *Core Drive*:** acordeón desplegable con las 24 reglas ordenadas secuencialmente de `CD1` a `CD8`, mostrando su clasificación teórica completa y resaltando las elecciones y prioridades del estudiante.
  5. **Exportación individual del perfil (imagen PNG y PDF):** cada estudiante puede descargar su propio perfil psicopedagógico en alta resolución (`.png`) o como documento ejecutivo (`.pdf`) con su red octagonal, ejes motivacionales, estrategia de autorregulación y sus 6 reglas priorizadas.

### 👨‍🏫 Para el docente (panel en vivo y exportaciones)
- **Creación de salas en segundos con confirmación de PIN:** código alfanumérico único (ej. `OCTA-798`), validación de doble escritura del PIN (4 a 6 caracteres), generación de enlace firmado (`&cfg=`) y **código QR proyectable**.
- **Seguridad criptográfica del PIN:** el PIN nunca viaja en texto plano; se deriva mediante `SHA-256` (`hashRoomPin`) y funciona en cualquier navegador o dispositivo sin caer en claves predeterminadas (la clave `1234` aplica únicamente a la sala demostrativa `OCTA-DEMO`).
- **Privacidad por diseño:** los estudiantes ingresan únicamente con su nombre o apodo (sin pedir documento de identidad ni correo institucional).
- **Panel analítico colectivo en tiempo real:**
  - Red Octalysis colectiva del curso (`CD1` a `CD8`) con geometría oficial.
  - Cuadrante 2D de dispersión motivacional del grupo.
  - Ranking ponderado de reglas priorizadas y disparadores automatizados de debate pedagógico.
  - Gestión de sala en vivo (cambio de PIN confirmado, edición de campos y botón para vaciar respuestas de la sala tras exportar).
- **Motores de exportación directa en el navegador:**
  - 📊 **Excel estructurado (`.xlsx`):** con 2 hojas (*Resumen del grupo* con promedios colectivos reales y *Respuestas individuales* detalladas).
  - 📑 **PDF ejecutivo:** con membrete, métricas clave, gráfico octagonal capturado en alto contraste y preguntas de debate.
  - 📁 **CSV plano:** codificado en UTF-8 con BOM (`\uFEFF`) y separador `;` para apertura directa en Excel en español o software estadístico (R, Python, SPSS).

---

## 🛠️ Arquitectura de sincronización en la nube (Google Apps Script)

El repositorio incluye el backend multi-sala listo para copiar y pegar en [`google-apps-script/Code.gs`](google-apps-script/Code.gs). Para proteger la privacidad de los cursos en la versión pública abierta, la aplicación opera de forma descentralizada:

### 1. Google Sheet propio por docente (modo activo en la versión pública)
Los datos de tus estudiantes viajan **100 % directo a tu propio Google Drive**, sin servidores compartidos ni intermediarios:
1. Crea un Google Sheet personal (o usa el acceso directo `sheets.new` de la guía integrada), pega [`google-apps-script/Code.gs`](google-apps-script/Code.gs) en **Extensiones > Apps Script** y publícalo como **Aplicación web** (*Ejecutar como: Yo* · *Quién tiene acceso: Cualquier persona*).
2. En **✨ Crear sala nueva** (y desde el mismo modal con copiado en 1 clic), pega la URL `/exec` generada.
3. La plataforma incrusta automáticamente la configuración firmada (`&cfg=`) y el identificador del script (`&wh=`) en el enlace y en el código QR, permitiéndote también reingresar desde otro computador pegando tu enlace guardado o tu URL `/exec`.

### 2. Opcional para despliegues propios (fork institucional con hoja maestra)
Si haces *fork* del repositorio para una institución o equipo y deseas habilitar un backend central compartido sin que cada docente configure su hoja:
1. Despliega [`google-apps-script/Code.gs`](google-apps-script/Code.gs) en una hoja maestra administradora.
2. Pega la URL `/exec` en la constante `MASTER_WEBHOOK_URL` de [`index.html`](index.html).

---

## 🚀 Despliegue en GitHub Pages

1. Ve a la configuración del repositorio en GitHub: `Settings` > `Pages`.
2. En **Build and deployment** > **Source**, selecciona `Deploy from a branch`.
3. Selecciona la rama `main` y la carpeta `/ (root)` y pulsa **Save**.

---

## 📖 Marco teórico: distribución oficial de los 8 *Core Drives*

- **CD1 (arriba · sombrero blanco):** significado épico y vocación.
- **CD2 (arriba-izquierda · sombrero blanco / extrínseca):** desarrollo y logro.
- **CD3 (arriba-derecha · sombrero blanco / intrínseca):** empoderamiento de la creatividad y retroalimentación.
- **CD4 (centro-izquierda · extrínseca):** propiedad y posesión.
- **CD5 (centro-derecha · intrínseca):** influencia social y afinidad.
- **CD6 (abajo-izquierda · sombrero negro / extrínseca):** escasez e impaciencia.
- **CD7 (abajo-derecha · sombrero negro / intrínseca):** impredecibilidad y curiosidad.
- **CD8 (abajo · sombrero negro):** pérdida y evitación.

---

## 📄 Licencia

Distribuido bajo la licencia MIT para comunidades académicas, docentes y estudiantes interesados en el diseño pedagógico motivacional.
