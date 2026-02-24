using System.Diagnostics;

namespace TransactionService.Api.Models;

public class ApiResponse<T>
{
    public bool Success { get; set; }
    public string Message { get; set; } = string.Empty;
    public T? Data { get; set; }
    public List<string> Errors { get; set; } = new();
    public ApiMeta Meta { get; set; } = new();
}

public class ApiMeta
{
    public string Timestamp { get; set; } = DateTime.UtcNow.ToString("o");
    public string TraceId { get; set; } = Activity.Current?.Id ?? Guid.NewGuid().ToString();
}

public static class ApiResponse
{
    public static ApiResponse<T> Ok<T>(T data, string message = "Operación exitosa")
        => new() { Success = true, Message = message, Data = data, Meta = new ApiMeta() };

    public static ApiResponse<object> Fail(string message, IList<string>? errors = null)
        => new() { Success = false, Message = message, Data = null, Errors = errors?.ToList() ?? new List<string>(), Meta = new ApiMeta() };
}
