import type { HabitoDelDia } from './api/dias';

export type ResumenDelDia = {
	hechos: number;
	total: number;
	// Null si no hay hábitos semanales: no se habla de cuotas que no existen.
	cuotas: { cumplidas: number; total: number } | null;
};

/** El ritmo del día en dos números, sin porcentaje ni racha: informa, no juzga. */
export function resumenDelDia(habitos: HabitoDelDia[]): ResumenDelDia {
	const semanales = habitos.filter((habito) => habito.frecuencia.tipo === 'semanal');

	return {
		hechos: habitos.filter((habito) => habito.registro?.completado).length,
		total: habitos.length,
		// La cuota es un piso, no un tope: pasarse (4 / 3) sigue siendo cumplida.
		cuotas:
			semanales.length === 0
				? null
				: {
						cumplidas: semanales.filter((h) => h.semana.cumplidos >= h.semana.objetivo).length,
						total: semanales.length
					}
	};
}
