import { describe, expect, it } from 'vitest';
import type { HabitoDelDia } from './api/dias';
import { resumenDelDia } from './resumen-del-dia';

function habito(opciones: {
	hecho?: boolean;
	semanal?: { cumplidos: number; objetivo: number };
}): HabitoDelDia {
	const semanal = opciones.semanal;
	return {
		id: 1,
		titulo: 'Hábito',
		categoria: null,
		tipo: 'si_no',
		meta: null,
		unidad: null,
		frecuencia: semanal
			? { tipo: 'semanal', veces: semanal.objetivo }
			: { tipo: 'diaria', veces: null },
		semana: { cumplidos: semanal?.cumplidos ?? 0, objetivo: semanal?.objetivo ?? 7, dias: [] },
		registro: opciones.hecho ? { valor: 1, completado: true } : null
	};
}

describe('resumenDelDia', () => {
	it('cuenta los hábitos hechos hoy sobre el total y no habla de cuotas si no hay semanales', () => {
		const resumen = resumenDelDia([habito({ hecho: true }), habito({}), habito({})]);

		expect(resumen).toEqual({ hechos: 1, total: 3, cuotas: null });
	});

	it('cuenta cuántas cuotas semanales están cumplidas, y pasarse sigue siendo cumplida', () => {
		const resumen = resumenDelDia([
			habito({ semanal: { cumplidos: 3, objetivo: 3 } }),
			habito({ semanal: { cumplidos: 4, objetivo: 3 } }),
			habito({ semanal: { cumplidos: 0, objetivo: 2 } })
		]);

		expect(resumen.cuotas).toEqual({ cumplidas: 2, total: 3 });
	});

	it('sin hábitos devuelve cero de cero', () => {
		expect(resumenDelDia([])).toEqual({ hechos: 0, total: 0, cuotas: null });
	});
});
