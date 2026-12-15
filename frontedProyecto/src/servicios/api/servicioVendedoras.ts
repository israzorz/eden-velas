import type {
  EntradaCrearVendedora,
  Paginado,
  ConsultaListaVendedoras,
  EntradaActualizarVendedora,
  EstadoCuentaUsuario,
  UsuarioDTO,
} from '../../tipos'
import type { ServicioVendedoras } from '../contratos'
import { solicitudApi } from './http'

export class ServicioApiVendedoras implements ServicioVendedoras {
  /** GET /users?role=seller&search=&active=&status=&page=&pageSize= (rol owner) */
  async listar(consulta: ConsultaListaVendedoras = {}): Promise<Paginado<UsuarioDTO>> {
    return solicitudApi<Paginado<UsuarioDTO>>('/users', {
      consulta: {
        role: 'seller',
        search: consulta.search,
        active: consulta.active,
        status: consulta.status,
        page: consulta.page,
        pageSize: consulta.pageSize,
      },
    })
  }

  /** GET /users/:id (rol owner) */
  async obtenerPorId(id: string): Promise<UsuarioDTO> {
    return solicitudApi<UsuarioDTO>(`/users/${encodeURIComponent(id)}`)
  }

  /** POST /users { username, fullName, email, password, role: 'seller', status } (rol owner) */
  async crear(entrada: EntradaCrearVendedora): Promise<UsuarioDTO> {
    return solicitudApi<UsuarioDTO>('/users', {
      metodo: 'POST',
      cuerpo: { ...entrada, role: 'seller' },
    })
  }

  /** PATCH /users/:id (rol owner) */
  async actualizar(id: string, entrada: EntradaActualizarVendedora): Promise<UsuarioDTO> {
    return solicitudApi<UsuarioDTO>(`/users/${encodeURIComponent(id)}`, {
      metodo: 'PATCH',
      cuerpo: entrada,
    })
  }

  /** PATCH /users/:id/active { active } (rol owner) */
  async establecerActivo(id: string, activo: boolean): Promise<UsuarioDTO> {
    return solicitudApi<UsuarioDTO>(`/users/${encodeURIComponent(id)}/active`, {
      metodo: 'PATCH',
      cuerpo: { active: activo },
    })
  }

  /** PATCH /users/:id/account-status { status: 'pending' | 'approved' | 'rejected' } (rol owner) */
  async establecerEstado(id: string, estado: EstadoCuentaUsuario): Promise<UsuarioDTO> {
    return solicitudApi<UsuarioDTO>(`/users/${encodeURIComponent(id)}/account-status`, {
      metodo: 'PATCH',
      cuerpo: { status: estado },
    })
  }

  /** POST /users/:id/unlock (rol owner) — quita el bloqueo por intentos fallidos. */
  async desbloquear(id: string): Promise<UsuarioDTO> {
    return solicitudApi<UsuarioDTO>(`/users/${encodeURIComponent(id)}/unlock`, { metodo: 'POST' })
  }

  /** DELETE /users/:id (rol owner) */
  async eliminar(id: string): Promise<void> {
    await solicitudApi<void>(`/users/${encodeURIComponent(id)}`, { metodo: 'DELETE' })
  }
}
