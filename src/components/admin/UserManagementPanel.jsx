import { useCallback, useEffect, useState } from 'react';
import { getUsersPage, updateUserRoles, updateUserStatus } from '../../services/userService';
import styles from './adminPanel.module.css';

const PAGE_SIZE = 20;
const AVAILABLE_ROLES = ['USER', 'ADMIN'];

function UserManagementPanel() {
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyUserId, setBusyUserId] = useState(null);
  const [roleDrafts, setRoleDrafts] = useState({});
  const [message, setMessage] = useState('');

  const loadPage = useCallback(async (pageToLoad) => {
    setLoading(true);
    setError('');
    try {
      const result = await getUsersPage(pageToLoad, PAGE_SIZE);
      setUsers(result.content ?? []);
      setPage(result.number ?? pageToLoad);
      setTotalPages(result.totalPages ?? 0);
      setTotalElements(result.totalElements ?? 0);
      setRoleDrafts({});
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPage(page);
  }, [loadPage, page]);

  function setRoleChecked(user, role, checked) {
    const currentRoles = roleDrafts[user.id] ?? user.roles ?? [];
    const roles = checked
      ? [...new Set([...currentRoles, role])]
      : currentRoles.filter((currentRole) => currentRole !== role);
    setRoleDrafts((drafts) => ({ ...drafts, [user.id]: roles }));
  }

  async function handleSaveRoles(user) {
    const roles = roleDrafts[user.id];
    if (!roles || roles.length === 0) return;
    setBusyUserId(user.id);
    setError('');
    setMessage('');
    try {
      const updatedUser = await updateUserRoles(user.id, roles);
      setUsers((current) => current.map((item) => item.id === user.id ? updatedUser : item));
      setRoleDrafts((current) => {
        const next = { ...current };
        delete next[user.id];
        return next;
      });
      setMessage(`Roles actualizados para ${user.nickname}.`);
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setBusyUserId(null);
    }
  }

  async function handleToggleStatus(user) {
    const active = !user.active;
    const action = active ? 'activar' : 'desactivar';
    if (!window.confirm(`¿Quieres ${action} la cuenta de ${user.nickname}?`)) return;
    setBusyUserId(user.id);
    setError('');
    setMessage('');
    try {
      const updatedUser = await updateUserStatus(user.id, active);
      setUsers((current) => current.map((item) => item.id === user.id ? updatedUser : item));
      setMessage(`Cuenta de ${user.nickname} ${active ? 'activada' : 'desactivada'}.`);
    } catch (statusError) {
      setError(statusError.message);
    } finally {
      setBusyUserId(null);
    }
  }

  return (
    <section className={styles.panel} aria-label="Gestión de usuarios">
      <p className={styles.userCount}>
        {totalElements} usuario{totalElements === 1 ? '' : 's'} registrados
      </p>

      {error && (
        <div className={styles.errorBanner} role="alert">
          <span>{error}</span>
          <button type="button" className={styles.retryBtn} onClick={() => loadPage(page)}>Reintentar</button>
          <button type="button" className={styles.errorClose} onClick={() => setError('')} aria-label="Cerrar error">✕</button>
        </div>
      )}
      {message && <p className={styles.successMessage} role="status">{message}</p>}

      {loading && users.length === 0 && (
        <div className={styles.spinner} role="status" aria-label="Cargando usuarios">
          <span className={styles.spinnerDot} />
          <span className={styles.spinnerDot} />
          <span className={styles.spinnerDot} />
        </div>
      )}

      {!loading && !error && users.length === 0 && (
        <p className={styles.empty}>No hay usuarios registrados.</p>
      )}

      {users.length > 0 && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Usuario</th>
                <th scope="col">Nombre y correo</th>
                <th scope="col">Roles</th>
                <th scope="col">Estado</th>
                <th scope="col">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const roles = roleDrafts[user.id] ?? user.roles ?? [];
                const rolesChanged = roleDrafts[user.id]
                  && (roles.length !== (user.roles ?? []).length
                    || roles.some((role) => !(user.roles ?? []).includes(role)));
                const busy = busyUserId === user.id;
                return (
                  <tr key={user.id}>
                    <td className={styles.cellStrong}>{user.nickname}</td>
                    <td>
                      <span className={styles.userName}>{user.name}</span>
                      <span className={styles.userMail}>{user.mail}</span>
                    </td>
                    <td>
                      <fieldset className={styles.roleOptions} disabled={busy}>
                        <legend className={styles.visuallyHidden}>Roles de {user.nickname}</legend>
                        {AVAILABLE_ROLES.map((role) => (
                          <label className={styles.roleOption} key={role}>
                            <input
                              type="checkbox"
                              checked={roles.includes(role)}
                              onChange={(event) => setRoleChecked(user, role, event.target.checked)}
                            />
                            {role}
                          </label>
                        ))}
                      </fieldset>
                      {rolesChanged && (
                        <button
                          type="button"
                          className={styles.saveBtn}
                          onClick={() => handleSaveRoles(user)}
                          disabled={busy || roles.length === 0}
                        >
                          {busy ? 'Guardando…' : 'Guardar roles'}
                        </button>
                      )}
                    </td>
                    <td>
                      <span className={user.active ? styles.statusActive : styles.statusInactive}>
                        {user.active ? 'Activa' : 'Inactiva'}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className={user.active ? styles.deactivateBtn : styles.activateBtn}
                        onClick={() => handleToggleStatus(user)}
                        disabled={busy}
                      >
                        {busy ? 'Guardando…' : user.active ? 'Desactivar' : 'Activar'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {loading && users.length > 0 && <p className={styles.loadingMore} role="status">Actualizando usuarios…</p>}
      {totalPages > 1 && (
        <nav className={styles.pagination} aria-label="Paginación de usuarios">
          <button
            type="button"
            className={styles.pageButton}
            onClick={() => setPage((current) => Math.max(0, current - 1))}
            disabled={page === 0 || loading}
          >
            Anterior
          </button>
          <span aria-live="polite">Página {page + 1} de {totalPages}</span>
          <button
            type="button"
            className={styles.pageButton}
            onClick={() => setPage((current) => Math.min(totalPages - 1, current + 1))}
            disabled={page >= totalPages - 1 || loading}
          >
            Siguiente
          </button>
        </nav>
      )}
    </section>
  );
}

export default UserManagementPanel;
