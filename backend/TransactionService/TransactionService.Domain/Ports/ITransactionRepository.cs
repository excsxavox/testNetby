using TransactionService.Domain.Entities;

namespace TransactionService.Domain.Ports;

public interface ITransactionRepository
{
    Task<(List<Transaction> Items, int Total)> GetAllAsync(Guid? productId, string? type, DateTime? from, DateTime? to, int page, int pageSize);
    Task<Transaction?> GetByIdAsync(Guid id);
    Task<Transaction> AddAsync(Transaction transaction);
    Task<Transaction?> UpdateAsync(Guid id, Transaction transaction);
    Task<Transaction?> DeleteAsync(Guid id);
}
