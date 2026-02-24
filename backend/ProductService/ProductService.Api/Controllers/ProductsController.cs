using Microsoft.AspNetCore.Mvc;
using ProductService.Api.Models;
using ProductService.Application;
using ProductService.Domain.Entities;

namespace ProductService.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    private readonly IProductAppService _productAppService;

    public ProductsController(IProductAppService productAppService)
    {
        _productAppService = productAppService;
    }

    /// <summary>Obtiene el listado paginado de productos, con filtros opcionales por categoría, nombre y fecha de creación.</summary>
    [HttpGet]
    public async Task<ActionResult<ApiResponse<PagedResult<Product>>>> Get(
        [FromQuery] string? category,
        [FromQuery] string? name,
        [FromQuery] DateTime? createdFrom,
        [FromQuery] DateTime? createdTo,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10)
    {
        var (list, total) = await _productAppService.GetAllAsync(category, name, createdFrom, createdTo, page, pageSize);
        var data = new PagedResult<Product> { Items = list, Total = total, Page = page, PageSize = pageSize };
        return Ok(ApiResponse.Ok(data, "Listado de productos"));
    }

    /// <summary>Obtiene un producto por su ID.</summary>
    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ApiResponse<Product>>> GetById(Guid id)
    {
        var p = await _productAppService.GetByIdAsync(id);
        if (p == null) return NotFound(ApiResponse.Fail("Producto no encontrado"));
        return Ok(ApiResponse.Ok(p, "Producto obtenido"));
    }

    /// <summary>Obtiene el stock actual de un producto por su ID.</summary>
    [HttpGet("{id:guid}/stock")]
    public async Task<ActionResult<ApiResponse<int>>> GetStock(Guid id)
    {
        var stock = await _productAppService.GetStockAsync(id);
        if (stock == null) return NotFound(ApiResponse.Fail("Producto no encontrado"));
        return Ok(ApiResponse.Ok(stock.Value, "Stock obtenido"));
    }

    /// <summary>Crea un nuevo producto.</summary>
    [HttpPost]
    public async Task<ActionResult<ApiResponse<Product>>> Create([FromBody] Product product)
    {
        var created = await _productAppService.CreateAsync(product);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, ApiResponse.Ok(created, "Producto creado"));
    }

    /// <summary>Actualiza un producto existente por su ID.</summary>
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ApiResponse<Product>>> Update(Guid id, [FromBody] Product product)
    {
        var updated = await _productAppService.UpdateAsync(id, product);
        if (updated == null) return NotFound(ApiResponse.Fail("Producto no encontrado"));
        return Ok(ApiResponse.Ok(updated, "Producto actualizado"));
    }

    /// <summary>Elimina un producto por su ID.</summary>
    [HttpDelete("{id:guid}")]
    public async Task<ActionResult<ApiResponse<object>>> Delete(Guid id)
    {
        if (!await _productAppService.DeleteAsync(id)) return NotFound(ApiResponse.Fail("Producto no encontrado"));
        return Ok(ApiResponse.Ok<object>(new { }, "Producto eliminado"));
    }

    /// <summary>Ajusta el stock de un producto (incremento o decremento). Usado internamente por TransactionService.</summary>
    [HttpPost("{id:guid}/adjust-stock")]
    public async Task<ActionResult<ApiResponse<object>>> AdjustStock(Guid id, [FromBody] AdjustStockRequest request)
    {
        var ok = await _productAppService.AdjustStockAsync(id, request.QuantityDelta);
        if (!ok) return BadRequest(ApiResponse.Fail("No se pudo ajustar el stock (producto no encontrado o stock insuficiente)."));
        return Ok(ApiResponse.Ok<object>(new { }, "Stock ajustado"));
    }
}

public class PagedResult<T>
{
    public List<T> Items { get; set; } = new();
    public int Total { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
}

public class AdjustStockRequest
{
    public int QuantityDelta { get; set; }
}
