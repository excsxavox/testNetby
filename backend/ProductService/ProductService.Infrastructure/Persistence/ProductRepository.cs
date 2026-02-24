using Microsoft.EntityFrameworkCore;
using ProductService.Domain.Entities;
using ProductService.Domain.Ports;

namespace ProductService.Infrastructure.Persistence;

public class ProductRepository : IProductRepository
{
    private readonly ProductDbContext _db;

    public ProductRepository(ProductDbContext db)
    {
        _db = db;
    }

    public async Task<(List<Product> Items, int Total)> GetAllAsync(string? category, string? nameSearch, DateTime? createdFrom, DateTime? createdTo, int page, int pageSize)
    {
        var q = _db.Products.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(category))
            q = q.Where(p => p.Category == category);
        if (!string.IsNullOrWhiteSpace(nameSearch))
            q = q.Where(p => p.Name.Contains(nameSearch));
        if (createdFrom.HasValue)
            q = q.Where(p => p.CreatedAt >= createdFrom.Value);
        if (createdTo.HasValue)
            q = q.Where(p => p.CreatedAt < createdTo.Value.AddDays(1));
        var total = await q.CountAsync();
        var items = await q
            .OrderBy(p => p.Name)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();
        return (items, total);
    }

    public async Task<Product?> GetByIdAsync(Guid id)
        => await _db.Products.FindAsync(id);

    public async Task<Product> AddAsync(Product product)
    {
        _db.Products.Add(product);
        await _db.SaveChangesAsync();
        return product;
    }

    public async Task<Product?> UpdateAsync(Product product)
    {
        var existing = await _db.Products.FindAsync(product.Id);
        if (existing == null) return null;
        existing.Name = product.Name;
        existing.Description = product.Description;
        existing.Category = product.Category;
        existing.ImageUrl = product.ImageUrl;
        existing.Price = product.Price;
        existing.Stock = product.Stock;
        existing.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return existing;
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        var p = await _db.Products.FindAsync(id);
        if (p == null) return false;
        _db.Products.Remove(p);
        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<int?> GetStockAsync(Guid productId)
    {
        var stock = await _db.Products.AsNoTracking()
            .Where(x => x.Id == productId)
            .Select(x => x.Stock)
            .FirstOrDefaultAsync();
        return stock;
    }

    public async Task<bool> AdjustStockAsync(Guid productId, int quantityDelta)
    {
        var p = await _db.Products.FindAsync(productId);
        if (p == null) return false;
        var newStock = p.Stock + quantityDelta;
        if (newStock < 0) return false;
        p.Stock = newStock;
        p.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return true;
    }
}
