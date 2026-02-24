-- Script de creación de base de datos para el sistema de gestión de inventarios
-- Ejecutar en SQL Server (o adaptar para PostgreSQL/MySQL según el motor utilizado)

-- Crear base de datos (opcional, comentar si la BD ya existe)
-- CREATE DATABASE InventoryDB;
-- GO
-- USE InventoryDB;
-- GO

-- Tabla de Productos
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Products')
BEGIN
    CREATE TABLE Products (
        Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        Name NVARCHAR(200) NOT NULL,
        Description NVARCHAR(1000) NULL,
        Category NVARCHAR(100) NOT NULL,
        ImageUrl NVARCHAR(500) NULL,
        Price DECIMAL(18, 2) NOT NULL,
        Stock INT NOT NULL DEFAULT 0,
        CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        UpdatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE()
    );

    CREATE INDEX IX_Products_Category ON Products(Category);
    CREATE INDEX IX_Products_Name ON Products(Name);
END
GO

-- Tabla de Transacciones
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Transactions')
BEGIN
    CREATE TABLE Transactions (
        Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        Date DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        Type NVARCHAR(20) NOT NULL CHECK (Type IN ('Compra', 'Venta')),
        ProductId UNIQUEIDENTIFIER NOT NULL,
        Quantity INT NOT NULL,
        UnitPrice DECIMAL(18, 2) NOT NULL,
        TotalPrice DECIMAL(18, 2) NOT NULL,
        Detail NVARCHAR(500) NULL,
        CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        CONSTRAINT FK_Transactions_Product FOREIGN KEY (ProductId) REFERENCES Products(Id)
    );

    CREATE INDEX IX_Transactions_ProductId ON Transactions(ProductId);
    CREATE INDEX IX_Transactions_Date ON Transactions(Date);
    CREATE INDEX IX_Transactions_Type ON Transactions(Type);
END
GO
