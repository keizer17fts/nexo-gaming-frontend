import {
  createContext,
  useEffect,
  useCallback,
  useContext,
  useMemo,
} from "react";
import { guardarStorage } from "../utils/storage";
import { useStorage } from "../hooks/useStorage";
import { usuariosService } from "../services/usuariosService";
import { ROLES_STAFF } from "../utils/acceso";

// Roles de la BD (usuarios.tipo). El panel admin lo pueden ver Administrador y Vendedor.
export const ROLES_ADMIN = ROLES_STAFF;

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Clave "usuarioActual": la misma que usaba el HTML. Nunca contiene password (login() ya la descarta).
  const [usuario, setUsuario] = useStorage("usuarioActual", null);

  useEffect(() => {
    const caducar = () => setUsuario(null);
    window.addEventListener("nexo-sesion-vencida", caducar);
    return () => window.removeEventListener("nexo-sesion-vencida", caducar);
  }, [setUsuario]);

  useEffect(() => {
    if (!usuario?.accessToken) return;
    let activo = true;
    const timer = setTimeout(
      () => {
        usuariosService
          .renovar(usuario.accessToken)
          .then((datos) => { if (activo) setUsuario(datos); })
          .catch((e) => {
            if (activo && [401, 403, 404].includes(e.status)) setUsuario(null);
          });
      },
      30 * 60 * 1000,
    );
    return () => { activo = false; clearTimeout(timer); };
  }, [usuario?.accessToken, setUsuario]);

  // Lanza ErrorAuth { campo: "correo" | "password" } si las credenciales fallan:
  // el formulario de login lo captura y muestra el mensaje bajo el campo correcto.
  const iniciarSesion = useCallback(
    async (correo, password) => {
      const encontrado = await usuariosService.login(correo, password);
      guardarStorage("usuarioActual", encontrado);
      setUsuario(encontrado);
      return encontrado;
    },
    [setUsuario],
  );

  const iniciarSesionGoogle = useCallback(
    async (credential, datos) => {
      const encontrado = await usuariosService.loginGoogle(credential, datos);
      guardarStorage("usuarioActual", encontrado);
      setUsuario(encontrado);
      return encontrado;
    },
    [setUsuario],
  );

  const cerrarSesion = useCallback(() => {
    guardarStorage("usuarioActual", null);
    setUsuario(null);
  }, [setUsuario]);

  // Para cuando el perfil cambia datos del usuario logueado (etapa 11).
  const actualizarSesion = useCallback(
    (cambios) =>
      setUsuario((actual) => (actual ? { ...actual, ...cambios } : actual)),
    [setUsuario],
  );

  const valor = useMemo(
    () => ({
      usuario,
      estaAutenticado: usuario !== null,
      esAdministrador: usuario?.tipo === "Administrador",
      esVendedor: usuario?.tipo === "Vendedor",
      esStaff: ROLES_ADMIN.includes(usuario?.tipo),
      // tieneRol("Administrador") o tieneRol("Administrador", "Vendedor"): lo usa RutaProtegida (etapa 3)
      tieneRol: (...roles) => usuario !== null && roles.includes(usuario.tipo),
      iniciarSesion,
      iniciarSesionGoogle,
      cerrarSesion,
      actualizarSesion,
    }),
    [
      usuario,
      iniciarSesion,
      iniciarSesionGoogle,
      cerrarSesion,
      actualizarSesion,
    ],
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto)
    throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return contexto;
}
