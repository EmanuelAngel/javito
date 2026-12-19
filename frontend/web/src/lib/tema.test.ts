import { describe, expect, it } from 'vitest';
import { ORDEN_DE_TEMA, etiquetaDeTema, siguienteTema } from './tema';

describe('tema', () => {
	it('define sistema como primera opción del ciclo de tres modos', () => {
		expect(ORDEN_DE_TEMA).toEqual(['system', 'light', 'dark']);
	});

	it('avanza en el orden system -> light -> dark -> system', () => {
		expect(siguienteTema('system')).toBe('light');
		expect(siguienteTema('light')).toBe('dark');
		expect(siguienteTema('dark')).toBe('system');
	});

	it('devuelve etiquetas accesibles en español para cada modo', () => {
		expect(etiquetaDeTema('system')).toBe('Tema: sistema. Cambiar a claro');
		expect(etiquetaDeTema('light')).toBe('Tema: claro. Cambiar a oscuro');
		expect(etiquetaDeTema('dark')).toBe('Tema: oscuro. Cambiar a sistema');
	});
});
