/**
 * La fecha de publicación como se lee en una tarjeta del catálogo.
 *
 * Lo reciente se dice en palabras —«hoy», «ayer», «hace 3 días»— porque es lo que orienta cuando se
 * mira la lista; lo viejo vuelve al dd/mm/aaaa, que es el dato. El `title` conserva siempre el
 * dd/mm/aaaa completo: el relativo es una comodidad, no reemplaza la fecha.
 *
 * Los días se cuentan sobre las cadenas `aaaa-mm-dd`, con `Date.UTC` como pura aritmética de
 * calendario: pasar por la hora local es exactamente cómo se cuela el corrimiento de huso que ya
 * documenta `lib/fechas.ts`.
 */

import { fechaDeHoy } from './fechas';

/** Días hacia atrás que todavía se dicen en palabras. Hoy es el 0, así que la ventana es de 7 días. */
export const DIAS_RELATIVOS = 7;

const UN_DIA_EN_MS = 24 * 60 * 60 * 1000;

function enUtc(iso: string): number {
	const [anio, mes, dia] = iso.split('-').map(Number);

	return Date.UTC(anio, mes - 1, dia);
}

/** Los días calendario entre dos `aaaa-mm-dd`, contados en UTC para no depender del huso. */
export function diasEntre(desde: string, hasta: string): number {
	return Math.round((enUtc(hasta) - enUtc(desde)) / UN_DIA_EN_MS);
}

/** aaaa-mm-dd → dd/mm/aaaa. Se corta la cadena en vez de pasar por `Date`: esto es un día. */
export function diaCorto(iso: string): string {
	return iso.split('-').reverse().join('/');
}

export type FechaDeUnaTarjeta = {
	/** Lo que se lee: «hoy», «ayer», «hace 3 días» o el dd/mm/aaaa de siempre. */
	etiqueta: string;
	/** El dd/mm/aaaa completo, para el `title`. */
	completa: string;
};

/** La fecha de la tarjeta, relativa si es de los últimos {@link DIAS_RELATIVOS} días. */
export function fechaRelativa(iso: string, hoy: string = fechaDeHoy()): FechaDeUnaTarjeta {
	const completa = diaCorto(iso);
	const dias = diasEntre(iso, hoy);

	// Una fecha futura —un artículo programado, o el reloj de quien mira— no se dice en palabras.
	if (dias < 0 || dias >= DIAS_RELATIVOS) {
		return { etiqueta: completa, completa };
	}

	if (dias === 0) return { etiqueta: 'hoy', completa };
	if (dias === 1) return { etiqueta: 'ayer', completa };

	return { etiqueta: `hace ${dias} días`, completa };
}
