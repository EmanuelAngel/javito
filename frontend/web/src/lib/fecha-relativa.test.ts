import { describe, expect, it } from 'vitest';
import { diasEntre, fechaRelativa } from './fecha-relativa';

// La fecha de una tarjeta del catálogo: los últimos 7 días se dicen en palabras —«hoy», «ayer»,
// «hace 3 días»— y lo más viejo vuelve al dd/mm/aaaa, que es el dato. Todo se cuenta sobre el
// aaaa-mm-dd y nunca sobre la hora local: un día es un día, no un instante.
describe('fecha relativa', () => {
	const HOY = '2026-11-01';

	it('un artículo publicado hoy se lee «hoy» y conserva el dd/mm/aaaa completo', () => {
		expect(fechaRelativa('2026-11-01', HOY)).toEqual({ etiqueta: 'hoy', completa: '01/11/2026' });
	});

	it('el día anterior se lee «ayer»', () => {
		expect(fechaRelativa('2026-10-31', HOY).etiqueta).toBe('ayer');
	});

	it('los días de la semana se cuentan en días', () => {
		expect(fechaRelativa('2026-10-29', HOY).etiqueta).toBe('hace 3 días');
	});

	it('la ventana son 7 días: el sexto todavía es relativo y el séptimo vuelve al dd/mm/aaaa', () => {
		expect(fechaRelativa('2026-10-26', HOY).etiqueta).toBe('hace 6 días');
		expect(fechaRelativa('2026-10-25', HOY)).toEqual({
			etiqueta: '25/10/2026',
			completa: '25/10/2026'
		});
	});

	it('una fecha futura nunca se dice en palabras', () => {
		expect(fechaRelativa('2026-11-05', HOY).etiqueta).toBe('05/11/2026');
	});

	it('cuenta días entre meses y entre años, sin corrimiento de huso', () => {
		expect(diasEntre('2026-11-01', '2026-11-01')).toBe(0);
		expect(diasEntre('2026-02-28', '2026-03-01')).toBe(1);
		expect(diasEntre('2026-12-31', '2027-01-01')).toBe(1);
		expect(diasEntre('2026-10-01', '2027-01-01')).toBe(92);
	});
});
