using System.Net.Http.Json;
using TransactionService.Domain.Ports;

namespace TransactionService.Infrastructure.Http;

public class ProductApiClient : IProductApiClient
{
    private readonly HttpClient _http;

    public ProductApiClient(HttpClient http)
    {
        _http = http;
    }

    public async Task<int?> GetStockAsync(Guid productId, CancellationToken ct = default)
    {
        var res = await _http.GetAsync($"api/products/{productId}/stock", ct);
        if (!res.IsSuccessStatusCode) return null;
        var wrapper = await res.Content.ReadFromJsonAsync<ProductServiceResponse<int>>(cancellationToken: ct);
        return wrapper?.Data;
    }

    public async Task<bool> AdjustStockAsync(Guid productId, int quantityDelta, CancellationToken ct = default)
    {
        var res = await _http.PostAsJsonAsync(
            $"api/products/{productId}/adjust-stock",
            new { QuantityDelta = quantityDelta },
            ct);
        return res.IsSuccessStatusCode;
    }
}
