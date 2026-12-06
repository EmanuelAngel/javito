import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const estaticos = new URL('../../static/', import.meta.url);
const manifest = JSON.parse(readFileSync(new URL('manifest.webmanifest', estaticos), 'utf8'));

/** Ancho y alto de un PNG: viven en el chunk IHDR, en los bytes 16 a 23. */
function tamanioDePng(ruta: string): string {
	const png = readFileSync(new URL(`.${ruta}`, estaticos));
	return `${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`;
}

describe('manifest de la PWA', () => {
	it('se instala en el celular y abre /hoy a pantalla completa con íconos de 192 y 512 que existen', () => {
		// Chrome sólo ofrece "Instalar app" con nombre, start_url, display standalone y estos dos
		// tamaños; un ícono que falta o mide otra cosa lo deja como un simple acceso directo.
		expect(manifest.name).toBe('Javito');
		expect(manifest.start_url).toBe('/hoy');
		expect(manifest.display).toBe('standalone');

		for (const icono of manifest.icons) {
			expect(existsSync(new URL(`.${icono.src}`, estaticos)), icono.src).toBe(true);
			expect(tamanioDePng(icono.src), icono.src).toBe(icono.sizes);
		}
		const tamanios = manifest.icons.map((icono: { sizes: string }) => icono.sizes);
		expect(tamanios).toContain('192x192');
		expect(tamanios).toContain('512x512');
	});
});
