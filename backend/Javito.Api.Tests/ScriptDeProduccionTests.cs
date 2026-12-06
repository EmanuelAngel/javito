using System.Text.RegularExpressions;

namespace Javito.Api.Tests;

public sealed class ScriptDeProduccionTests
{
    [Fact]
    public void El_script_de_produccion_copia_la_estructura_sin_borrar_ni_sembrar_cuentas()
    {
        var desarrollo = Leer("database.sql");
        var produccion = Leer(Path.Combine("deploy", "produccion.sql"));

        Assert.Equal(Tablas(desarrollo), Tablas(produccion));
        Assert.DoesNotContain("DROP ", produccion, StringComparison.OrdinalIgnoreCase);
        Assert.Equal(
            ["categoria"],
            Regex.Matches(produccion, @"INSERT INTO (\w+)").Select(m => m.Groups[1].Value));
    }

    private static string[] Tablas(string script) =>
        Regex.Matches(script, @"CREATE TABLE .*?\n\);", RegexOptions.Singleline)
            .Select(m => m.Value)
            .ToArray();

    private static string Leer(string relativa)
    {
        var directorio = new DirectoryInfo(AppContext.BaseDirectory);

        while (directorio is not null && !File.Exists(Path.Combine(directorio.FullName, "database.sql")))
        {
            directorio = directorio.Parent;
        }

        Assert.NotNull(directorio);
        return File.ReadAllText(Path.Combine(directorio.FullName, relativa)).ReplaceLineEndings("\n");
    }
}
