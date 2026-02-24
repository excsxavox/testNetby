# Script para probar ProductService y TransactionService
# Ejecutar: .\test-services.ps1
# Requiere: ProductService corriendo en https://localhost:7001 y TransactionService en https://localhost:7002

$ErrorActionPreference = "Stop"
[System.Net.ServicePointManager]::ServerCertificateValidationCallback = { $true }

Write-Host "=== Probando ProductService (https://localhost:7001) ===" -ForegroundColor Cyan

# GET productos (listado vacío o con datos)
try {
    $products = Invoke-RestMethod -Uri "https://localhost:7001/api/products" -Method Get
    Write-Host "GET /api/products OK" -ForegroundColor Green
    Write-Host "  Total: $($products.total), Pagina: $($products.page)"
} catch {
    Write-Host "GET /api/products FALLO: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# POST crear producto
$newProduct = @{
    name = "Producto Prueba"
    description = "Creado por script"
    category = "Test"
    price = 10.50
    stock = 100
} | ConvertTo-Json
try {
    $created = Invoke-RestMethod -Uri "https://localhost:7001/api/products" -Method Post -Body $newProduct -ContentType "application/json"
    Write-Host "POST /api/products OK (Id: $($created.id))" -ForegroundColor Green
    $productId = $created.id
} catch {
    Write-Host "POST /api/products FALLO: $($_.Exception.Message)" -ForegroundColor Red
}

# GET producto por ID y stock
if ($productId) {
    try {
        $one = Invoke-RestMethod -Uri "https://localhost:7001/api/products/$productId" -Method Get
        Write-Host "GET /api/products/$productId OK" -ForegroundColor Green
        $stock = Invoke-RestMethod -Uri "https://localhost:7001/api/products/$productId/stock" -Method Get
        Write-Host "GET /api/products/$productId/stock OK (stock: $stock)" -ForegroundColor Green
    } catch {
        Write-Host "GET producto/stock FALLO: $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host "`n=== Probando TransactionService (https://localhost:7002) ===" -ForegroundColor Cyan

# GET transacciones
try {
    $txs = Invoke-RestMethod -Uri "https://localhost:7002/api/transactions" -Method Get
    Write-Host "GET /api/transactions OK" -ForegroundColor Green
    Write-Host "  Total: $($txs.total)"
} catch {
    Write-Host "GET /api/transactions FALLO: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# POST crear transacción (compra) si tenemos productId
if ($productId) {
    $newTx = @{
        type = "Compra"
        productId = $productId
        quantity = 5
        unitPrice = 10.50
        detail = "Prueba script"
    } | ConvertTo-Json
    try {
        $createdTx = Invoke-RestMethod -Uri "https://localhost:7002/api/transactions" -Method Post -Body $newTx -ContentType "application/json"
        Write-Host "POST /api/transactions (Compra) OK (Id: $($createdTx.id))" -ForegroundColor Green
    } catch {
        Write-Host "POST /api/transactions FALLO: $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host "`n=== Pruebas completadas ===" -ForegroundColor Green
