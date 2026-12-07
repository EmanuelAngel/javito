import { flushSync, mount } from 'svelte';
import { afterEach, describe, expect, it } from 'vitest';
import type { ArticuloDelCatalogo } from '$lib/api/articulos';
import '../../routes/layout.css';
import TarjetaDeArticulo from './tarjeta-de-articulo.svelte';

// HU-ART-04: la tarjeta es lo que ve el lector de cada artículo del catálogo, y tiene que mostrar
// los cinco datos de la historia —portada, título, resumen, categoría y fecha—. La portada es
// opcional (los artículos semilla no tienen), así que su ausencia también es una regla.
describe('tarjeta de artículo', () => {
	let contenedor: HTMLElement | null = null;

	afterEach(() => {
		document.body.innerHTML = '';
		contenedor = null;
	});

	const articulo: ArticuloDelCatalogo = {
		id: 3,
		categoriaId: 2,
		titulo: 'Tortilla de papa',
		resumen: 'La receta de la abuela, sin vueltas.',
		imagenPortadaUrl: null,
		fechaPublicacion: '2020-10-30',
		activo: true
	};

	/** El aaaa-mm-dd de hace N días, en el huso del navegador: el mismo día que ve quien mira. */
	function isoDeHace(dias: number): string {
		const hoy = new Date();
		const fecha = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - dias);
		const mes = String(fecha.getMonth() + 1).padStart(2, '0');
		const dia = String(fecha.getDate()).padStart(2, '0');

		return `${fecha.getFullYear()}-${mes}-${dia}`;
	}

	function montar(props: {
		articulo: ArticuloDelCatalogo;
		categoria: string;
		href?: string;
		destacada?: boolean;
	}) {
		contenedor = document.createElement('div');
		document.body.append(contenedor);

		mount(TarjetaDeArticulo, { target: contenedor, props: { href: '/articulos/3', ...props } });
		flushSync();

		return contenedor;
	}

	it('pone la categoría con su color arriba del título, y después el resumen', () => {
		const raiz = montar({ articulo, categoria: 'Cocina' });
		const texto = raiz.textContent?.replace(/\s+/g, ' ') ?? '';
		const categoria = raiz.querySelector('[data-slot="chip-categoria"]');
		const titulo = raiz.querySelector('h3');

		if (!categoria || !titulo) throw new Error('La tarjeta no tiene categoría o título.');

		expect(categoria.textContent?.trim()).toBe('Cocina');
		expect(titulo.textContent?.trim()).toBe('Tortilla de papa');
		expect(texto).toContain('La receta de la abuela, sin vueltas.');

		// La etiqueta de la categoría va antes que el título: es la jerarquía de la tarjeta.
		expect(categoria.compareDocumentPosition(titulo) & Node.DOCUMENT_POSITION_FOLLOWING).toBe(
			Node.DOCUMENT_POSITION_FOLLOWING
		);
	});

	it('la etiqueta de la categoría mide lo que su texto, no el ancho de la tarjeta', () => {
		const raiz = montar({ articulo, categoria: 'Cocina' });
		const categoria = raiz.querySelector<HTMLElement>('[data-slot="chip-categoria"]');
		const titulo = raiz.querySelector<HTMLElement>('h3');

		if (!categoria || !titulo) throw new Error('La tarjeta no tiene categoría o título.');

		// En una columna flex el hijo se estira por defecto: la píldora quedaba de lado a lado.
		expect(categoria.getBoundingClientRect().width).toBeLessThan(
			titulo.getBoundingClientRect().width / 2
		);
	});

	it('es un enlace al detalle que toma el título como nombre accesible (HU-ART-05)', () => {
		// La dirección la arma el catálogo, que es quien sabe en qué página y filtro está: así el
		// detalle puede ofrecer «Volver al catálogo» a ese mismo lugar.
		const raiz = montar({ articulo, categoria: 'Cocina', href: '/articulos/3?pagina=2' });
		const enlace = raiz.querySelector('a');
		const titulo = enlace?.querySelector('h3');

		expect(enlace?.getAttribute('href')).toBe('/articulos/3?pagina=2');
		expect(enlace?.getAttribute('aria-labelledby')).toBe(titulo?.id);
		expect(titulo?.id).toBeTruthy();
		expect(titulo?.textContent?.trim()).toBe('Tortilla de papa');
	});

	it('con portada muestra la imagen contra el origen de la WebAPI y la marca decorativa', () => {
		const raiz = montar({
			articulo: { ...articulo, imagenPortadaUrl: '/uploads/articulos/x.png' },
			categoria: 'Cocina'
		});

		const imagen = raiz.querySelector('img');

		expect(imagen?.getAttribute('src')).toBe('http://localhost:5256/uploads/articulos/x.png');
		// El nombre accesible de la tarjeta es el título: la portada no compite con él.
		expect(imagen?.getAttribute('alt')).toBe('');
	});

	it('sin portada no dibuja ni imagen ni reemplazo, y acentúa la tarjeta con el color de su categoría', () => {
		const raiz = montar({ articulo, categoria: 'Cocina' });
		const acento = raiz.querySelector('[data-slot="acento-de-categoria"]');

		expect(raiz.querySelector('img')).toBeNull();
		expect(raiz.querySelector('[role="img"]')).toBeNull();
		// Una categoría con acento propio, no un gris de reemplazo.
		expect(acento?.className).toContain('bg-accent-');
	});

	it('una fecha de los últimos 7 días se lee en palabras y conserva el aaaa-mm-dd en datetime', () => {
		const deHoy = montar({
			articulo: { ...articulo, fechaPublicacion: isoDeHace(0) },
			categoria: 'Cocina'
		});
		const tiempo = deHoy.querySelector('time');

		expect(tiempo?.textContent?.trim()).toBe('hoy');
		expect(tiempo?.getAttribute('datetime')).toBe(isoDeHace(0));

		document.body.innerHTML = '';

		const deHaceTres = montar({
			articulo: { ...articulo, fechaPublicacion: isoDeHace(3) },
			categoria: 'Cocina'
		});

		expect(deHaceTres.querySelector('time')?.textContent?.trim()).toBe('hace 3 días');
		expect(deHaceTres.querySelector('time')?.getAttribute('datetime')).toBe(isoDeHace(3));
	});

	it('una fecha más vieja se lee dd/mm/aaaa, con el mismo dd/mm/aaaa en el title', () => {
		const raiz = montar({ articulo, categoria: 'Cocina' });
		const tiempo = raiz.querySelector('time');

		expect(tiempo?.textContent?.trim()).toBe('30/10/2020');
		expect(tiempo?.getAttribute('title')).toBe('30/10/2020');
		expect(tiempo?.getAttribute('datetime')).toBe('2020-10-30');
	});

	it('la destacada muestra el resumen más largo que una tarjeta normal', () => {
		const normal = montar({ articulo, categoria: 'Cocina' });
		const resumenNormal = normal.querySelector('p')?.className;

		document.body.innerHTML = '';

		const destacada = montar({ articulo, categoria: 'Cocina', destacada: true });
		const resumenDestacado = destacada.querySelector('p')?.className;

		expect(resumenNormal).toContain('sm:line-clamp-3');
		expect(resumenDestacado).toContain('sm:line-clamp-6');
	});
});
