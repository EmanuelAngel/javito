import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it } from 'vitest';
import type { ArticuloDelCatalogo, Pagina } from '$lib/api/articulos';
import '../../routes/layout.css';
import GrillaDeArticulos from './grilla-de-articulos.svelte';

// HU-ART-04: al cambiar de página o de filtro la lista anterior queda mientras llega la nueva. Ese
// aviso de carga no puede empujar las tarjetas: la grilla tiene que quedarse donde estaba.
describe('grilla de artículos', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	const articulo: ArticuloDelCatalogo = {
		id: 3,
		categoriaId: 2,
		titulo: 'Tortilla de papa',
		resumen: 'La receta de la abuela, sin vueltas.',
		imagenPortadaUrl: null,
		fechaPublicacion: '2026-10-30',
		activo: true
	};

	const actual: Pagina<ArticuloDelCatalogo> = {
		elementos: [articulo, { ...articulo, id: 4 }],
		pagina: 1,
		tamanioDePagina: 6,
		totalDeRegistros: 2,
		totalDePaginas: 1
	};

	function montar(cargando: boolean) {
		const contenedor = document.createElement('div');
		document.body.append(contenedor);

		const componente = mount(GrillaDeArticulos, {
			target: contenedor,
			props: {
				actual,
				cargando,
				destacarElPrimero: false,
				categoriaDe: () => 'Cocina',
				detalleDe: (id: number) => `/articulos/${id}`,
				alCambiarDePagina: () => {}
			}
		});
		flushSync();

		const lista = contenedor.querySelector('ul');

		if (!lista) throw new Error('La grilla no tiene lista.');

		return { contenedor, componente, arriba: lista.getBoundingClientRect().top };
	}

	it('mientras carga, las tarjetas no se corren de lugar', () => {
		const quieta = montar(false);
		const arribaQuieta = quieta.arriba;
		unmount(quieta.componente);
		document.body.innerHTML = '';

		expect(montar(true).arriba).toBe(arribaQuieta);
	});

	it('mientras carga, avisa a los lectores de pantalla', () => {
		const { contenedor } = montar(true);
		const aviso = contenedor.querySelector('[role="status"]');

		expect(aviso?.textContent).toContain('Cargando artículos');
	});
});
