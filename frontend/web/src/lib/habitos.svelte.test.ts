import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Habito } from './api/habitos';
import * as habitosApi from './api/habitos';
import { estadoDeHabitos } from './habitos.svelte';

// Los avisos de svelte-sonner se interceptan: lo que se comprueba es el texto que ve la persona,
// no el DOM del toaster. La WebAPI también se intercepta: la prueba es del estado de la pantalla,
// no de la red. El e2e de hábitos cubre el mismo camino contra la base real; esta prueba fija el
// texto exacto de cada aviso, incluso en el alta, que el e2e sólo recorre con la base vacía.

const { exito } = vi.hoisted(() => ({ exito: vi.fn() }));

vi.mock('svelte-sonner', () => ({
	toast: { success: exito }
}));

vi.mock('./api/habitos', () => ({
	crear: vi.fn(),
	editar: vi.fn(),
	cambiarActivo: vi.fn(),
	buscar: vi.fn(),
	listar: vi.fn()
}));

const habito: Habito = {
	id: 7,
	titulo: 'Caminar',
	descripcion: null,
	categoriaId: null,
	tipo: 'si_no',
	meta: null,
	unidad: null,
	frecuencia: { tipo: 'diaria', veces: null },
	activo: true
};

describe('avisos de hábitos', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('crear avisa con el nombre del hábito nuevo', async () => {
		vi.mocked(habitosApi.crear).mockResolvedValue({ ...habito, titulo: 'Caminar' });

		const estado = estadoDeHabitos({ activos: [], archivados: [], categorias: [] });
		await estado.crear();

		expect(exito).toHaveBeenCalledWith('Hábito «Caminar» creado');
	});

	it('editar avisa con el nombre del hábito ya corregido', async () => {
		vi.mocked(habitosApi.editar).mockResolvedValue({ ...habito, titulo: 'Caminar 5 km' });

		const estado = estadoDeHabitos({ activos: [habito], archivados: [], categorias: [] });
		estado.prepararEdicion(habito);
		estado.estado.formulario.titulo = 'Caminar 5 km';

		await estado.guardarEdicion();

		expect(exito).toHaveBeenCalledWith('Hábito «Caminar 5 km» actualizado');
	});

	it('archivar avisa con el nombre del hábito archivado', async () => {
		vi.mocked(habitosApi.cambiarActivo).mockResolvedValue({ ...habito, activo: false });

		const estado = estadoDeHabitos({ activos: [habito], archivados: [], categorias: [] });
		await estado.archivar(habito);

		expect(exito).toHaveBeenCalledWith('Hábito «Caminar» archivado');
	});

	it('reactivar avisa con el nombre del hábito reactivado', async () => {
		vi.mocked(habitosApi.cambiarActivo).mockResolvedValue({ ...habito, activo: true });

		const estado = estadoDeHabitos({ activos: [], archivados: [habito], categorias: [] });
		await estado.reactivar(habito);

		expect(exito).toHaveBeenCalledWith('Hábito «Caminar» reactivado');
	});

	it('un fallo no avisa con un toast: el error queda en la pantalla', async () => {
		vi.mocked(habitosApi.cambiarActivo).mockRejectedValue(new Error('no se pudo'));

		const estado = estadoDeHabitos({ activos: [habito], archivados: [], categorias: [] });
		await estado.archivar(habito);

		expect(exito).not.toHaveBeenCalled();
		expect(estado.estado.errorDeLista).toBe('No se pudo contactar a la WebAPI. ¿Está levantada?');
	});
});
