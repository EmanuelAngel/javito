import { describe, expect, it } from 'vitest';
import type {
	DetalleDelHistorial,
	DiaDelHistorial,
	EstadoDelDiaDelHistorial
} from './api/historial';
import { cuadriculaDeDias, totalesDelDetalle } from './cuadricula';

// #83, S7 y S8: la cuadrícula del detalle y sus totales. Se prueban sin montar la pantalla, igual
// que la fila del historial, para que el texto que se lee quede fijado acá.

function unDia(
	estado: EstadoDelDiaDelHistorial,
	fecha = '2001-06-04',
	valor: number | null = null,
	metaObjetivo: number | null = null
): DiaDelHistorial {
	return { fecha, estado, valor, metaObjetivo };
}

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
		desde: '2001-06-01',
		hasta: '2001-06-30',
		cumplidos: 12,
		evaluables: 30,
		porcentaje: 40.0,
		cuadricula: [unDia('cumplido')],
		...parcial
	};
}

describe('la cuadrícula del detalle', () => {
	it('distingue los tres estados sin depender del color (S8)', () => {
		const [cumplido] = cuadriculaDeDias([unDia('cumplido')]);
		const [vacio] = cuadriculaDeDias([unDia('vacio')]);
		const [neutro] = cuadriculaDeDias([unDia('neutro')]);

		// Las tres marcas son distintas entre sí: la celda no se apoya en el color.
		expect(new Set([cumplido.marca, vacio.marca, neutro.marca]).size).toBe(3);

		// Y la etiqueta dice el estado y la fecha en español, así lo lee el lector de pantalla.
		expect(cumplido.etiqueta).toBe('lunes 4 de junio: cumplido');
		expect(vacio.etiqueta).toBe('lunes 4 de junio: vacío');
		expect(neutro.etiqueta).toBe('lunes 4 de junio: neutro');
	});

	it('arma una celda por día, en el orden en que llegaron', () => {
		const celdas = cuadriculaDeDias([
			unDia('cumplido', '2001-06-01'),
			unDia('vacio', '2001-06-02'),
			unDia('neutro', '2001-06-03')
		]);

		expect(celdas.map((celda) => celda.fecha)).toEqual(['2001-06-01', '2001-06-02', '2001-06-03']);
		expect(celdas.map((celda) => celda.estado)).toEqual(['cumplido', 'vacio', 'neutro']);
	});

	it('marca como editables los últimos 7 días incluyendo neutro (S1, S6)', () => {
		const hoy = '2001-06-10';
		const dias = [
			unDia('vacio', '2001-06-03'), // hoy - 7: fuera de ventana
			unDia('neutro', '2001-06-04'), // hoy - 6: editable incluso si es neutro
			unDia('cumplido', '2001-06-10'), // hoy: editable
			unDia('vacio', '2001-06-11') // futuro: no editable
		];

		const celdas = cuadriculaDeDias(dias, { hoy, activo: true });

		expect(celdas.map((c) => c.editable)).toEqual([false, true, true, false]);
	});

	it('cuando el hábito está archivado toda la cuadrícula es de solo lectura (S6)', () => {
		const celdas = cuadriculaDeDias([unDia('cumplido', '2001-06-10')], {
			hoy: '2001-06-10',
			activo: false
		});

		expect(celdas[0].editable).toBe(false);
		expect(celdas[0].tooltip).toContain('Solo lectura');
	});

	it('arma el tooltip indicando editable o solo lectura y valor/meta en contador (S7)', () => {
		const hoy = '2001-06-10';
		const [editableContador, soloLecturaContador, sinRegistro] = cuadriculaDeDias(
			[
				unDia('cumplido', '2001-06-04', 8, 8),
				unDia('vacio', '2001-06-01', 3, 6),
				unDia('vacio', '2001-06-10', null, null)
			],
			{ hoy, activo: true, tipo: 'contador', metaValor: 10, unidad: 'vasos' }
		);

		expect(editableContador.tooltip).toBe('lunes 4 de junio: cumplido · 8 / 8 vasos · Editable');
		expect(soloLecturaContador.tooltip).toBe(
			'viernes 1 de junio: vacío · 3 / 6 vasos · Solo lectura'
		);
		expect(sinRegistro.tooltip).toBe('domingo 10 de junio: vacío · Editable');
	});

	it('en contador sin unidad omite el espacio final en el tooltip (S7)', () => {
		const [celda] = cuadriculaDeDias([unDia('cumplido', '2001-06-04', 5, 5)], {
			hoy: '2001-06-04',
			activo: true,
			tipo: 'contador',
			metaValor: 5,
			unidad: null
		});

		expect(celda.tooltip).toBe('lunes 4 de junio: cumplido · 5 / 5 · Editable');
	});
});

describe('los totales del detalle', () => {
	it('habla de días en un hábito diario (S7)', () => {
		expect(totalesDelDetalle(unDetalle())).toEqual({
			total: '12 de 30 días cumplidos',
			porcentaje: '40 %'
		});
	});

	it('habla de semanas con la cuota en uno semanal (S7, L4)', () => {
		expect(
			totalesDelDetalle(
				unDetalle({
					frecuencia: { tipo: 'semanal', veces: 3 },
					cumplidos: 3,
					evaluables: 5,
					porcentaje: 60.0
				})
			)
		).toEqual({ total: '3 de 5 semanas con la cuota', porcentaje: '60 %' });
	});

	it('escribe el porcentaje como en casa: con coma decimal y con el signo (S7)', () => {
		expect(
			totalesDelDetalle(unDetalle({ cumplidos: 10, evaluables: 30, porcentaje: 33.3 }))
		).toEqual({ total: '10 de 30 días cumplidos', porcentaje: '33,3 %' });
	});

	it('sin días evaluables lo dice en vez de mostrar un 0 % (L5)', () => {
		expect(
			totalesDelDetalle(unDetalle({ cumplidos: 0, evaluables: 0, porcentaje: 0, cuadricula: [] }))
		).toEqual({ total: 'todavía no hay días evaluables', porcentaje: null });
	});
});
