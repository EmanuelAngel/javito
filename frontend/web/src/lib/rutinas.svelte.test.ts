import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Rutina, RutinaDetalle } from './api/rutinas';
import * as rutinasApi from './api/rutinas';
import { estadoDeRutinas } from './rutinas.svelte';

// Los avisos de svelte-sonner se interceptan: lo que se comprueba es el texto que ve la persona,
// no el DOM del toaster. La WebAPI también se intercepta: la prueba es del estado de la pantalla,
// no de la red.

const { exito } = vi.hoisted(() => ({ exito: vi.fn() }));

vi.mock('svelte-sonner', () => ({
	toast: { success: exito }
}));

vi.mock('./api/rutinas', () => ({
	crear: vi.fn(),
	editar: vi.fn(),
	detalle: vi.fn(),
	cambiarActivo: vi.fn(),
	agregarHabito: vi.fn(),
	quitarHabito: vi.fn()
}));

// El buscador de hábitos del panel: esta prueba no busca, pero el módulo lo importa.
vi.mock('./api/habitos', () => ({
	buscar: vi.fn()
}));

const rutina: Rutina = {
	id: 7,
	nombre: 'Mañana',
	descripcion: null,
	activo: true
};

function detalle(): RutinaDetalle {
	return { ...rutina, habitos: [] };
}

describe('avisos de rutinas', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('crear avisa con el nombre de la rutina nueva', async () => {
		const nueva: Rutina = { ...rutina, id: 9, nombre: 'Tarde' };
		vi.mocked(rutinasApi.crear).mockResolvedValue(nueva);
		vi.mocked(rutinasApi.detalle).mockResolvedValue({ ...nueva, habitos: [] });

		const estado = estadoDeRutinas({ rutinas: [], detalle: null });
		await estado.crear();

		expect(exito).toHaveBeenCalledWith('Rutina «Tarde» creada');
	});

	it('editar avisa con el nombre de la rutina ya corregida', async () => {
		vi.mocked(rutinasApi.editar).mockResolvedValue({ ...rutina, nombre: 'Mañana corregida' });

		const estado = estadoDeRutinas({ rutinas: [rutina], detalle: detalle() });
		estado.prepararEdicion();
		estado.estado.formulario.nombre = 'Mañana corregida';

		await estado.guardarEdicion();

		expect(exito).toHaveBeenCalledWith('Rutina «Mañana corregida» actualizada');
	});

	it('desactivar avisa con el nombre de la rutina', async () => {
		vi.mocked(rutinasApi.cambiarActivo).mockResolvedValue({ ...rutina, activo: false });

		const estado = estadoDeRutinas({ rutinas: [rutina], detalle: detalle() });
		await estado.cambiarActivo(false);

		expect(exito).toHaveBeenCalledWith('Rutina «Mañana» desactivada');
	});

	it('reactivar avisa con el nombre de la rutina', async () => {
		vi.mocked(rutinasApi.cambiarActivo).mockResolvedValue({ ...rutina, activo: true });

		const estado = estadoDeRutinas({ rutinas: [rutina], detalle: detalle() });
		await estado.cambiarActivo(true);

		expect(exito).toHaveBeenCalledWith('Rutina «Mañana» reactivada');
	});

	it('un fallo no avisa con un toast: el error queda en la pantalla', async () => {
		vi.mocked(rutinasApi.cambiarActivo).mockRejectedValue(new Error('no se pudo'));

		const estado = estadoDeRutinas({ rutinas: [rutina], detalle: detalle() });
		await estado.cambiarActivo(false);

		expect(exito).not.toHaveBeenCalled();
		expect(estado.estado.errores.mensaje).toBe('no se pudo');
	});
});
