import type {
  AccessDecision,
  AccessPermission,
  AccessRequest,
  AccessRole,
  AccessRule,
} from './interfaces'

export const ACCESS_RULES: readonly AccessRule[] = [
  {
    role: 'visitor',
    permissions: ['places:view', 'places:search', 'transport:view', 'history:view'],
  },
  {
    role: 'traveler',
    permissions: [
      'places:view',
      'places:search',
      'places:save',
      'transport:view',
      'transport:book',
      'history:view',
    ],
  },
  {
    role: 'editor',
    permissions: [
      'places:view',
      'places:search',
      'places:save',
      'places:edit',
      'transport:view',
      'history:view',
      'history:edit',
    ],
  },
  {
    role: 'administrator',
    permissions: [
      'places:view',
      'places:search',
      'places:save',
      'places:edit',
      'places:manage',
      'transport:view',
      'transport:book',
      'history:view',
      'history:edit',
    ],
  },
] as const

export function getAccessPermissions(role: AccessRole): readonly AccessPermission[] {
  return ACCESS_RULES.find((rule) => rule.role === role)?.permissions ?? []
}

export function isPermissionGranted(
  role: AccessRole,
  permission: AccessPermission,
): boolean {
  return getAccessPermissions(role).includes(permission)
}

export function evaluateAccess(request: AccessRequest): AccessDecision {
  if (!request.principal.isAuthenticated && request.principal.role !== 'visitor') {
    return { allowed: false, reason: 'Authentication is required for this role.' }
  }

  const allowed = isPermissionGranted(request.principal.role, request.permission)
  return allowed
    ? { allowed: true, reason: 'Permission granted by the access policy.' }
    : { allowed: false, reason: 'The principal role does not have this permission.' }
}
