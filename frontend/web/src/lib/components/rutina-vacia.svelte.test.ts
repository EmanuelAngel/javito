import { flushSync, mount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import RutinaVacia from './rutina-vacia.svelte';

// El filtro por rutina de /hoy cuando no queda ningún hábito: dice que la rutina está vacía, explica
// por qué, y ofrece volver a ver todos los hábitos.
describe('rutina vacía', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	function montar(alVerTodos: () => void) {
		const contenedor = document.createElement('div');
		document.body.append(contenedor);

		mount(RutinaVacia, { target: contenedor, props: { alVerTodos } });
		flushSync();

		return contenedor;
	}

	it('dice que la rutina no tiene hábitos activos y por qué', () => {
		const contenedor = montar(() => {});

		expect(contenedor.textContent).toContain('Esta rutina no tiene hábitos activos');
		expect(contenedor.textContent).toContain(
			'Ninguno de sus hábitos está activo, o todavía no tiene ninguno asignado.'
		);
	});

	it('acompaña el texto con un ícono decorativo', () => {
		const contenedor = montar(() => {});
		const icono = contenedor.querySelector('svg');

		expect(icono).not.toBeNull();
		expect(icono?.getAttribute('aria-hidden')).toBe('true');
	});

	it('«Ver todos los hábitos» llama a alVerTodos una vez', () => {
		const alVerTodos = vi.fn();
		const contenedor = montar(alVerTodos);
		const boton = [...contenedor.querySelectorAll('button')].find(
			(elemento) => elemento.textContent?.trim() === 'Ver todos los hábitos'
		);

		expect(boton).toBeDefined();

		boton?.click();

		expect(alVerTodos).toHaveBeenCalledTimes(1);
	});
});
