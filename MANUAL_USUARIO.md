# Manual de usuario de vComics DB

## 1. Qué es la aplicación

vComics DB permite consultar el catálogo de cómics y series, registrar los ejemplares que tienes y, para usuarios con permisos de administración, mantener el catálogo compartido.

La aplicación se compone de una interfaz web y una API. Las páginas de catálogo, colecciones y administración requieren iniciar sesión; «publicados» significa que se consulta el catálogo compartido, no que esas páginas sean accesibles sin cuenta.

Las capturas de esta guía se han tomado en el perfil de demostración y muestran datos de ejemplo.

## 2. Acceso y navegación

1. Abre la dirección de la aplicación y escribe tu **usuario** y **contraseña** en la pantalla de inicio de sesión.
2. Pulsa **Entrar**. Si los datos no son válidos, se muestra un aviso. No hay una opción de registro ni de recuperación de contraseña en la interfaz: solicita el alta o la ayuda a quien administre la aplicación.
3. Usa la barra superior para cambiar de sección. En pantallas pequeñas, el botón de menú despliega esos enlaces.
4. Pulsa **Salir** para cerrar la sesión.

Todas las secciones salvo el inicio de sesión requieren autenticación. La opción **Gestión** solo aparece para usuarios con rol de administrador; si una cuenta normal intenta acceder a esa ruta, vuelve al inicio.

## 3. Secciones y funciones

| Sección | Para qué sirve |
| --- | --- |
| **Inicio** | Muestra un resumen de los cómics de tu colección, tus colecciones y el número de usuarios. Incluye una selección de tus cómics y accesos al catálogo publicado cuando todavía no tienes ejemplares. |
| **Mis cómics** | Consulta los cómics que has añadido a tu colección personal. La lista se amplía al desplazarte hacia abajo. Cada ficha muestra las unidades registradas y permite quitar el cómic. |
| **Cómics publicados** | Explora el catálogo compartido, busca cómics por título y añade o quita títulos de tu colección. Las fichas abren el detalle del cómic. |
| **Mis colecciones** | Agrupa las series a las que pertenecen los cómics que tienes y permite abrir el detalle de cada serie. No es una herramienta para crear colecciones personales con nombre propio. |
| **Colecciones publicadas** | Explora las series del catálogo compartido y abre su detalle, con información de la serie y sus ejemplares. |
| **Gestión** | Herramientas de administración para crear, editar y eliminar colecciones y cómics del catálogo compartido. |

### Inicio

El panel de resumen enseña el total de cómics que tienes, el número de colecciones que aparecen en tu colección y el número de usuarios. La selección de cómics lleva a sus fichas. Si el backend está ejecutándose con datos de demostración, aparece una etiqueta **DEMO / datos de prueba**.

![Inicio y resumen de la colección](manual-assets/01-inicio.png)

*Inicio con resumen de la cuenta de demostración.*

### Buscar y explorar cómics

- Pulsa el icono de búsqueda de la barra superior, escribe el título y confirma con la flecha o la tecla **Enter**. La búsqueda se ejecuta en **Cómics publicados**; al dejar el campo vacío se abre el catálogo sin ese término. **Escape** cierra el campo de búsqueda.
- Desplázate hacia abajo para cargar más resultados. Si ocurre un error en la carga del catálogo, usa **Reintentar**.
- Selecciona el título de un cómic para abrir su ficha. Se muestran portada (o imagen de sustitución), título, número, editorial, fecha, precio, descripción y serie asociada cuando esos datos están disponibles.

![Catálogo de cómics publicados](manual-assets/03-catalogo-publicado.png)

*Catálogo compartido con acciones para añadir cómics.*

![Detalle de un cómic](manual-assets/04-detalle-comic.png)

*Ficha con datos del ejemplar y opción de añadirlo a la colección personal.*

### Añadir y mantener tus ejemplares

1. En **Cómics publicados**, pulsa **+ Añadir** en el cómic que quieras registrar. Se añade con **1 unidad**.
2. También puedes abrir su ficha y pulsar **+ Añadir a mi colección**.
3. En la ficha, pulsa el control de unidades (por ejemplo, **1 ud. — editar**), cambia la cantidad y pulsa **Guardar**. La cantidad debe ser al menos 1; **Cancelar** descarta la edición.
4. Para retirarlo, pulsa **Quitar** en **Mis cómics** o **Quitar de mi colección** en la ficha. En el catálogo publicado, el control pasa a **✓ En mi colección**; púlsalo para quitarlo.
5. En la ficha de un cómic de tu colección, usa **Seguimiento del ejemplar** para indicar si está pendiente o leído, la fecha de lectura, el formato, el estado de conservación y tus notas personales. Pulsa **Guardar seguimiento** para conservar los cambios.
6. En **Mis cómics**, pulsa el botón **Importar y exportar** para abrir la ventana con las opciones de descarga CSV, copia JSON e importación. La importación añade los cómics encontrados en el catálogo o actualiza sus unidades, sin eliminar los demás. Usa **Cerrar** o **Escape** para volver al listado; mientras se procesa un archivo, la ventana permanece abierta para mostrar el resultado.

Las cantidades representan copias registradas, no un seguimiento de compras o ventas.

La importación CSV requiere `comicId` o las columnas `title`, `number` y `publisher`. Los títulos se buscan en el catálogo actual. La copia JSON conserva también el seguimiento de lectura y los datos personales del ejemplar.

![Mis cómics](manual-assets/02-mis-comics.png)

*Listado de cómics propios y unidades registradas.*

### Colecciones y ejemplares de una serie

En **Colecciones publicadas**, abre una serie para consultar su editorial, descripción, estado «En curso» y lista de números. En esa lista puedes alternar la pertenencia de cada número a tu colección mediante su control de posesión. Añadir un número lo registra inicialmente con 1 unidad; la cantidad se puede cambiar desde la ficha del cómic.

**Mis colecciones** se calcula a partir de los cómics que tienes: una serie aparece cuando posees al menos un cómic de ella. El detalle muestra los ejemplares de la serie y permite marcar o desmarcar los que tienes.

![Detalle de una colección publicada](manual-assets/05-detalle-serie.png)

*Ejemplares de una serie y casillas para indicar cuáles tienes.*

### Tema claro/oscuro

Pulsa el icono de sol/luna en la barra superior para alternar entre tema claro y oscuro. La preferencia se conserva en ese navegador.

### Gestión del catálogo (solo administradores)

Abre **Gestión** y elige la pestaña **Colecciones** o **Cómics**. Las tablas cargan más elementos al desplazarse.

**Colecciones**

- **Nueva colección**: completa nombre y editorial (obligatorios), y opcionalmente descripción y la casilla **En curso**. Pulsa **Guardar**.
- Usa el icono de edición para cambiar esos mismos campos.
- Usa el icono de papelera y confirma el diálogo para eliminar una colección.

**Cómics**

- **Nuevo cómic**: elige una colección y completa título, número, editorial y precio. El número y el precio deben ser mayores que cero. Fecha de publicación, URL de portada y descripción son opcionales. Elegir una colección puede completar automáticamente el título y la editorial si aún están vacíos.
- Usa el icono de edición para modificar los datos del cómic.
- Usa el icono de papelera y confirma el diálogo para eliminarlo.

Los errores de guardado se muestran en el formulario o en un aviso del panel. La eliminación afecta al catálogo compartido; úsala con cuidado.

**Usuarios**

- Abre la pestaña **Usuarios** para consultar las cuentas registradas. Si hay más de 20, usa **Anterior** y **Siguiente** para recorrer las páginas.
- Marca o desmarca **USER** y **ADMIN** y pulsa **Guardar roles** para aplicar los cambios.
- Usa **Desactivar** o **Activar** para cambiar el estado de una cuenta. La acción pide confirmación; una cuenta desactivada no puede iniciar sesión.
- No se permite desactivar ni retirar el rol de administrador a la última cuenta administradora activa.

![Gestión de colecciones](manual-assets/06-gestion-colecciones.png)

*Panel de administración de colecciones.*

![Gestión de cómics](manual-assets/07-gestion-comics.png)

*Panel de administración de cómics.*

## 4. Recomendaciones prácticas y límites actuales

- Comprueba que los datos de la ficha son correctos antes de registrar un cómic y que la cantidad corresponde a tus copias.
- Si el listado no carga, comprueba la conexión con el servicio y vuelve a intentarlo. En el entorno de desarrollo documentado, la interfaz consume la API en `http://localhost:8080`; el modo de demostración usa datos de prueba en memoria.
- La búsqueda visible solo filtra por título. No hay filtros de editorial, precio, número, fecha o estado.
- La aplicación no ofrece registro, recuperación/cambio de contraseña ni gestión de perfil desde sus pantallas.

## 5. Funciones que sería conveniente añadir

Las propuestas de esta sección describen mejoras de la interfaz; las que ya están disponibles se indican expresamente.

### Prioridad alta

1. **Registro de usuario y recuperación/cambio de contraseña**: permitir el alta controlada y recuperar el acceso sin depender de una intervención manual.
2. **Gestión real de colecciones personales**: crear colecciones propias con nombre y descripción, editar y eliminar esas colecciones, y asignar ejemplares a una o varias de ellas. Actualmente «Mis colecciones» se deriva de las series del catálogo.
3. **Filtros y ordenación del catálogo**: filtrar por editorial, rango de precio, fecha, número y estado; ordenar por título, fecha o precio.
4. **Mejorar confirmación y recuperación ante errores**: confirmar la eliminación de elementos personales y ofrecer acciones claras para reintentar operaciones de añadir, modificar y quitar.

### Prioridad media

5. **Seguimiento de lectura y estado del ejemplar (implementado)**: indicar leído/pendiente, fecha de lectura, formato, estado de conservación y notas personales desde la ficha del cómic.
6. **Estadísticas personales**: evolución de la colección, coste total, distribución por editorial/serie y títulos pendientes para completar series.
7. **Importación, exportación y copias de seguridad (implementado)**: cargar y descargar la colección en CSV o una copia JSON versionada.
8. **Gestión de usuarios para administración (implementado)**: consultar, activar/desactivar y asignar roles desde la pestaña **Usuarios** de Gestión.

### Prioridad complementaria

9. **Listas de deseos y avisos**: guardar títulos que se quieren conseguir y, si se incorpora una fuente de datos adecuada, avisar de nuevos números.
10. **Mejoras de ficha y catálogo**: compartir enlaces, ampliar la información bibliográfica y permitir valorar o reseñar títulos.
11. **Accesibilidad y personalización**: preferencias de idioma y mejoras adicionales para navegación por teclado y lectores de pantalla.

## 6. Alcance de esta guía

Este manual describe las funciones visibles en el frontend y las operaciones que este conecta con el backend revisado. El alta de usuarios sigue sin estar disponible desde la interfaz, aunque la API incluye operaciones para gestionarla. La disponibilidad real depende de que la API y su base de datos o perfil de demostración estén correctamente configurados.
