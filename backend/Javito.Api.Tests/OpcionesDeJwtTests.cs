using Javito.Api.Seguridad;
using Javito.Api.Tests.Infraestructura;
using Microsoft.Extensions.Configuration;

namespace Javito.Api.Tests;

/// <summary>
/// El default de vigencia es una regla: si nadie configura <c>HorasDeVigencia</c>, la sesión dura 24 h.
/// </summary>
public class OpcionesDeJwtTests
{
    [Fact]
    public void SinHorasDeVigenciaConfiguradas_DevuelveElDefault()
    {
        var configuracion = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["Jwt:Clave"] = FabricaDeApi.ClaveDeJwtDePruebas,
            })
            .Build();

        var opciones = OpcionesDeJwt.Desde(configuracion);

        Assert.Equal(OpcionesDeJwt.HorasPorDefecto, opciones.HorasDeVigencia);
        Assert.Equal(24, opciones.HorasDeVigencia);
    }
}
