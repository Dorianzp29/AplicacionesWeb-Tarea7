using backend.Data;
using backend.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class FacturasController : ControllerBase {
  private readonly LoginDbContext _db;
  public FacturasController(LoginDbContext db) { _db = db; }

  [HttpGet] public async Task<IActionResult> GetAll() =>
    Ok(await _db.Facturas.AsNoTracking().Include(f=>f.Detalles)
       .OrderByDescending(f=>f.Id).ToListAsync());

  [HttpGet("{id:int}")] public async Task<IActionResult> GetById(int id) {
    var f = await _db.Facturas.AsNoTracking().Include(x=>x.Detalles)
      .SingleOrDefaultAsync(x=>x.Id==id);
    return f is null ? NotFound() : Ok(f);
  }

  [HttpPost] public async Task<IActionResult> Create([FromBody] Factura f) {
    _db.Add(f); await _db.SaveChangesAsync();
    return CreatedAtAction(nameof(GetById), new { id=f.Id }, f);
  }
}
