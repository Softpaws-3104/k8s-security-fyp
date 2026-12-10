# KubeSentinel – RBAC and Access Control Monitoring

## 1. Overview

KubeSentinel includes a Role-Based Access Control (RBAC) monitoring module for Kubernetes clusters. It collects information about roles, cluster roles, role bindings and cluster role bindings.

The purpose is to provide visibility into permission assignments and identify potentially broad permissions that require security review.

The module is monitoring-only. It does not create, modify or delete Kubernetes RBAC resources.

## 2. Objectives

- Monitor namespace-scoped Roles and RoleBindings.
- Monitor cluster-wide ClusterRoles and ClusterRoleBindings.
- Display the subjects receiving permissions.
- Identify roles containing wildcard permissions.
- Count bindings referencing the highly privileged `cluster-admin` role.
- Present live RBAC information through the KubeSentinel dashboard.

## 3. Kubernetes RBAC Concepts

### Role
A Role defines permissions within a specific Kubernetes namespace.

### ClusterRole
A ClusterRole defines permissions at cluster scope. It can also be referenced by a RoleBinding to grant permissions within a namespace.

### RoleBinding
A RoleBinding grants the permissions of a Role or referenced ClusterRole to users, groups or ServiceAccounts within a particular namespace.

### ClusterRoleBinding
A ClusterRoleBinding grants the referenced ClusterRole permissions across the cluster.

### ServiceAccount
A ServiceAccount provides an identity for processes running inside Kubernetes Pods.

## 4. Implementation Architecture

The RBAC monitoring module uses:

- Kubernetes Python client to retrieve RBAC resources.
- FastAPI to expose the collected information through a REST API.
- React to display the results in the frontend.
- Kubernetes RBAC API resources as the source of live data.

### Data flow

1. The backend connects to the Kubernetes cluster using its configured Kubernetes credentials.
2. The Kubernetes RBAC API is queried for Roles, ClusterRoles, RoleBindings and ClusterRoleBindings.
3. The backend serializes the resource information into JSON.
4. The frontend requests the RBAC overview endpoint.
5. The dashboard displays summary metrics, permission rules and subject assignments.
6. The frontend refreshes the information periodically.

## 5. API Endpoint

**Endpoint:** `GET /api/rbac/overview`

The endpoint provides:

- Namespaced Roles and their permission rules.
- ClusterRoles and their permission rules.
- RoleBindings and their role references and subjects.
- ClusterRoleBindings and their role references and subjects.
- Summary metrics for RBAC resources.
- Broad-permission role count.
- Cluster-admin binding count.
- Data source indicator.

The endpoint returns live cluster data when Kubernetes connectivity is available.

## 6. Verified Cluster Results

The following results were obtained from the live API during project validation on 10 December 2026.

| Metric | Observed value |
|---|---:|
| Total Roles | 14 |
| Total ClusterRoles | 75 |
| Total RoleBindings | 14 |
| Total ClusterRoleBindings | 61 |
| Broad-permission Roles | 9 |
| Cluster-admin Bindings | 2 |

**Data source:** Live Kubernetes cluster.

These values represent the cluster state at the time of testing and may change as resources are added or removed.

## 7. Permission Analysis

The backend identifies broad permissions using wildcard values in permission rules, including API groups, resources and verbs.

A broad-permission role is a review indicator, not proof of a vulnerability or active misuse.

A role definition does not by itself establish which identities receive its permissions. Role and ClusterRole assignments must also be examined through their respective bindings.

The `cluster-admin` role provides highly privileged access. Bindings referencing it should be reviewed to verify that the assigned subjects require that level of access.

## 8. Previously Tested ServiceAccounts

Two project ServiceAccounts were inspected using Kubernetes authorization checks:

- `k8s-net-test:test-reader`
- `rbac-lab:app-service`

The inspected effective permission lists showed Pod `get`, `list` and `watch` access, along with standard API discovery and self-subject access-review permissions.

These observations apply to the inspected accounts and cluster state at the time of testing. They should not be generalized to every ServiceAccount.

## 9. Validation

The backend health endpoint was tested:

`GET /api/health`

Observed response:

- Status: `healthy`
- Service: `KubeSentinel Backend`
- Kubernetes connected: `true`
- Data mode: `live`

The RBAC endpoint was also tested using:

```bash
curl -s http://127.0.0.1:8000/api/rbac/overview | python -m json.tool
```

A summary-only validation confirmed the six metrics listed in Section 6 and the `live` data source.

## 10. Security Recommendations

1. Apply least-privilege permissions to users and ServiceAccounts.
2. Review wildcard permissions and justify their use.
3. Restrict `cluster-admin` assignments to trusted administrators who require them.
4. Prefer namespace-scoped RoleBindings where cluster-wide access is unnecessary.
5. Periodically audit ServiceAccount permissions.
6. Review RBAC changes as part of cluster security maintenance.

## 11. Limitations

- The module provides visibility and monitoring; it does not automatically remediate permissions.
- Broad-permission flags are indicators for manual review.
- Resource counts describe the cluster at the time of collection.
- Effective permissions can be affected by multiple bindings and must be evaluated in context.
- The dashboard depends on backend availability and Kubernetes API access.

## 12. Conclusion

The KubeSentinel RBAC monitoring module successfully retrieves live Kubernetes RBAC resources through FastAPI and provides a structured overview for the React dashboard.

The verified implementation provides visibility into namespace and cluster-level permissions, role assignments, broad permission rules and cluster-admin bindings. It supports security auditing and helps administrators identify permissions that may require further review.
