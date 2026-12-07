import { flushSync, mount } from 'svelte';
import { afterEach, describe, expect, it } from 'vitest';
import type { HabitoDelDia } from '$lib/api/dias';
import FilaDelDia from './fila-del-dia.svelte';

// La fila compacta del día: un toggle circular a la derecha del título, la cuota semanal como
// «N por semana» con N pips, y los hábitos diarios sin repetir «Todos los días» en cada tarjeta.
describe('fila del día', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	const lunes = new Date(Date.UTC(2026, 10, 2));

	function semana(cumplidos: number, objetivo: number) {
		return {
			cumplidos,
			objetivo,
			dias: Array.from({ length: 7 }, (_, indice) => ({
				fecha: new Date(lunes.getTime() + indice * 86_400_000).toISOString().slice(0, 10),
				completado: indice < cumplidos
			}))
		};
	}

	function semanal(cumplidos: number, objetivo = 3): HabitoDelDia {
		return {
			id: 12,
			titulo: 'Ejercicio pesado',
			categoria: 'Movimiento',
			tipo: 'si_no',
			meta: null,
			unidad: null,
			frecuencia: { tipo: 'semanal', veces: objetivo },
			semana: semana(cumplidos, objetivo),
			registro: null
		};
	}

	function diario(sobrescribir: Partial<HabitoDelDia> = {}): HabitoDelDia {
		return {
			...semanal(0),
			id: 1,
			titulo: 'Hidratación con agua',
			frecuencia: { tipo: 'diaria', veces: null },
			semana: semana(0, 7),
			...sobrescribir
		};
	}

	function montar(habito: HabitoDelDia) {
		const contenedor = document.createElement('ul');
		document.body.append(contenedor);

		mount(FilaDelDia, {
			target: contenedor,
			props: {
				habito,
				fecha: '2026-11-04',
				alternar: () => {},
				subir: () => {},
				bajar: () => {}
			}
		});
		flushSync();

		return contenedor;
	}

	function toggle(raiz: HTMLElement) {
		return raiz.querySelector<HTMLButtonElement>('button[aria-pressed]');
	}

	function cuota(raiz: HTMLElement) {
		return raiz.querySelector<HTMLElement>('[data-slot="cuota-semanal"]');
	}

	function pips(raiz: HTMLElement) {
		return [...raiz.querySelectorAll<HTMLElement>('[data-slot="cuota-pip"]')];
	}

	describe('toggle (S2)', () => {
		it('sin marcar es un círculo vacío: sin tilde, sin relleno y con aria-pressed=false', () => {
			const boton = toggle(montar(diario()));

			expect(boton?.getAttribute('aria-pressed')).toBe('false');
			expect(boton?.querySelector('svg')).toBeNull();
			expect(boton?.className).not.toContain('bg-primary');
			expect(boton?.className).toContain('rounded-full');
		});

		it('hecho es un círculo teñido con la tilde, y la forma lo dice sin depender del color', () => {
			const boton = toggle(montar(diario({ registro: { valor: 1, completado: true } })));

			expect(boton?.getAttribute('aria-pressed')).toBe('true');
			expect(boton?.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
			expect(boton?.className).toContain('bg-primary/15');
		});

		it('mide 44px con el dedo y baja con mouse', () => {
			const boton = toggle(montar(diario()));

			expect(boton?.className).toContain('size-11');
			expect(boton?.className).toContain('pointer-fine:size-9');
		});
	});

	describe('nombre accesible (S3)', () => {
		it('un sí/no se llama «Hecho: título», aunque sólo tenga ícono', () => {
			const boton = toggle(montar(diario()));

			expect(boton?.getAttribute('aria-label')).toBe('Hecho: Hidratación con agua');
		});

		it('una abstinencia se llama «Hoy me mantuve: título» y lo muestra como texto', () => {
			const raiz = montar(diario({ tipo: 'abstinencia', titulo: 'Sin azúcar' }));

			expect(toggle(raiz)?.getAttribute('aria-label')).toBe('Hoy me mantuve: Sin azúcar');
			expect(raiz.querySelector('button')?.textContent?.trim()).toBe('');
			expect(raiz.textContent).toContain('Hoy me mantuve');
		});

		it('un sí/no no muestra «Hoy me mantuve» ni «Hecho» como texto visible', () => {
			const raiz = montar(diario());

			expect(raiz.textContent).not.toContain('Hoy me mantuve');
			expect(raiz.textContent).not.toContain('Hecho');
		});
	});

	// El acceso al historial (HU-HIS-02) son las dos zonas informativas de la fila: el título y la
	// franja de la semana. No hay ícono flotante que compita con el círculo de marcado, y el toque
	// de marcar queda siempre en el propio control.
	describe('acceso al historial', () => {
		it('el título es un enlace al detalle histórico, con href resuelto por id', () => {
			const raiz = montar(semanal(0));
			const enlace = raiz.querySelector<HTMLAnchorElement>(
				'a[aria-label="Historial de Ejercicio pesado"]'
			);

			expect(enlace?.textContent?.trim()).toBe('Ejercicio pesado');
			expect(enlace?.getAttribute('href')).toContain('/historial/12');
		});

		it('la franja de la semana también abre el historial', () => {
			const raiz = montar(semanal(1));
			const enlace = raiz.querySelector<HTMLAnchorElement>(
				'a[aria-label="Ver historial de Ejercicio pesado"]'
			);

			expect(enlace?.getAttribute('href')).toContain('/historial/12');
			expect(enlace?.querySelector('[role="group"]')).not.toBeNull();
		});

		it('un contador también tiene los dos caminos, aunque no tenga toggle', () => {
			const raiz = montar(diario({ tipo: 'contador', meta: 8, unidad: 'vasos' }));

			expect(raiz.querySelectorAll('a[href*="/historial/"]')).toHaveLength(2);
		});
	});

	describe('frecuencia diaria (S4)', () => {
		it('no repite «Todos los días»: sólo queda la categoría en la línea de meta', () => {
			const raiz = montar(diario());

			expect(raiz.textContent).not.toContain('Todos los días');
			expect(raiz.textContent).toContain('Movimiento');
			expect(cuota(raiz)).toBeNull();
			expect(pips(raiz)).toHaveLength(0);
		});
	});

	// HU #75: un hábito semanal muestra su cuota como «3 por semana» con un pip por cada vez, y al
	// llegar —o pasarse— lo dice con una etiqueta y con la forma, no sólo con el color.
	describe('cuota semanal (S5)', () => {
		it('bajo la cuota: «3 por semana», 3 pips con 1 lleno y 2 huecos, sin «cuota cumplida»', () => {
			const raiz = montar(semanal(1));
			const lista = pips(raiz);

			expect(raiz.textContent).toContain('3 por semana');
			expect(raiz.textContent).not.toContain('esta semana');
			expect(lista).toHaveLength(3);
			expect(lista.map((pip) => pip.dataset.llena)).toEqual(['true', 'false', 'false']);
			expect(lista[0].className).toContain('bg-primary');
			expect(lista[1].className).not.toContain('bg-primary');
			expect(cuota(raiz)?.getAttribute('role')).toBe('img');
			expect(cuota(raiz)?.getAttribute('aria-label')).toBe('1 de 3 esta semana');
		});

		it('al llegar a la cuota llena todos los pips y suma «, cuota cumplida»', () => {
			const raiz = montar(semanal(3));

			expect(pips(raiz).map((pip) => pip.dataset.llena)).toEqual(['true', 'true', 'true']);
			expect(cuota(raiz)?.getAttribute('aria-label')).toBe('3 de 3 esta semana, cuota cumplida');
		});

		it('pasarse de la cuota no agrega pips ni recorta: 4 de 3 sigue cumplida', () => {
			const raiz = montar(semanal(4));

			expect(pips(raiz)).toHaveLength(3);
			expect(pips(raiz).every((pip) => pip.dataset.llena === 'true')).toBe(true);
			expect(cuota(raiz)?.getAttribute('aria-label')).toBe('4 de 3 esta semana, cuota cumplida');
		});

		it('sin avance queda neutra: ningún pip lleno y nada destructivo', () => {
			const raiz = montar(semanal(0));

			expect(pips(raiz).every((pip) => pip.dataset.llena === 'false')).toBe(true);
			expect(cuota(raiz)?.outerHTML).not.toContain('destructive');
		});
	});

	// La confirmación de marcado es el momento autoral de la fila: la tilde se dibuja y el círculo
	// se asienta, pero sólo con el toque que completa. Nunca en el render inicial de lo ya hecho.
	describe('confirmación al marcar', () => {
		it('un hábito ya hecho monta sin animación: el pasado no se celebra de nuevo', () => {
			const boton = toggle(montar(diario({ registro: { valor: 1, completado: true } })));

			expect(boton?.className).not.toContain('marca-reciente');
		});

		it('el toque que completa arma la animación de la tilde', () => {
			const raiz = montar(diario());

			toggle(raiz)?.click();
			flushSync();

			expect(toggle(raiz)?.className).toContain('marca-reciente');
		});

		it('desmarcar no anima: la salida es inmediata', () => {
			const raiz = montar(diario({ registro: { valor: 1, completado: true } }));

			toggle(raiz)?.click();
			flushSync();

			expect(toggle(raiz)?.className).not.toContain('marca-reciente');
		});

		it('el valor del contador y los días de la semana cambian de color con transición', () => {
			const raiz = montar(
				diario({
					tipo: 'contador',
					meta: 8,
					unidad: 'vasos',
					registro: { valor: 3, completado: false }
				})
			);
			const valor = [...raiz.querySelectorAll('span')].find((candidato) =>
				candidato.textContent?.includes('3 / 8')
			);
			const celdas = [...raiz.querySelectorAll('[role="group"] [role="img"]')];

			expect(valor?.className).toContain('transition-colors');
			expect(celdas).toHaveLength(7);
			expect(celdas.every((celda) => celda.className.includes('transition-colors'))).toBe(true);
		});
	});

	describe('contador', () => {
		it('conserva − valor + con sus nombres y sin el toggle circular', () => {
			const raiz = montar(
				diario({
					tipo: 'contador',
					titulo: 'Vasos de agua',
					meta: 8,
					unidad: 'vasos',
					registro: { valor: 3, completado: false }
				})
			);

			expect(raiz.querySelector('[aria-label="Restar vasos a Vasos de agua"]')).not.toBeNull();
			expect(raiz.querySelector('[aria-label="Sumar vasos a Vasos de agua"]')).not.toBeNull();
			expect(raiz.textContent).toContain('3 / 8');
			expect(toggle(raiz)).toBeNull();
		});
	});
});
