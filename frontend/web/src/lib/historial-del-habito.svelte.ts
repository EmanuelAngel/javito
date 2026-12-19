// Estado del detalle histórico de un hábito (HU-HIS-02 y HU-REG-03): el detalle, la carga, el día
// seleccionado para corregir y los errores de lectura o edición. Sigue el molde de hoy.svelte.ts —el
// módulo es dueño del estado y la pantalla compone—, así la ruta del detalle queda en composición.

import { desmarcar, marcar } from './api/dias';
import { detalle as pedirDetalle, type DetalleDelHistorial } from './api/historial';
import { ErrorDeApi } from './api/pedir';
import { fechaDeHoy } from './fechas';

/** El estado completo del detalle: lo que devuelve `estadoDelDetalle`. */
export type EstadoDelDetalle = ReturnType<typeof estadoDelDetalle>;

function mensajeDeError(error: unknown, respaldo: string): string {
	return error instanceof ErrorDeApi ? error.message : respaldo;
}

export function estadoDelDetalle() {
	const estado = $state({
		detalle: null as DetalleDelHistorial | null,
		cargando: true,
		mensajeError: '',
		diaSeleccionado: null as string | null,
		guardando: false,
		errorDeEdicion: ''
	});

	// Cambiar de período dispara un pedido nuevo sin esperar al anterior: el turno descarta la
	// respuesta que llega tarde, para que dos clics seguidos no dejen el período viejo en pantalla.
	let turno = 0;
	let ultimaCarga: { habitoId: number; dias: number; hasta: string } | null = null;

	/**
	 * El detalle de la ventana que termina en `hasta`. Por defecto, hoy: la API pide el día del
	 * navegador porque el servidor corre en UTC (`fechaDeHoy`), igual que `/api/dias`.
	 */
	async function cargar(
		habitoId: number,
		dias: number,
		hasta: string = fechaDeHoy()
	): Promise<void> {
		const propio = ++turno;
		const cambioDeHabito = ultimaCarga?.habitoId !== habitoId;

		ultimaCarga = { habitoId, dias, hasta };
		estado.cargando = true;
		estado.mensajeError = '';

		// Otro hábito: no se sigue mostrando el de antes ni su editor abierto mientras llega el nuevo.
		// Se compara contra `ultimaCarga` (no `estado.detalle`) para que un `$effect` que llame a
		// `cargar` no se suscriba a `estado.detalle` y entre en un bucle de recargas.
		if (cambioDeHabito) {
			estado.detalle = null;
			estado.diaSeleccionado = null;
			estado.errorDeEdicion = '';
		}

		try {
			const respuesta = await pedirDetalle(habitoId, dias, hasta);

			if (propio !== turno) return;

			estado.detalle = respuesta;
			if (!respuesta.activo) estado.diaSeleccionado = null;
		} catch (error) {
			if (propio !== turno) return;

			estado.detalle = null;
			estado.diaSeleccionado = null;
			estado.mensajeError = mensajeDeError(error, 'No se pudo cargar el hábito.');
		} finally {
			if (propio === turno) estado.cargando = false;
		}
	}

	function seleccionarDia(fecha: string | null): void {
		estado.diaSeleccionado = fecha;
		estado.errorDeEdicion = '';
	}

	async function refrescar(): Promise<void> {
		if (!ultimaCarga) return;

		const respuesta = await pedirDetalle(ultimaCarga.habitoId, ultimaCarga.dias, ultimaCarga.hasta);

		estado.detalle = respuesta;
		if (!respuesta.activo) estado.diaSeleccionado = null;
	}

	async function guardarDia(fecha: string, valor: number): Promise<boolean> {
		if (!estado.detalle) return false;

		estado.guardando = true;
		estado.errorDeEdicion = '';

		try {
			await marcar(estado.detalle.habitoId, fecha, valor);
			await refrescar();
			estado.diaSeleccionado = fecha;
			return true;
		} catch (error) {
			estado.errorDeEdicion = mensajeDeError(error, 'No se pudo guardar el día.');
			return false;
		} finally {
			estado.guardando = false;
		}
	}

	async function quitarDia(fecha: string): Promise<boolean> {
		if (!estado.detalle) return false;

		estado.guardando = true;
		estado.errorDeEdicion = '';

		try {
			await desmarcar(estado.detalle.habitoId, fecha);
			await refrescar();
			estado.diaSeleccionado = fecha;
			return true;
		} catch (error) {
			estado.errorDeEdicion = mensajeDeError(error, 'No se pudo quitar el registro.');
			return false;
		} finally {
			estado.guardando = false;
		}
	}

	return { estado, cargar, seleccionarDia, guardarDia, quitarDia };
}
