using Microsoft.AspNetCore.Mvc;
using TransactionService.Api.Models;
using TransactionService.Application;
using TransactionService.Domain.Entities;

namespace TransactionService.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TransactionsController : ControllerBase
{
    private readonly ITransactionAppService _transactionAppService;

    public TransactionsController(ITransactionAppService transactionAppService)
    {
        _transactionAppService = transactionAppService;
    }

    /// <summary>Obtiene el listado paginado de transacciones, con filtros opcionales por producto, tipo y rango de fechas.</summary>
    [HttpGet]
    public async Task<ActionResult<ApiResponse<PagedTransactions>>> Get(
        [FromQuery] Guid? productId,
        [FromQuery] string? type,
        [FromQuery] DateTime? from,
        [FromQuery] DateTime? to,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10)
    {
        var result = await _transactionAppService.GetAllAsync(productId, type, from, to, page, pageSize);
        return Ok(ApiResponse.Ok(result, "Listado de transacciones"));
    }

    /// <summary>Obtiene una transacción por su ID.</summary>
    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ApiResponse<Transaction>>> GetById(Guid id)
    {
        var t = await _transactionAppService.GetByIdAsync(id);
        if (t == null) return NotFound(ApiResponse.Fail("Transacción no encontrada"));
        return Ok(ApiResponse.Ok(t, "Transacción obtenida"));
    }

    /// <summary>Crea una nueva transacción (Compra o Venta). Valida stock en ventas y ajusta el stock del producto.</summary>
    [HttpPost]
    public async Task<ActionResult<ApiResponse<Transaction>>> Create([FromBody] Transaction transaction)
    {
        var result = await _transactionAppService.CreateAsync(transaction);
        if (result.Value == null && result.ErrorMessage == null) return BadRequest(ApiResponse.Fail("Error al crear la transacción."));
        if (result.Value == null) return BadRequest(ApiResponse.Fail(result.ErrorMessage ?? "Error al crear la transacción.", new[] { result.ErrorMessage! }));
        return CreatedAtAction(nameof(GetById), new { id = result.Value.Id }, ApiResponse.Ok(result.Value, "Transacción creada"));
    }

    /// <summary>Actualiza una transacción existente por su ID. En ventas valida stock disponible.</summary>
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ApiResponse<Transaction>>> Update(Guid id, [FromBody] Transaction transaction)
    {
        var result = await _transactionAppService.UpdateAsync(id, transaction);
        if (result.Value == null && result.ErrorMessage == null) return NotFound(ApiResponse.Fail("Transacción no encontrada"));
        if (result.Value == null) return BadRequest(ApiResponse.Fail(result.ErrorMessage ?? "Error al actualizar.", new[] { result.ErrorMessage! }));
        return Ok(ApiResponse.Ok(result.Value, "Transacción actualizada"));
    }

    /// <summary>Elimina una transacción por su ID y revierte el ajuste de stock del producto.</summary>
    [HttpDelete("{id:guid}")]
    public async Task<ActionResult<ApiResponse<object>>> Delete(Guid id)
    {
        if (!await _transactionAppService.DeleteAsync(id)) return NotFound(ApiResponse.Fail("Transacción no encontrada"));
        return Ok(ApiResponse.Ok<object>(new { }, "Transacción eliminada"));
    }
}
