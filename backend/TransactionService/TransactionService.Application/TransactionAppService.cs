using TransactionService.Domain.Entities;
using TransactionService.Domain.Ports;

namespace TransactionService.Application;

public class TransactionAppService : ITransactionAppService
{
    private readonly ITransactionRepository _repository;
    private readonly IProductApiClient _productApi;

    public TransactionAppService(ITransactionRepository repository, IProductApiClient productApi)
    {
        _repository = repository;
        _productApi = productApi;
    }

    public async Task<PagedTransactions> GetAllAsync(Guid? productId, string? type, DateTime? from, DateTime? to, int page, int pageSize)
    {
        var (items, total) = await _repository.GetAllAsync(productId, type, from, to, page, pageSize);
        return new PagedTransactions { Items = items, Total = total, Page = page, PageSize = pageSize };
    }

    public Task<Transaction?> GetByIdAsync(Guid id)
        => _repository.GetByIdAsync(id);

    public async Task<CreateOrUpdateResult> CreateAsync(Transaction transaction)
    {
        if (transaction.Type != "Compra" && transaction.Type != "Venta")
            return new CreateOrUpdateResult { ErrorMessage = "Tipo de transacción debe ser Compra o Venta." };
        transaction.TotalPrice = transaction.Quantity * transaction.UnitPrice;
        if (transaction.Type == "Venta")
        {
            var stock = await _productApi.GetStockAsync(transaction.ProductId);
            if (stock == null) return new CreateOrUpdateResult { ErrorMessage = "Producto no encontrado." };
            if (transaction.Quantity > stock.Value)
                return new CreateOrUpdateResult { ErrorMessage = $"Stock insuficiente. Disponible: {stock.Value}." };
        }
        transaction.Id = Guid.NewGuid();
        transaction.Date = DateTime.UtcNow;
        transaction.CreatedAt = DateTime.UtcNow;
        var created = await _repository.AddAsync(transaction);
        var delta = transaction.Type == "Compra" ? transaction.Quantity : -transaction.Quantity;
        var adjusted = await _productApi.AdjustStockAsync(transaction.ProductId, delta);
        if (!adjusted)
            return new CreateOrUpdateResult { Value = created, ErrorMessage = "Transacción creada pero no se pudo actualizar el stock. Contacte soporte." };
        return new CreateOrUpdateResult { Value = created };
    }

    public async Task<CreateOrUpdateResult> UpdateAsync(Guid id, Transaction transaction)
    {
        var existing = await _repository.GetByIdAsync(id);
        if (existing == null) return new CreateOrUpdateResult { ErrorMessage = null };
        if (transaction.Type != "Compra" && transaction.Type != "Venta")
            return new CreateOrUpdateResult { ErrorMessage = "Tipo de transacción debe ser Compra o Venta." };
        transaction.TotalPrice = transaction.Quantity * transaction.UnitPrice;
        if (transaction.Type == "Venta")
        {
            var stock = await _productApi.GetStockAsync(transaction.ProductId);
            if (stock == null) return new CreateOrUpdateResult { ErrorMessage = "Producto no encontrado." };
            var available = stock.Value + (existing.Type == "Venta" ? existing.Quantity : -existing.Quantity);
            if (transaction.Quantity > available)
                return new CreateOrUpdateResult { ErrorMessage = $"Stock insuficiente. Disponible: {available}." };
        }
        var oldDelta = existing.Type == "Compra" ? existing.Quantity : -existing.Quantity;
        var newDelta = transaction.Type == "Compra" ? transaction.Quantity : -transaction.Quantity;
        var updated = await _repository.UpdateAsync(id, transaction);
        if (updated == null) return new CreateOrUpdateResult { ErrorMessage = null };
        await _productApi.AdjustStockAsync(updated.ProductId, -oldDelta);
        await _productApi.AdjustStockAsync(updated.ProductId, newDelta);
        return new CreateOrUpdateResult { Value = updated };
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        var t = await _repository.DeleteAsync(id);
        if (t == null) return false;
        var delta = t.Type == "Compra" ? -t.Quantity : t.Quantity;
        await _productApi.AdjustStockAsync(t.ProductId, delta);
        return true;
    }
}
