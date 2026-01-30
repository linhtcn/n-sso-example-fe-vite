import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getUserPermissions } from '../lib/auth';

type RoleItem = { name: string; displayName?: string; description?: string; [k: string]: unknown } | string;
type PermissionItem = { name: string; displayName?: string; resources?: string[]; actions?: string[]; resourceType?: string; [k: string]: unknown } | string;

interface PermissionData {
  userId?: string;
  tokenRoles?: RoleItem[];
  tokenPermissions?: PermissionItem[];
  roles?: string[];
  permissions?: string[];
}

function roleDisplayName(role: RoleItem): string {
  return typeof role === 'string' ? role : (role.displayName || role.name);
}

function roleDescription(role: RoleItem): string | undefined {
  return typeof role === 'object' && role.description ? role.description : undefined;
}

function permissionDisplayName(perm: PermissionItem): string {
  return typeof perm === 'string' ? perm : (perm.displayName || perm.name);
}

function permissionMeta(perm: PermissionItem): string | undefined {
  if (typeof perm === 'string') return undefined;
  const parts = [perm.resourceType, perm.resources?.join(', '), perm.actions?.join(', ')].filter(Boolean);
  return parts.length ? parts.join(' · ') : undefined;
}

const TOKEN_PREVIEW_LENGTH = 48;

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, accessToken, loading, logout, refreshUserToken } = useAuth();
  const [permissionData, setPermissionData] = useState<PermissionData | null>(null);
  const [loadingPermissions, setLoadingPermissions] = useState(false);
  const [tokenExpanded, setTokenExpanded] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [refreshLoading, setRefreshLoading] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user && accessToken) {
      setLoadingPermissions(true);
      getUserPermissions(accessToken)
        .then(setPermissionData)
        .catch((err) => console.error('Failed to load permissions', err))
        .finally(() => setLoadingPermissions(false));
    }
  }, [user, accessToken]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const handleRefreshToken = async () => {
    setRefreshLoading(true);
    try {
      await refreshUserToken();
      setCopySuccess(false);
    } catch (err) {
      console.error('Token refresh failed', err);
    } finally {
      setRefreshLoading(false);
    }
  };

  const copyToken = useCallback(() => {
    if (!accessToken) return;
    navigator.clipboard.writeText(accessToken).then(() => {
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    });
  }, [accessToken]);

  if (loading || !user) {
    return (
      <div className="dashboard dashboard--loading">
        <div className="dashboard__spinner" />
        <p>Loading...</p>
      </div>
    );
  }

  const tokenDisplay = accessToken
    ? tokenExpanded
      ? accessToken
      : `${accessToken.slice(0, TOKEN_PREVIEW_LENGTH)}...`
    : '—';

  return (
    <div className="dashboard">
      <header className="dashboard__header">
        <h1 className="dashboard__title">Dashboard</h1>
        <p className="dashboard__subtitle">Signed in as {user.displayName || user.name}</p>
      </header>

      <section className="dashboard__section card">
        <h2 className="card__title">Profile</h2>
        <div className="info-grid">
          <span className="info-grid__label">Name</span>
          <span className="info-grid__value">{user.displayName || user.name}</span>
          <span className="info-grid__label">Username</span>
          <span className="info-grid__value">{user.name}</span>
          <span className="info-grid__label">Email</span>
          <span className="info-grid__value">{user.email || '—'}</span>
          {user.phone && (
            <>
              <span className="info-grid__label">Phone</span>
              <span className="info-grid__value">{user.phone}</span>
            </>
          )}
          <span className="info-grid__label">Organization</span>
          <span className="info-grid__value">{user.owner}</span>
          <span className="info-grid__label">Type</span>
          <span className="info-grid__value">{user.type}</span>
          <span className="info-grid__label">Admin</span>
          <span className="info-grid__value">
            <span className={`badge badge--${user.isAdmin ? 'success' : 'neutral'}`}>
              {user.isAdmin ? 'Yes' : 'No'}
            </span>
          </span>
        </div>
      </section>

      <section className="dashboard__section card">
        <h2 className="card__title">Access token</h2>
        <div className="token-box">
          <code className="token-box__value" title={accessToken || undefined}>
            {tokenDisplay}
          </code>
          <div className="token-box__actions">
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => setTokenExpanded((e) => !e)}
            >
              {tokenExpanded ? 'Show less' : 'Show more'}
            </button>
            <button type="button" className="btn btn--secondary btn--sm" onClick={copyToken}>
              {copySuccess ? 'Copied!' : 'Copy'}
            </button>
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={handleRefreshToken}
              disabled={refreshLoading}
            >
              {refreshLoading ? 'Refreshing...' : 'Refresh token'}
            </button>
          </div>
        </div>
      </section>

      <section className="dashboard__section card">
        <h2 className="card__title">Roles & permissions</h2>
        {loadingPermissions ? (
          <div className="dashboard__loading">Loading roles and permissions...</div>
        ) : permissionData ? (
          <div className="roles-permissions">
            <div className="roles-permissions__block">
              <h3 className="roles-permissions__heading">Roles</h3>
              {permissionData.tokenRoles && permissionData.tokenRoles.length > 0 ? (
                <ul className="role-list">
                  {permissionData.tokenRoles.map((role, i) => (
                    <li key={String(typeof role === 'object' ? role.name : role) + i} className="role-item">
                      <span className="role-item__name">{roleDisplayName(role)}</span>
                      {roleDescription(role) && (
                        <span className="role-item__desc">{roleDescription(role)}</span>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="roles-permissions__empty">No roles assigned</p>
              )}
            </div>
            <div className="roles-permissions__block">
              <h3 className="roles-permissions__heading">Permissions</h3>
              {permissionData.tokenPermissions && permissionData.tokenPermissions.length > 0 ? (
                <ul className="permission-list">
                  {permissionData.tokenPermissions.map((perm, i) => (
                    <li key={String(typeof perm === 'object' ? perm.name : perm) + i} className="permission-item">
                      <span className="permission-item__name">{permissionDisplayName(perm)}</span>
                      {permissionMeta(perm) && (
                        <span className="permission-item__meta">{permissionMeta(perm)}</span>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="roles-permissions__empty">No permissions assigned</p>
              )}
            </div>
          </div>
        ) : (
          <p className="roles-permissions__empty">Could not load roles and permissions</p>
        )}
      </section>

      <section className="dashboard__section card">
        <h2 className="card__title">Actions</h2>
        <div className="button-group">
          <button type="button" className="btn btn--danger" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </section>
    </div>
  );
}
