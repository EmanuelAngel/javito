import { flushSync, mount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Categoria } from '$lib/api/categorias';
import FiltroDeCategorias, { MAXIMO_DE_PASTILLAS } from './filtro-de-categorias.svelte';

// El filtro del catálogo (HU-ART-04): las categorías son pocas y no se buscan ni se paginan
// (ux-brief.md), así que se eligen de un toque. La elección no vive acá —la pantalla la escribe en
// la URL—: el filtro sólo dice cuál está puesta y avisa la que se tocó.
describe('filtro de categorías del catálogo', () => {
	let contenedor: HTMLElement | null = null;

	afterEach(() => {
		document.body.innerHTML = '';
		contenedor = null;
	});

	function categorias(cantidad: number): Categoria[] {
		return Array.from({ length: cantidad }, (_, indice) => ({
			id: indice + 1,
			nombre: `Categoría ${indice + 1}`,
			descripcion: null,
			activo: true
		}));
	}

	function montar(props: {
		categorias: Categoria[];
		seleccionada: number | null;
		alElegir?: (categoriaId: number | null) => void;
	}) {
		contenedor = document.createElement('div');
		document.body.append(contenedor);

		mount(FiltroDeCategorias, {
			target: contenedor,
			props: { alElegir: () => {}, ...props }
		});
		flushSync();

		return contenedor;
	}

	function pastilla(raiz: HTMLElement, texto: string): HTMLButtonElement {
		const encontrada = [...raiz.querySelectorAll('button')].find(
			(candidato) => candidato.textContent?.trim() === texto
		);

		if (!encontrada) throw new Error(`No hay una pastilla «${texto}».`);

		return encontrada;
	}

	it('marca con aria-pressed la categoría elegida y sólo esa', () => {
		const raiz = montar({ categorias: categorias(3), seleccionada: 2 });

		expect(pastilla(raiz, 'Categoría 1').getAttribute('aria-pressed')).toBe('false');
		expect(pastilla(raiz, 'Categoría 2').getAttribute('aria-pressed')).toBe('true');
		expect(pastilla(raiz, 'Categoría 3').getAttribute('aria-pressed')).toBe('false');
		expect(pastilla(raiz, 'Todas').getAttribute('aria-pressed')).toBe('false');
	});

	it('tocar una pastilla pide esa categoría', () => {
		const alElegir = vi.fn();
		const raiz = montar({ categorias: categorias(3), seleccionada: null, alElegir });

		pastilla(raiz, 'Categoría 2').click();
		flushSync();

		expect(alElegir).toHaveBeenCalledExactlyOnceWith(2);
	});

	it('sin filtro «Todas» es la activa y tocarla limpia el filtro', () => {
		const alElegir = vi.fn();
		const sinFiltro = montar({ categorias: categorias(3), seleccionada: null, alElegir });

		expect(pastilla(sinFiltro, 'Todas').getAttribute('aria-pressed')).toBe('true');

		document.body.innerHTML = '';

		const filtrado = montar({ categorias: categorias(3), seleccionada: 3, alElegir });

		expect(pastilla(filtrado, 'Todas').getAttribute('aria-pressed')).toBe('false');

		pastilla(filtrado, 'Todas').click();
		flushSync();

		expect(alElegir).toHaveBeenCalledExactlyOnceWith(null);
	});

	it('con más de 8 categorías vuelve el desplegable nativo y no hay pastillas', () => {
		const alElegir = vi.fn();
		const raiz = montar({
			categorias: categorias(MAXIMO_DE_PASTILLAS + 1),
			seleccionada: null,
			alElegir
		});

		const desplegable = raiz.querySelector('select');

		expect(desplegable).not.toBeNull();
		expect(raiz.querySelectorAll('button')).toHaveLength(0);
		expect(desplegable?.options).toHaveLength(MAXIMO_DE_PASTILLAS + 2);

		desplegable!.value = '3';
		desplegable!.dispatchEvent(new Event('change', { bubbles: true }));
		flushSync();

		expect(alElegir).toHaveBeenCalledExactlyOnceWith(3);
	});

	it('con 8 categorías o menos no hay desplegable', () => {
		const raiz = montar({ categorias: categorias(MAXIMO_DE_PASTILLAS), seleccionada: null });

		expect(raiz.querySelector('select')).toBeNull();
		expect(raiz.querySelectorAll('button')).toHaveLength(MAXIMO_DE_PASTILLAS + 1);
	});
});
