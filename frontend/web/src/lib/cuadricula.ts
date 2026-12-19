// La cuadrícula del detalle histórico y sus totales (#83, S7/S8): lo que la pantalla pinta, ya
// escrito. Es una función pura a propósito: la celda y el total se prueban sin montar la pantalla, y
// el componente no repite formatos.

import type { TipoDeHabito } from './api/habitos';
import type {
	DetalleDelHistorial,
	DiaDelHistorial,
	EstadoDelDiaDelHistorial
} from './api/historial';
import { esDiaEditable, fechaDeHoy, fechaLocalDesdeIso } from './fechas';

/** Contexto opcional para decidir editabilidad y enriquecer el tooltip de cada celda. */
export type OpcionesDeCuadricula = {
	/** Último día de referencia (`aaaa-mm-dd`). Por defecto, hoy. */
	hoy?: string;
	/** Si el hábito está archivado (`false`), toda la cuadrícula es de solo lectura. */
	activo?: boolean;
	/** Tipo del hábito, para mostrar `valor / meta` en `contador`. */
	tipo?: TipoDeHabito;
	/** Meta vigente, de respaldo si la celda no trae `metaObjetivo`. */
	metaValor?: number;
	/** Unidad opcional del contador (ej. «vasos», «min»). */
	unidad?: string | null;
};

/** Una celda lista para pintar: la marca que se ve, la etiqueta base y el tooltip contextual. */
export type CeldaDelHistorial = {
	/** La identidad de la celda: hay un solo día por fecha en el período. */
	clave: string;
	fecha: string;
	estado: EstadoDelDiaDelHistorial;
	valor: number | null;
	metaObjetivo: number | null;
	/** Verdadero si el hábito está activo y el día cae en `[hoy - 6, hoy]` (incluye `neutro`). */
	editable: boolean;
	/** Lo que va adentro de la celda. Distingue los tres estados sin depender del color (S8). */
	marca: string;
	/** «lunes 4 de junio: cumplido», la descripción base del estado. */
	etiqueta: string;
	/** Tooltip completo: fecha, estado, progreso en contador (si hay marca) y si es editable. */
	tooltip: string;
};

/**
 * La marca de cada estado: cumplido lleva tilde, vacío un guion y neutro un punto. No es color, así
 * que la celda se lee igual en blanco y negro; la palabra la termina de decir la etiqueta y la
 * leyenda.
 */
const MARCAS: Record<EstadoDelDiaDelHistorial, string> = {
	cumplido: '✓',
	vacio: '–',
	neutro: '·'
};

const PALABRAS: Record<EstadoDelDiaDelHistorial, string> = {
	cumplido: 'cumplido',
	vacio: 'vacío',
	neutro: 'neutro'
};

/** La leyenda de la cuadrícula: las mismas tres marcas que usan las celdas, con su palabra. */
export const ESTADOS_DE_LA_CUADRICULA = (['cumplido', 'vacio', 'neutro'] as const).map(
	(estado) => ({
		estado,
		marca: MARCAS[estado],
		palabra: PALABRAS[estado]
	})
);

const FECHA_CORTA = new Intl.DateTimeFormat('es-AR', {
	weekday: 'long',
	day: 'numeric',
	month: 'long'
});

/** «lunes 4 de junio»: `es-AR` escribe una coma en el formato largo y acá la frase sigue con dos puntos. */
function fechaDeLaCelda(iso: string): string {
	return FECHA_CORTA.format(fechaLocalDesdeIso(iso)).replace(',', '');
}

/** Una celda por día, en el orden en que llegaron: el servidor ya los ordenó del más viejo al más nuevo. */
export function cuadriculaDeDias(
	dias: DiaDelHistorial[],
	opciones: OpcionesDeCuadricula = {}
): CeldaDelHistorial[] {
	const hoy = opciones.hoy ?? fechaDeHoy();
	const activo = opciones.activo ?? true;
	const { tipo, metaValor, unidad } = opciones;

	return dias.map((dia) => {
		const editable = activo && esDiaEditable(dia.fecha, hoy);
		const etiqueta = `${fechaDeLaCelda(dia.fecha)}: ${PALABRAS[dia.estado] ?? PALABRAS.neutro}`;
		const partes = [etiqueta];

		if (tipo === 'contador' && dia.valor !== null) {
			const meta = dia.metaObjetivo ?? metaValor;
			const sufijoUnidad = unidad ? ` ${unidad}` : '';

			partes.push(
				meta !== undefined ? `${dia.valor} / ${meta}${sufijoUnidad}` : `${dia.valor}${sufijoUnidad}`
			);
		}

		partes.push(editable ? 'Editable' : 'Solo lectura');

		return {
			clave: dia.fecha,
			fecha: dia.fecha,
			estado: dia.estado,
			valor: dia.valor,
			metaObjetivo: dia.metaObjetivo,
			editable,
			marca: MARCAS[dia.estado] ?? MARCAS.neutro,
			etiqueta,
			tooltip: partes.join(' · ')
		};
	});
}

/** Los totales del período (S7, L4/L7): el total y el porcentaje hablan de la misma unidad. */
export type TotalesDelDetalle = {
	/** «12 de 30 días cumplidos», «3 de 5 semanas con la cuota», o que todavía no hay nada evaluable. */
	total: string;
	/** «40 %», o `null` cuando no hay nada evaluable: no se miente con un 0 % (L5). */
	porcentaje: string | null;
};

const PORCENTAJE = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 1 });

/**
 * El total de veces cumplido y el porcentaje del período. Un hábito diario cuenta días; uno semanal,
 * semanas que alcanzaron su cuota (L4), así que las dos cifras nunca mezclan unidades.
 */
export function totalesDelDetalle(detalle: DetalleDelHistorial): TotalesDelDetalle {
	const esSemanal = detalle.frecuencia.tipo === 'semanal';
	const { cumplidos, evaluables } = detalle;

	// Sin días evaluables no hay porcentaje que mostrar: el período empieza en la primera marca (L5).
	if (evaluables === 0) {
		return {
			total: esSemanal ? 'todavía no hay semanas evaluables' : 'todavía no hay días evaluables',
			porcentaje: null
		};
	}

	const total = esSemanal
		? `${cumplidos} de ${evaluables} ${evaluables === 1 ? 'semana con la cuota' : 'semanas con la cuota'}`
		: `${cumplidos} de ${evaluables} ${evaluables === 1 ? 'día cumplido' : 'días cumplidos'}`;

	return { total, porcentaje: `${PORCENTAJE.format(detalle.porcentaje)} %` };
}

/** Una columna del mapa de calor: la semana de lunes a domingo, con huecos donde el período no llega. */
export type SemanaDelHistorial = {
	/** El lunes de la semana: identifica la columna. */
	clave: string;
	/** El mes que abre en esta columna («dic»), o `null` si sigue el de la columna anterior. */
	mes: string | null;
	/** Siete lugares, de lunes a domingo; `null` es un día fuera del período. */
	celdas: (CeldaDelHistorial | null)[];
	/** Los días cumplidos de la semana dentro del período. */
	marcas: number;
	/** Un semanal: si la semana alcanzó su cuota. `null` en un diario, que no tiene cuota semanal. */
	conCuota: boolean | null;
};

const MES_CORTO = new Intl.DateTimeFormat('es-AR', { month: 'short' });

/**
 * Agrupa los días del período en columnas de semana (lunes a domingo), como el mapa de calor de
 * GitHub. La semana de los bordes queda con huecos. `cuota` es las veces por semana de un hábito
 * semanal; sin ella la semana no se evalúa. Igual que el servidor (L7), una semana del borde se
 * mide con los días que le tocan dentro del período.
 */
export function semanasDelHistorial(
	dias: DiaDelHistorial[],
	cuota: number | null = null,
	opciones?: OpcionesDeCuadricula
): SemanaDelHistorial[] {
	const celdas = cuadriculaDeDias(dias, opciones);
	const semanas: SemanaDelHistorial[] = [];
	let mesAnterior = -1;

	for (const celda of celdas) {
		const fecha = fechaLocalDesdeIso(celda.fecha);
		const lugar = (fecha.getDay() + 6) % 7;
		let semana = semanas.at(-1);

		if (!semana || lugar === 0) {
			const mes = fecha.getMonth();

			semana = {
				clave: celda.fecha,
				mes: null,
				celdas: Array(7).fill(null),
				marcas: 0,
				conCuota: null
			};
			// La etiqueta del mes va en la primera columna de ese mes, no en cada una.
			if (mes !== mesAnterior) {
				semana.mes = MES_CORTO.format(fecha).replace('.', '');
				mesAnterior = mes;
			}
			semanas.push(semana);
		}

		semana.celdas[lugar] = celda;
		if (celda.estado === 'cumplido') semana.marcas++;
	}

	if (cuota !== null) for (const semana of semanas) semana.conCuota = semana.marcas >= cuota;

	return semanas;
}
