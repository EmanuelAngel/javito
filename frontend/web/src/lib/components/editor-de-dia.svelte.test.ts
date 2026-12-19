import { flushSync, mount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { TipoDeHabito } from '$lib/api/habitos';
import type { DiaDelHistorial } from '$lib/api/historial';
import EditorDeDia from './editor-de-dia.svelte';

describe('editor de día', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	function montar(opciones: {
		activo?: boolean;
		tipo?: TipoDeHabito;
		metaValor?: number;
		unidad?: string | null;
		celda?: DiaDelHistorial | null;
		guardando?: boolean;
		error?: string;
		onGuardar?: (fecha: string, valor: number) => void;
		onQuitar?: (fecha: string) => void;
		onCerrar?: () => void;
	}) {
		const contenedor = document.createElement('div');
		document.body.append(contenedor);

		mount(EditorDeDia, {
			target: contenedor,
			props: {
				activo: opciones.activo ?? true,
				tipo: opciones.tipo ?? 'si_no',
				metaValor: opciones.metaValor ?? 1,
				unidad: opciones.unidad ?? null,
				celda: opciones.celda ?? null,
				guardando: opciones.guardando ?? false,
				error: opciones.error ?? '',
				onGuardar: opciones.onGuardar ?? vi.fn(),
				onQuitar: opciones.onQuitar ?? vi.fn(),
				onCerrar: opciones.onCerrar ?? vi.fn()
			}
		});
		flushSync();

		return contenedor;
	}

	function botonPorTexto(raiz: HTMLElement, texto: string): HTMLButtonElement | undefined {
		return [...raiz.querySelectorAll<HTMLButtonElement>('button')].find((b) =>
			b.textContent?.includes(texto)
		);
	}

	it('cuando el hábito está archivado muestra el aviso discreto y no abre controles (S6)', () => {
		const raiz = montar({
			activo: false,
			celda: { fecha: '2026-12-10', estado: 'cumplido', valor: 1, metaObjetivo: 1 }
		});

		expect(raiz.textContent).toContain('archivado');
		expect(raiz.textContent).toContain('solo lectura');
		expect(botonPorTexto(raiz, 'Guardar')).toBeUndefined();
		expect(botonPorTexto(raiz, 'Desmarcar')).toBeUndefined();
	});

	it('cuando el hábito está activo y no hay día elegido muestra la línea guía (S8)', () => {
		const raiz = montar({ activo: true, celda: null });

		expect(raiz.textContent).toContain('Tocá un día de los últimos 7 para corregirlo');
	});

	it('en sí/no sin registro ofrece marcar con valor 1 (S8)', () => {
		const onGuardar = vi.fn();
		const raiz = montar({
			tipo: 'si_no',
			celda: { fecha: '2026-12-09', estado: 'vacio', valor: null, metaObjetivo: null },
			onGuardar
		});

		botonPorTexto(raiz, 'Marcar')?.click();
		flushSync();

		expect(onGuardar).toHaveBeenCalledWith('2026-12-09', 1);
	});

	it('en abstinencia con registro ofrece desmarcar (S8)', () => {
		const onQuitar = vi.fn();
		const raiz = montar({
			tipo: 'abstinencia',
			celda: { fecha: '2026-12-09', estado: 'cumplido', valor: 1, metaObjetivo: 1 },
			onQuitar
		});

		botonPorTexto(raiz, 'Desmarcar')?.click();
		flushSync();

		expect(onQuitar).toHaveBeenCalledWith('2026-12-09');
	});

	it('en contador ajusta localmente sin disparar al tocar +/− y guarda recién al pulsar Guardar (S8)', () => {
		const onGuardar = vi.fn();
		const raiz = montar({
			tipo: 'contador',
			metaValor: 10,
			unidad: 'vasos',
			celda: { fecha: '2026-12-09', estado: 'vacio', valor: 3, metaObjetivo: 6 },
			onGuardar
		});

		// Muestra la meta congelada del día (6), no la actual (10).
		expect(raiz.textContent).toContain('6 vasos');

		const sumar = raiz.querySelector<HTMLButtonElement>('button[aria-label="Sumar"]');
		const restar = raiz.querySelector<HTMLButtonElement>('button[aria-label="Restar"]');

		sumar?.click();
		sumar?.click();
		restar?.click();
		flushSync();

		expect(onGuardar).not.toHaveBeenCalled();

		botonPorTexto(raiz, 'Guardar')?.click();
		flushSync();

		expect(onGuardar).toHaveBeenCalledWith('2026-12-09', 4);
	});

	it('en contador solo muestra Quitar registro cuando el día ya tiene registro (S8)', () => {
		const onQuitar = vi.fn();
		const sinRegistro = montar({
			tipo: 'contador',
			metaValor: 8,
			unidad: 'vasos',
			celda: { fecha: '2026-12-09', estado: 'vacio', valor: null, metaObjetivo: null },
			onQuitar
		});

		expect(botonPorTexto(sinRegistro, 'Quitar registro')).toBeUndefined();
		expect(sinRegistro.textContent).toContain('8 vasos');

		document.body.innerHTML = '';

		const conRegistro = montar({
			tipo: 'contador',
			metaValor: 8,
			unidad: 'vasos',
			celda: { fecha: '2026-12-09', estado: 'cumplido', valor: 8, metaObjetivo: 8 },
			onQuitar
		});

		botonPorTexto(conRegistro, 'Quitar registro')?.click();
		flushSync();

		expect(onQuitar).toHaveBeenCalledWith('2026-12-09');
	});

	it('muestra el error de API cuando ocurre un fallo al guardar o quitar', () => {
		const raiz = montar({
			tipo: 'si_no',
			celda: { fecha: '2026-12-09', estado: 'vacio', valor: null, metaObjetivo: null },
			error: 'No se pudo guardar el día.'
		});

		expect(raiz.querySelector('[role="alert"]')?.textContent).toContain(
			'No se pudo guardar el día.'
		);
	});
});
