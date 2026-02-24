using TransactionService.Domain.Entities;

namespace TransactionService.Application;

public interface ITransactionAppService
{
    Task<PagedTransactions> GetAllAsync(Guid? productId, string? type, DateTime? from, DateTime? to, int page, int pageSize);
    Task<Transaction?> GetByIdAsync(Guid id);
    Task<CreateOrUpdateResult> CreateAsync(Transaction transaction);
    Task<CreateOrUpdateResult> UpdateAsync(Guid id, Transaction transaction);
    Task<bool> DeleteAsync(Guid id);
}

public class PagedTransactions
{
    public List<Transaction> Items { get; set; } = new();
    public int Total { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
}

public class CreateOrUpdateResult
{
    public Transaction? Value { get; set; }
    public string? ErrorMessage { get; set; }
}
