import { flushSync, mount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { resetMode, setMode, userPrefersMode } from 'mode-watcher';
import CambioDeTema from './cambio-de-tema.svelte';

describe('cambio-de-tema', () => {
	let contenedor: HTMLElement | null = null;

	beforeEach(() => {
		localStorage.clear();
		resetMode();
		flushSync();
	});

	afterEach(() => {
		document.body.innerHTML = '';
		contenedor = null;
		localStorage.clear();
		resetMode();
		flushSync();
	});

	function montar() {
		contenedor = document.createElement('div');
		document.body.append(contenedor);

		mount(CambioDeTema, { target: contenedor });
		flushSync();

		const boton = contenedor.querySelector('button');
		if (!boton) {
			throw new Error('No se encontró el botón de cambio de tema');
		}
		return boton;
	}

	it('arranca en modo sistema con ícono de monitor y etiqueta accesible', () => {
		const boton = montar();

		expect(userPrefersMode.current).toBe('system');
		expect(boton.classList.contains('size-9')).toBe(true);
		expect(boton.getAttribute('aria-label')).toBe('Tema: sistema. Cambiar a claro');
		expect(boton.getAttribute('title')).toBe('Tema: sistema. Cambiar a claro');
		expect(boton.querySelector('svg.lucide-monitor')).not.toBeNull();
		expect(boton.querySelector('svg.lucide-sun')).toBeNull();
		expect(boton.querySelector('svg.lucide-moon')).toBeNull();
	});

	it('cicla entre system, light, dark y vuelve a system en cada clic', () => {
		const boton = montar();

		// system -> light
		boton.click();
		flushSync();
		expect(userPrefersMode.current).toBe('light');
		expect(boton.getAttribute('aria-label')).toBe('Tema: claro. Cambiar a oscuro');
		expect(boton.getAttribute('title')).toBe('Tema: claro. Cambiar a oscuro');
		expect(boton.querySelector('svg.lucide-sun')).not.toBeNull();
		expect(boton.querySelector('svg.lucide-monitor')).toBeNull();
		expect(boton.querySelector('svg.lucide-moon')).toBeNull();

		// light -> dark
		boton.click();
		flushSync();
		expect(userPrefersMode.current).toBe('dark');
		expect(boton.getAttribute('aria-label')).toBe('Tema: oscuro. Cambiar a sistema');
		expect(boton.getAttribute('title')).toBe('Tema: oscuro. Cambiar a sistema');
		expect(boton.querySelector('svg.lucide-moon')).not.toBeNull();
		expect(boton.querySelector('svg.lucide-monitor')).toBeNull();
		expect(boton.querySelector('svg.lucide-sun')).toBeNull();

		// dark -> system
		boton.click();
		flushSync();
		expect(userPrefersMode.current).toBe('system');
		expect(boton.getAttribute('aria-label')).toBe('Tema: sistema. Cambiar a claro');
		expect(boton.getAttribute('title')).toBe('Tema: sistema. Cambiar a claro');
		expect(boton.querySelector('svg.lucide-monitor')).not.toBeNull();
		expect(boton.querySelector('svg.lucide-sun')).toBeNull();
		expect(boton.querySelector('svg.lucide-moon')).toBeNull();
	});

	it('refleja una preferencia guardada al montarse y sigue el ciclo', () => {
		setMode('dark');
		flushSync();

		const boton = montar();

		expect(boton.getAttribute('aria-label')).toBe('Tema: oscuro. Cambiar a sistema');
		expect(boton.querySelector('svg.lucide-moon')).not.toBeNull();

		boton.click();
		flushSync();

		expect(userPrefersMode.current).toBe('system');
		expect(boton.querySelector('svg.lucide-monitor')).not.toBeNull();
	});
});
