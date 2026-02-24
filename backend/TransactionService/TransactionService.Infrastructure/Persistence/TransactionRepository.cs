using Microsoft.EntityFrameworkCore;
using TransactionService.Domain.Entities;
using TransactionService.Domain.Ports;

namespace TransactionService.Infrastructure.Persistence;

public class TransactionRepository : ITransactionRepository
{
    private readonly TransactionDbContext _db;

    public TransactionRepository(TransactionDbContext db)
    {
        _db = db;
    }

    public async Task<(List<Transaction> Items, int Total)> GetAllAsync(Guid? productId, string? type, DateTime? from, DateTime? to, int page, int pageSize)
    {
        var q = _db.Transactions.AsNoTracking();
        if (productId.HasValue) q = q.Where(t => t.ProductId == productId.Value);
        if (!string.IsNullOrWhiteSpace(type)) q = q.Where(t => t.Type == type);
        if (from.HasValue) q = q.Where(t => t.Date >= from.Value);
        if (to.HasValue) q = q.Where(t => t.Date <= to.Value);
        var total = await q.CountAsync();
        var items = await q.OrderByDescending(t => t.Date).Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();
        return (items, total);
    }

    public async Task<Transaction?> GetByIdAsync(Guid id)
        => await _db.Transactions.FindAsync(id);

    public async Task<Transaction> AddAsync(Transaction transaction)
    {
        _db.Transactions.Add(transaction);
        await _db.SaveChangesAsync();
        return transaction;
    }

    public async Task<Transaction?> UpdateAsync(Guid id, Transaction transaction)
    {
        var existing = await _db.Transactions.FindAsync(id);
        if (existing == null) return null;
        existing.Date = transaction.Date;
        existing.Type = transaction.Type;
        existing.ProductId = transaction.ProductId;
        existing.Quantity = transaction.Quantity;
        existing.UnitPrice = transaction.UnitPrice;
        existing.TotalPrice = transaction.TotalPrice;
        existing.Detail = transaction.Detail;
        await _db.SaveChangesAsync();
        return existing;
    }

    public async Task<Transaction?> DeleteAsync(Guid id)
    {
        var t = await _db.Transactions.FindAsync(id);
        if (t == null) return null;
        _db.Transactions.Remove(t);
        await _db.SaveChangesAsync();
        return t;
    }
}
