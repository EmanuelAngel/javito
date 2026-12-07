import { flushSync, mount } from 'svelte';
import { afterEach, describe, expect, it } from 'vitest';
import type { Habito } from '$lib/api/habitos';
import HabitosLista from './habitos-lista.svelte';

// La lista de hábitos de /habitos: además de Editar y Archivar, cada fila — activa o archivada —
// abre el detalle histórico del hábito (HU-HAB-04, HU-HIS-02).
describe('habitos lista', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	function habito(id: number, titulo: string): Habito {
		return {
			id,
			titulo,
			descripcion: null,
			categoriaId: null,
			tipo: 'si_no',
			meta: null,
			unidad: null,
			frecuencia: { tipo: 'diaria', veces: null },
			activo: true
		};
	}

	function montar(activos: Habito[], archivados: Habito[]) {
		const contenedor = document.createElement('div');
		document.body.append(contenedor);

		mount(HabitosLista, {
			target: contenedor,
			props: {
				activos,
				archivados,
				categorias: [],
				alEditar: () => {},
				alArchivar: () => {},
				alReactivar: () => {},
				idCambiandoActivo: null,
				error: ''
			}
		});
		flushSync();

		return contenedor;
	}

	function enlaceDeHistorial(raiz: HTMLElement, titulo: string) {
		return raiz.querySelector<HTMLAnchorElement>(`a[aria-label="Historial de ${titulo}"]`);
	}

	it('cada hábito activo tiene un enlace al detalle histórico, con href resuelto por id', () => {
		const raiz = montar([habito(7, 'Caminar al aire libre')], []);
		const enlace = enlaceDeHistorial(raiz, 'Caminar al aire libre');

		expect(enlace?.getAttribute('href')).toContain('/historial/7');
	});

	it('un hábito archivado también abre su historial: archivar no borra el pasado', () => {
		const archivado = { ...habito(9, 'Leer antes de dormir'), activo: false };
		const raiz = montar([], [archivado]);

		expect(enlaceDeHistorial(raiz, 'Leer antes de dormir')).not.toBeNull();
	});

	it('el enlace lleva texto visible, no depende del ícono', () => {
		const raiz = montar([habito(7, 'Caminar al aire libre')], []);
		const enlace = enlaceDeHistorial(raiz, 'Caminar al aire libre');

		expect(enlace?.textContent?.trim()).toBe('Historial');
	});

	// Los tres controles de la fila comparten la altura del Button size="sm" (h-7): un enlace a
	// mano con otra altura se ve gordo al lado de Editar y Archivar.
	it('el enlace mide lo mismo que los botones de la fila', () => {
		const raiz = montar([habito(7, 'Caminar al aire libre')], []);
		const enlace = enlaceDeHistorial(raiz, 'Caminar al aire libre');
		const editar = raiz.querySelector('[data-slot="button"]');

		expect(enlace?.className).toContain('h-7');
		expect(editar?.className).toContain('h-7');
	});
});
