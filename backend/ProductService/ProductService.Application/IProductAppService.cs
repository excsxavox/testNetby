using ProductService.Domain.Entities;

namespace ProductService.Application;

public interface IProductAppService
{
    Task<(List<Product> Items, int Total)> GetAllAsync(string? category, string? nameSearch, DateTime? createdFrom, DateTime? createdTo, int page, int pageSize);
    Task<Product?> GetByIdAsync(Guid id);
    Task<Product> CreateAsync(Product product);
    Task<Product?> UpdateAsync(Guid id, Product product);
    Task<bool> DeleteAsync(Guid id);
    Task<int?> GetStockAsync(Guid productId);
    Task<bool> AdjustStockAsync(Guid productId, int quantityDelta);
}
