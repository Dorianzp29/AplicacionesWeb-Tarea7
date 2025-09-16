using System.Text.Json.Serialization;
namespace backend.Models;
public class Factura {
  public int Id { get; set; }
  public string Numero { get; set; } = "";
  public DateTime Fecha { get; set; } = DateTime.UtcNow;
  public string FormaPago { get; set; } = "";
  public string ClienteNombre { get; set; } = "";
  public string ClienteIdentificacion { get; set; } = "";
  public decimal IvaPct { get; set; } = 0.12m;
  public ICollection<FacturaDetalle> Detalles { get; set; } = new List<FacturaDetalle>();
}
public class FacturaDetalle {
  public int Id { get; set; }
  public int FacturaId { get; set; }
  [JsonIgnore]
  public Factura? Factura { get; set; }
  public string Descripcion { get; set; } = "";
  public int Cantidad { get; set; }
  public decimal PrecioUnitario { get; set; }
  public decimal? Descuento { get; set; }
}
