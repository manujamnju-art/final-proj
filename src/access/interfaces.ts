export type AccessRole = 'visitor' | 'traveler' | 'editor' | 'administrator'

export type AccessPermission =
  | 'places:view'
  | 'places:search'
  | 'places:save'
  | 'places:edit'
  | 'places:manage'
  | 'transport:view'
  | 'transport:book'
  | 'history:view'
  | 'history:edit'

export interface AccessPrincipal {
  id: string
  role: AccessRole
  isAuthenticated: boolean
}

export interface AccessRule {
  role: AccessRole
  permissions: readonly AccessPermission[]
}

export interface AccessRequest {
  principal: AccessPrincipal
  permission: AccessPermission
}

export interface AccessDecision {
  allowed: boolean
  reason: string
}
