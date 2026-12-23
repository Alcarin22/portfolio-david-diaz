// Generado por scripts/generate-demo-normativas.py --manual. Edita el JSON de origen.
export const MANUAL_DATA = {
  "id": "manual-lsc",
  "titulo": "Manual LSC",
  "descripcion": "Guía de funcionamiento del taller en el entorno de demostración.",
  "icono": "📘",
  "pdfNombre": "manual-lsc-demo.pdf",
  "paginas": [
    {
      "titulo": "Acceso al taller",
      "introduccion": "Esta guía explica cómo explorar la versión de demostración de FiveM Gestión Taller. No es el manual interno del taller real.",
      "apartados": [
        {
          "titulo": "Selecciona un perfil",
          "texto": "En la pantalla de acceso elige Administrador, Encargado o Empleado y pulsa Iniciar sesión con Discord. El inicio de sesión es simulado y no requiere una cuenta externa."
        },
        {
          "titulo": "Navegación principal",
          "texto": "El menú lateral permite acceder a Inicio, Factura, Facturación y los demás módulos. Puedes regresar al proyecto del portfolio mediante el enlace del menú."
        },
        {
          "titulo": "Permisos y apariencia",
          "texto": "Los tres perfiles comparten las funciones de consulta. Las operaciones de gestión se muestran según el perfil seleccionado. Utiliza el botón de tema para alternar entre modo día y noche."
        }
      ]
    },
    {
      "titulo": "Inicio y fichajes",
      "introduccion": "El dashboard muestra un resumen de actividad del perfil de prueba. Los fichajes registran el inicio y cierre de las jornadas.",
      "apartados": [
        {
          "titulo": "Iniciar una jornada",
          "texto": "En Inicio, utiliza el control de fichaje para comenzar una jornada de Mecánica. Los perfiles con permisos de supervisión también pueden simular jornadas de Seguridad."
        },
        {
          "titulo": "Finalizar una jornada",
          "texto": "Pulsa de nuevo el control de fichaje para cerrar el turno activo. El registro conserva las horas de inicio y finalización, junto con la actividad vinculada."
        },
        {
          "titulo": "Consultar el historial",
          "texto": "En Fichajes selecciona el periodo deseado mediante los filtros de fecha o los accesos rápidos semanales. Despliega un registro para revisar sus detalles y consulta las estadísticas superiores."
        }
      ]
    },
    {
      "titulo": "Creación de facturas",
      "introduccion": "Factura permite preparar operaciones ficticias de taller con los tipos de servicio disponibles y comprobar sus importes.",
      "apartados": [
        {
          "titulo": "Elegir el tipo de operación",
          "texto": "Selecciona Reparación, Items, Tasación, Full Tuning o Tuneo. Completa los campos que correspondan al servicio y utiliza únicamente matrículas y modelos ficticios."
        },
        {
          "titulo": "Revisar el importe",
          "texto": "Comprueba los conceptos seleccionados y las condiciones de la operación. Añade el servicio al carrito y revisa sus datos antes de continuar."
        },
        {
          "titulo": "Generar facturación",
          "texto": "Cuando el carrito esté listo, pulsa Generar facturación. Los Items se agrupan en una factura y los demás servicios generan facturas independientes. Después puedes consultar el historial."
        }
      ]
    },
    {
      "titulo": "Historial de facturación",
      "introduccion": "El módulo Facturación reúne las operaciones de ejemplo ya emitidas y las nuevas facturas creadas durante la visita.",
      "apartados": [
        {
          "titulo": "Localizar una factura",
          "texto": "Utiliza la búsqueda por matrícula y los filtros de fechas, tipo de factura o empleado. Consulta los contadores de facturas, facturación total y media."
        },
        {
          "titulo": "Revisar datos y estados",
          "texto": "Despliega los detalles para consultar los conceptos y los importes históricos. Administrador y Encargado pueden marcar las tasaciones pendientes como enviadas."
        },
        {
          "titulo": "Eliminar registros",
          "texto": "El Administrador puede eliminar una factura previa confirmación. Las personas con otros perfiles no disponen de ese control. Los registros borrados no reaparecen al recargar la demo."
        }
      ]
    },
    {
      "titulo": "Primas semanales",
      "introduccion": "Primas permite consultar la evolución de los importes simulados que corresponden al perfil en sesión.",
      "apartados": [
        {
          "titulo": "Consultar una semana",
          "texto": "Selecciona el periodo para revisar el resumen de actividad, las facturas y el historial de primas. El cálculo usa los datos de facturación y fichajes disponibles en la demo."
        },
        {
          "titulo": "Interpretar las cifras",
          "texto": "La fórmula de ejemplo combina una parte de los servicios facturados con una compensación simulada por horas extraordinarias. Las cifras no son salarios ni pagos reales."
        },
        {
          "titulo": "Comprobar los cambios",
          "texto": "Al crear o eliminar una factura, o al actualizar una jornada, el resumen puede variar. No existe un cierre económico real ni se efectúan transferencias."
        }
      ]
    },
    {
      "titulo": "Catálogo de precios",
      "introduccion": "Precios facilita la consulta de las tarifas utilizadas en la demostración para los conceptos disponibles.",
      "apartados": [
        {
          "titulo": "Consultar una categoría",
          "texto": "Explora los diferentes grupos del catálogo para localizar reparaciones, artículos, servicios de tuning y demás conceptos incluidos en el entorno de ejemplo."
        },
        {
          "titulo": "Preparar un presupuesto",
          "texto": "Compara los precios de los servicios que necesitas antes de incorporarlos a una factura. El formulario aplica sus reglas de cálculo al elaborar el importe final."
        },
        {
          "titulo": "Tarifas de demostración",
          "texto": "El catálogo es de consulta en este apartado. Los valores representan el funcionamiento de la aplicación y no deben utilizarse como referencia comercial real."
        }
      ]
    },
    {
      "titulo": "Convenios y vehículos",
      "introduccion": "Estos módulos reúnen acuerdos ficticios y un catálogo de vehículos para consultar y probar operaciones de gestión.",
      "apartados": [
        {
          "titulo": "Consultar un convenio",
          "texto": "Abre una de las categorías de Convenios y despliega una tarjeta para consultar sus condiciones, estado y archivo asociado si existe."
        },
        {
          "titulo": "Explorar el catálogo de vehículos",
          "texto": "En Vehículos busca por marca y modelo, filtra por categoría u ordena los resultados por precio. Abre Ver detalle para consultar la información completa."
        },
        {
          "titulo": "Gestionar datos de ejemplo",
          "texto": "El Administrador puede añadir, editar y eliminar convenios y vehículos. Los cambios se guardan en este navegador; no se modifican registros del taller real."
        }
      ]
    },
    {
      "titulo": "Documentación y uso de la demo",
      "introduccion": "El apartado Normativas y este Manual LSC incluyen documentos creados para mostrar el visor del proyecto.",
      "apartados": [
        {
          "titulo": "Consultar los documentos",
          "texto": "Utiliza los controles anterior y siguiente o selecciona un número de página. También puedes abrir el PDF, descargarlo o alternar a una versión del texto más accesible."
        },
        {
          "titulo": "Conservar los cambios",
          "texto": "El almacenamiento local mantiene los registros entre visitas desde el mismo navegador. Borrar los datos del sitio elimina la información local y permite reiniciar los ejemplos."
        },
        {
          "titulo": "Usar información ficticia",
          "texto": "No introduzcas nombres, documentos de clientes, contraseñas ni información interna. La demo es independiente de los servicios y datos del proyecto en producción."
        }
      ]
    }
  ]
} as const;
