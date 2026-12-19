import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { DetalleDelHistorial } from './api/historial';
import { ErrorDeApi } from './api/pedir';

const pedirDetalle = vi.hoisted(() => vi.fn());
const marcar = vi.hoisted(() => vi.fn());
const desmarcar = vi.hoisted(() => vi.fn());

vi.mock('./api/historial', () => ({ detalle: pedirDetalle }));
vi.mock('./api/dias', () => ({ marcar, desmarcar }));

import { estadoDelDetalle } from './historial-del-habito.svelte';

function unDetalle(parcial: Partial<DetalleDelHistorial> = {}): DetalleDelHistorial {
	return {
		habitoId: 15,
		habito: 'Leer',
		tipo: 'contador',
		activo: true,
		metaValor: 30,
		unidad: 'min',
		frecuencia: { tipo: 'diaria', veces: null },
		dias: 30,
		desde: '2026-11-11',
		hasta: '2026-12-10',
		cumplidos: 1,
		evaluables: 2,
		porcentaje: 50,
		cuadricula: [
			{ fecha: '2026-12-09', estado: 'vacio', valor: null, metaObjetivo: null },
			{ fecha: '2026-12-10', estado: 'cumplido', valor: 30, metaObjetivo: 30 }
		],
		...parcial
	};
}

describe('estado del detalle histórico', () => {
	beforeEach(() => {
		pedirDetalle.mockReset();
		marcar.mockReset();
		desmarcar.mockReset();
	});

	it('al guardar un día llama a marcar, refresca el detalle y conserva la selección (S3, S8)', async () => {
		const inicial = unDetalle();
		const actualizado = unDetalle({
			cumplidos: 2,
			porcentaje: 100,
			cuadricula: [
				{ fecha: '2026-12-09', estado: 'cumplido', valor: 30, metaObjetivo: 30 },
				{ fecha: '2026-12-10', estado: 'cumplido', valor: 30, metaObjetivo: 30 }
			]
		});
		pedirDetalle.mockResolvedValueOnce(inicial).mockResolvedValueOnce(actualizado);
		marcar.mockResolvedValueOnce({ valor: 30, metaObjetivo: 30, completado: true });

		const pantalla = estadoDelDetalle();
		await pantalla.cargar(15, 30, '2026-12-10');
		pantalla.seleccionarDia('2026-12-09');

		const ok = await pantalla.guardarDia('2026-12-09', 30);

		expect(ok).toBe(true);
		expect(marcar).toHaveBeenCalledWith(15, '2026-12-09', 30);
		expect(pedirDetalle).toHaveBeenLastCalledWith(15, 30, '2026-12-10');
		expect(pantalla.estado.detalle?.cumplidos).toBe(2);
		expect(pantalla.estado.detalle?.porcentaje).toBe(100);
		expect(pantalla.estado.diaSeleccionado).toBe('2026-12-09');
		expect(pantalla.estado.guardando).toBe(false);
		expect(pantalla.estado.errorDeEdicion).toBe('');
	});

	it('al quitar un registro llama a desmarcar, refresca el detalle y conserva la selección (S3, S8)', async () => {
		const inicial = unDetalle();
		const actualizado = unDetalle({
			cumplidos: 0,
			porcentaje: 0,
			cuadricula: [
				{ fecha: '2026-12-09', estado: 'vacio', valor: null, metaObjetivo: null },
				{ fecha: '2026-12-10', estado: 'vacio', valor: null, metaObjetivo: null }
			]
		});
		pedirDetalle.mockResolvedValueOnce(inicial).mockResolvedValueOnce(actualizado);
		desmarcar.mockResolvedValueOnce(undefined);

		const pantalla = estadoDelDetalle();
		await pantalla.cargar(15, 30, '2026-12-10');
		pantalla.seleccionarDia('2026-12-10');

		const ok = await pantalla.quitarDia('2026-12-10');

		expect(ok).toBe(true);
		expect(desmarcar).toHaveBeenCalledWith(15, '2026-12-10');
		expect(pedirDetalle).toHaveBeenLastCalledWith(15, 30, '2026-12-10');
		expect(pantalla.estado.detalle?.cumplidos).toBe(0);
		expect(pantalla.estado.diaSeleccionado).toBe('2026-12-10');
	});

	it('si la API rechaza al guardar expone el error y no borra el detalle', async () => {
		pedirDetalle.mockResolvedValueOnce(unDetalle());
		marcar.mockRejectedValueOnce(
			new ErrorDeApi(400, 'fecha_fuera_de_rango', 'Fecha fuera de rango')
		);

		const pantalla = estadoDelDetalle();
		await pantalla.cargar(15, 30, '2026-12-10');
		pantalla.seleccionarDia('2026-12-09');

		const ok = await pantalla.guardarDia('2026-12-09', 10);

		expect(ok).toBe(false);
		expect(pantalla.estado.errorDeEdicion).toBe('Fecha fuera de rango');
		expect(pantalla.estado.detalle).not.toBeNull();
		expect(pantalla.estado.guardando).toBe(false);
	});

	it('al cambiar de hábito o si el hábito está archivado limpia la selección', async () => {
		pedirDetalle
			.mockResolvedValueOnce(unDetalle({ habitoId: 15, activo: true }))
			.mockResolvedValueOnce(unDetalle({ habitoId: 20, activo: false }));

		const pantalla = estadoDelDetalle();
		await pantalla.cargar(15, 30, '2026-12-10');
		pantalla.seleccionarDia('2026-12-09');

		await pantalla.cargar(20, 30, '2026-12-10');

		expect(pantalla.estado.diaSeleccionado).toBeNull();
		expect(pantalla.estado.errorDeEdicion).toBe('');
	});
});
