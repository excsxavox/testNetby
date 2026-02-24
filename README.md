# Sistema de Gestión de Inventarios

Aplicación web fullstack con arquitectura de microservicios: backend en .NET Core (dos microservicios) y frontend en Angular. Gestiona productos y transacciones de inventario (compras y ventas) con validación de stock y ajuste automático.

## Requisitos

- **.NET 8 SDK** - [Descargar](https://dotnet.microsoft.com/download/dotnet/8.0)
- **Node.js 18+** y **npm** - [Descargar](https://nodejs.org/)
- **SQL Server** (LocalDB, Express o completo) o compatible con conexión SQL Server
- **Angular CLI 18** (opcional, se puede usar `npx`): `npm install -g @angular/cli@18`

## Base de datos

En la **raíz del proyecto** se encuentra el script SQL `init.sql` para crear las tablas `Products` y `Transactions`. Opciones:

1. **Ejecutar el script manualmente**  
   Crear la base de datos (por ejemplo `InventoryDB`) en SQL Server y ejecutar el contenido de `init.sql`.

2. **Creación automática**  
   Si la base de datos existe y la conexión es correcta, los microservicios pueden crear las tablas al arrancar (Entity Framework `EnsureCreated`).

Ajuste la cadena de conexión en:
- `backend/ProductService/appsettings.json`
- `backend/TransactionService/appsettings.json`

Ejemplo:

```json
"ConnectionStrings": {
  "DefaultConnection": "Server=localhost;Database=InventoryDB;Trusted_Connection=True;TrustServerCertificate=True;"
}
```

## Ejecución del backend

Los dos microservicios deben estar en ejecución. El de Transacciones consume la API del de Productos.

1. **Terminal 1 - ProductService** (puerto 7001 / 5001):

   ```bash
   cd backend/ProductService
   dotnet run
   ```

2. **Terminal 2 - TransactionService** (puerto 7002 / 5002):

   Asegúrese de que en `backend/TransactionService/appsettings.json` esté configurada la URL del ProductService:

   ```json
   "ProductService": {
     "BaseUrl": "https://localhost:7001"
   }
   ```

   Luego:

   ```bash
   cd backend/TransactionService
   dotnet run
   ```

- Swagger:
  - Productos: https://localhost:7001/swagger
  - Transacciones: https://localhost:7002/swagger  

## Ejecución del frontend

1. Instalar dependencias (solo la primera vez):

   ```bash
   cd frontend
   npm install
   ```

2. Servir la aplicación:

   ```bash
   npm start
   ```

   O bien:

   ```bash
   ng serve
   ```

3. Abrir en el navegador: **http://localhost:4200**

El frontend espera:
- API Productos: `https://localhost:7001`
- API Transacciones: `https://localhost:7002`

Si usa otros puertos, edite `frontend/src/environments/environment.ts`.

## Estructura del proyecto

```
├── init.sql                 # Script SQL (raíz)
├── README.md
├── backend/
│   ├── Inventory.sln
│   ├── ProductService/      # Microservicio Gestión de Productos
│   └── TransactionService/ # Microservicio Gestión de Transacciones
└── frontend/                # Aplicación Angular
    └── src/
        ├── app/
        │   ├── core/        # Servicios (product, transaction, notification)
        │   ├── features/    # Productos, transacciones, búsqueda
        │   └── shared/      # Componentes compartidos (notificación)
        └── environments/
```

## Evidencias

A continuación se indican las pantallas que debe capturar para las evidencias. Incluya las capturas en esta sección (o en una carpeta `evidencias/`) y referéncielas aquí.

1. **Listado dinámico de productos y transacciones con paginación**  
   - Listado de productos con paginación.  
   - Listado de transacciones con paginación.

2. **Pantalla para la creación de productos**  
   - Formulario de nuevo producto.

3. **Pantalla para la edición de productos**  
   - Formulario de edición de un producto existente.

4. **Pantalla para la creación de transacciones**  
   - Formulario de nueva transacción (compra o venta).

5. **Pantalla para la edición de transacciones**  
   - Formulario de edición de una transacción.

6. **Pantalla de filtros dinámicos**  
   - Búsqueda con filtros que se pueden agregar y quitar (ruta `/busqueda`).

7. **Pantalla para la consulta de información de un formulario (extra)**  
   - Vista de solo lectura de un producto o de una transacción (consulta/detalle).

---

*Inserte aquí las capturas de pantalla correspondientes a cada punto.*
