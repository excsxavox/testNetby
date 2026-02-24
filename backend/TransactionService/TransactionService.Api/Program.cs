using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using TransactionService.Application;
using TransactionService.Domain.Ports;
using TransactionService.Infrastructure.Http;
using TransactionService.Infrastructure.Persistence;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers().AddJsonOptions(o =>
{
    o.JsonSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase;
});
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new() { Title = "TransactionService API", Version = "v1" });
    var xmlFile = $"{System.Reflection.Assembly.GetExecutingAssembly().GetName().Name}.xml";
    var xmlPath = Path.Combine(AppContext.BaseDirectory, xmlFile);
    if (File.Exists(xmlPath)) c.IncludeXmlComments(xmlPath);
});

var useSqlite = builder.Configuration.GetValue<bool>("UseSQLite");
var conn = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? (useSqlite ? "Data Source=transactionservice.db" : "Server=localhost;Database=InventoryDB;Trusted_Connection=True;TrustServerCertificate=True;");
builder.Services.AddDbContext<TransactionDbContext>(o =>
{
    if (useSqlite) o.UseSqlite(conn); else o.UseSqlServer(conn);
});

var productServiceUrl = builder.Configuration["ProductService:BaseUrl"] ?? "https://localhost:7001";
builder.Services.AddHttpClient<IProductApiClient, ProductApiClient>(c =>
{
    c.BaseAddress = new Uri(productServiceUrl.TrimEnd('/') + "/");
});

builder.Services.AddScoped<ITransactionRepository, TransactionRepository>();
builder.Services.AddScoped<ITransactionAppService, TransactionAppService>();

builder.Services.AddCors(o =>
{
    o.AddDefaultPolicy(p => p.AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader());
});

var app = builder.Build();
app.UseCors();
app.UseSwagger();
app.UseSwaggerUI();
app.MapControllers();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<TransactionDbContext>();
    try
    {
        await db.Database.MigrateAsync();
    }
    catch (Exception ex)
    {
        var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
        logger.LogWarning(ex, "No se pudo conectar a la base de datos. La API iniciará igual.");
    }
}

app.Run();
