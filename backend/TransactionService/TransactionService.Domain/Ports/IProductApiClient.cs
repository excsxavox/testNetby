namespace TransactionService.Domain.Ports;

public interface IProductApiClient
{
    Task<int?> GetStockAsync(Guid productId, CancellationToken ct = default);
    Task<bool> AdjustStockAsync(Guid productId, int quantityDelta, CancellationToken ct = default);
}
