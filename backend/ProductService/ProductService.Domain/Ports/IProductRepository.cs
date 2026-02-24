using ProductService.Domain.Entities;

namespace ProductService.Domain.Ports;

public interface IProductRepository
{
    Task<(List<Product> Items, int Total)> GetAllAsync(string? category, string? nameSearch, DateTime? createdFrom, DateTime? createdTo, int page, int pageSize);
    Task<Product?> GetByIdAsync(Guid id);
    Task<Product> AddAsync(Product product);
    Task<Product?> UpdateAsync(Product product);
    Task<bool> DeleteAsync(Guid id);
    Task<int?> GetStockAsync(Guid productId);
    Task<bool> AdjustStockAsync(Guid productId, int quantityDelta);
}
