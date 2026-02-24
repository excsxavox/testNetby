using ProductService.Domain.Entities;
using ProductService.Domain.Ports;

namespace ProductService.Application;

public class ProductAppService : IProductAppService
{
    private readonly IProductRepository _repository;

    public ProductAppService(IProductRepository repository)
    {
        _repository = repository;
    }

    public Task<(List<Product> Items, int Total)> GetAllAsync(string? category, string? nameSearch, DateTime? createdFrom, DateTime? createdTo, int page, int pageSize)
        => _repository.GetAllAsync(category, nameSearch, createdFrom, createdTo, page, pageSize);

    public Task<Product?> GetByIdAsync(Guid id)
        => _repository.GetByIdAsync(id);

    public async Task<Product> CreateAsync(Product product)
    {
        product.Id = Guid.NewGuid();
        product.CreatedAt = product.UpdatedAt = DateTime.UtcNow;
        return await _repository.AddAsync(product);
    }

    public async Task<Product?> UpdateAsync(Guid id, Product product)
    {
        product.Id = id;
        return await _repository.UpdateAsync(product);
    }

    public Task<bool> DeleteAsync(Guid id)
        => _repository.DeleteAsync(id);

    public Task<int?> GetStockAsync(Guid productId)
        => _repository.GetStockAsync(productId);

    public Task<bool> AdjustStockAsync(Guid productId, int quantityDelta)
        => _repository.AdjustStockAsync(productId, quantityDelta);
}
