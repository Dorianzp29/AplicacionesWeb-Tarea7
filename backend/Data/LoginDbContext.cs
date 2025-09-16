using backend.Models;
using Microsoft.EntityFrameworkCore;

namespace backend.Data;
public class LoginDbContext : DbContext {
  public LoginDbContext(DbContextOptions<LoginDbContext> opt) : base(opt) { }

  public DbSet<Usuarios> Usuarios => Set<Usuarios>();
  public DbSet<Factura> Facturas => Set<Factura>();
  public DbSet<FacturaDetalle> FacturaDetalles => Set<FacturaDetalle>();

  protected override void OnModelCreating(ModelBuilder mb) {
    mb.Entity<Usuarios>(e => {
      e.Property(x => x.Nombre).HasMaxLength(80).IsRequired();
      e.Property(x => x.Apellido).HasMaxLength(80).IsRequired();
      e.Property(x => x.Email).HasMaxLength(120).IsRequired();
      e.HasIndex(x => x.Email).IsUnique();
    });
    mb.Entity<Factura>(e => {
      e.Property(x => x.Numero).HasMaxLength(30).IsRequired();
      e.HasMany(x => x.Detalles).WithOne(d => d.Factura!)
        .HasForeignKey(d => d.FacturaId).OnDelete(DeleteBehavior.Cascade);
    });
  }
}
