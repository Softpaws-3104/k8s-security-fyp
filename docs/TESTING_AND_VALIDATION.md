# Testing and Validation – KubeSentinel

## 1. Introduction

This document describes the testing and validation activities performed for the KubeSentinel Kubernetes Security Monitoring project.

The purpose of testing is to verify Kubernetes connectivity, backend API functionality, frontend monitoring, network security configurations, Role-Based Access Control (RBAC), and runtime threat detection.

Testing results are classified as:

- **Verified:** Test results confirmed during project development.
- **Pending:** Requires additional execution and evidence collection.

---

## 2. Testing Environment

| Component | Configuration |
|---|---|
| Operating System | Kali Linux |
| Virtualization | Oracle VirtualBox |
| Kubernetes Distribution | kind |
| Kubernetes Version | v1.34.0 |
| Container Runtime | containerd 2.1.3 |
| Networking | Calico |
| Runtime Security | Falco 0.45.2 |
| Backend | Python FastAPI |
| Frontend | React, Vite and Tailwind CSS |
| Kubernetes Python Client | Kubernetes Python client |

---

## 3. Backend and Kubernetes Connectivity Testing

### Test Case 1: Backend Health Check

**Objective:** Verify that the FastAPI backend is operational and connected to Kubernetes.

**Endpoint:**
`GET /api/health`

**Verified Result:**

```json
{
  "status": "healthy",
  "service": "KubeSentinel Backend",
  "kubernetes_connected": true,
  "data_mode": "live"
}
```

**Expected Result:** Backend should return a healthy status and confirm Kubernetes connectivity.

**Actual Result:** Backend returned a healthy status with live Kubernetes connectivity.

**Status:** VERIFIED – PASS

### Test Case 2: Kubernetes Node Monitoring

**Objective:** Verify that the backend and frontend can retrieve Kubernetes node information.

**Endpoint:**
`GET /api/cluster/nodes`

**Expected Result:**
- Retrieve Kubernetes node information.
- Display node status and relevant details.
- Reflect live cluster information.

**Actual Result:** Node monitoring was integrated into the dashboard and its functionality was confirmed during development.

**Status:** VERIFIED – PASS

### Test Case 3: Kubernetes Pod Monitoring

**Objective:** Verify pod monitoring and health information.

**Endpoint:**
`GET /api/cluster/pods`

**Expected Result:**
- Retrieve pod names and namespaces.
- Display pod status and node assignment.
- Display container readiness and restart counts.
- Identify pod health.

**Actual Result:** Pod monitoring was integrated with namespace filtering, search, readiness, restart counts, and health indicators.

**Status:** VERIFIED – PASS

---

## 4. Network Security Testing

### Test Case 4: NetworkPolicy Discovery

**Objective:** Verify that Kubernetes NetworkPolicies are retrieved from the cluster.

**Endpoint:**
`GET /api/network/policies`

**Verified Cluster Results:**

Four NetworkPolicies were discovered across two namespaces.

| Namespace | NetworkPolicy |
|---|---|
| k8s-net-hardened | allow-client-to-server |
| k8s-net-hardened | deny-server-ingress |
| k8s-net-test | allow-client-to-server |
| k8s-net-test | deny-server-ingress |

**Verified Configuration:**

- Client-to-server traffic is permitted on TCP port 8080 by the matching allow policy.
- The deny-server-ingress policies isolate selected server pods for ingress.
- The two namespaces currently contain equivalent policy configurations.
- No egress policy was identified in these four policies.

**Actual Result:** Backend successfully retrieved four live NetworkPolicies.

**Status:** VERIFIED – PASS

### Test Case 5: Network Traffic Allow and Deny Validation

**Objective:** Verify whether Kubernetes NetworkPolicies enforce the expected traffic restrictions.

**Test Environment:** `k8s-net-hardened` and `k8s-net-test`.

**Test Results:**

| Namespace | Client | Destination | Result |
|---|---|---|---|
| k8s-net-hardened | net-client | net-server:8080 | Allowed |
| k8s-net-hardened | unauthorized-client | net-server:8080 | Blocked |
| k8s-net-test | net-client | net-server:8080 | Allowed |
| k8s-net-test | unauthorized-client | net-server:8080 | Blocked |

**Observed Results:**

1. The authorized client in `k8s-net-hardened` successfully accessed the HTTP server.
2. The unauthorized client in `k8s-net-hardened` timed out.
3. The authorized client in `k8s-net-test` successfully accessed the HTTP server.
4. The unauthorized client in `k8s-net-test` timed out.

**Expected Result:** Authorized traffic should be permitted, while unauthorized ingress traffic should be blocked.

**Actual Result:** All four tests produced the expected outcomes.

**Status:** VERIFIED – PASS

**Conclusion:** Both namespaces successfully enforced the tested ingress restrictions. Their current NetworkPolicy configurations produced equivalent results.
---

## 5. RBAC and Access Control Testing

### Test Case 6: RBAC Resource Discovery

**Objective:** Verify retrieval of Roles, ClusterRoles, RoleBindings and ClusterRoleBindings.

**Endpoint:**
`GET /api/rbac/overview`

**Verified Results:**

| Resource | Count |
|---|---:|
| Roles | 14 |
| ClusterRoles | 75 |
| RoleBindings | 14 |
| ClusterRoleBindings | 61 |
| Broad-permission Roles | 9 |
| Cluster-admin bindings | 2 |

**Actual Result:** The backend returned valid JSON containing live RBAC information.

**Status:** VERIFIED – PASS

### Test Case 7: Namespace-Scoped ServiceAccount Permissions

**Objective:** Verify permissions granted to selected ServiceAccounts.

**Tested ServiceAccounts:**

1. `test-reader` in namespace `k8s-net-test`
2. `app-service` in namespace `rbac-lab`

**Verified Permissions:**

Both inspected accounts had the following Pod permissions:

- get
- list
- watch

The inspected effective-permission output also included standard self-subject access-review and API discovery permissions.

**Actual Result:** The inspected accounts showed read-only Pod access rather than broad administrative access.

**Status:** VERIFIED – PASS

**Note:** These results describe the inspected accounts and current cluster configuration. Additional bindings could change their effective permissions.

### Test Case 8: RBAC Privilege Enforcement

**Objective:** Verify that Kubernetes prevents ServiceAccounts from performing unauthorized operations.

**Tested ServiceAccounts:**
- `test-reader` in `k8s-net-test`
- `app-service` in `rbac-lab`

**Verified Test Results:**

| Operation | test-reader | app-service |
|---|---|---|
| Read Pods in own namespace | Allowed | Allowed |
| Create Pods in own namespace | Denied | Denied |
| Delete Pods in own namespace | Denied | Denied |
| Read Pods in the other namespace | Denied | Denied |

**Actual Result:** Both ServiceAccounts successfully passed all four authorization checks.

**Conclusion:** The inspected ServiceAccounts have restricted, namespace-scoped Pod read access. Unauthorized Pod creation, deletion, and cross-namespace Pod reading were denied.

**Status:** VERIFIED – PASS (8/8 authorization checks)
---

## 6. Runtime Threat Detection Testing

### Test Case 9: Falco Deployment and Custom Rules

**Objective:** Verify the deployment and configuration of Falco runtime security monitoring.

**Verified Configuration:**

| Component | Version / Configuration |
|---|---|
| Falco | 0.45.2 |
| Helm Chart | 9.2.2 |
| Driver | modern_ebpf |
| Custom Rules File | falco/custom-rules.yaml |
| Helm Values File | falco/custom-rules-values.yaml |
| Sensitive File Rule | `open_read and container and fd.name = /etc/shadow` |
| Rule Matching | all |
| Artifact Installation | Disabled after GHCR rate-limit errors |
| DaemonSet Status | 1/1 Ready |
| Rule Schema Validation | Successful |

**Custom Detection Rules:**

1. Shell Spawned in Container
2. Package Manager Executed in Container
3. Sensitive File Access in Container

**Deployment Recovery:**

During the Helm upgrade, Falco's artifact installation encountered HTTP 429 (Too Many Requests) responses from GitHub Container Registry (GHCR). Artifact installation and following were subsequently disabled to allow Falco to start using its available rules and custom configuration.

**Actual Result:** Falco successfully deployed and its DaemonSet reached 1/1 Ready. All three custom rules were retained and subsequently verified through runtime tests.

**Status:** VERIFIED – DEPLOYMENT PASS

### Test Case 10: Falco Runtime Detection

**Objective:** Verify that Falco detects suspicious runtime activities inside Kubernetes containers using custom detection rules.

**Test Environment:** Kubernetes kind cluster with Falco 0.45.2 and custom runtime detection rules.

**Test Results:**

| Test | Test Activity | Detected Rule | Result |
|---|---|---|---|
| 1 | Shell execution inside `net-client` | Shell Spawned in Container | PASS |
| 2 | APT version command inside `nginx-demo` | Package Manager Executed in Container | PASS |
| 3 | Read access to `/etc/shadow` inside `nginx-demo` | Sensitive File Access in Container | PASS |

**Observed Results:**

1. Shell execution was detected in pod `net-client`, namespace `k8s-net-hardened`, with process metadata and container information.
2. The `apt-get --version` command was detected in pod `nginx-demo`, namespace `default`.
3. Access to `/etc/shadow` was detected in pod `nginx-demo`, namespace `default`. Both the custom rule and Falco's built-in sensitive-file detection rule generated warnings.

**Detection Evidence:**

- Event source: `syscall`
- Event priority: Warning
- Kubernetes pod and namespace metadata: Present
- Container information: Present
- Process and command information: Present

**Actual Result:** All three custom Falco detection rules successfully generated their expected runtime warning events.

**Conclusion:** Falco successfully monitored container runtime activity and detected shell execution, package manager execution, and sensitive-file access using the configured custom rules.

**Status:** VERIFIED – PASS (3/3 custom detection rules)

**Additional Integration Validation:**

The backend endpoint `GET /api/security/events?limit=100` and frontend Threat Detection page require separate end-to-end verification. Successful Falco log detection alone does not establish that the backend and frontend display every event correctly.
---
## 7. Frontend Integration Testing

### Test Case 11: Dashboard and Monitoring Pages

**Objective:** Verify that the React frontend displays live Kubernetes and security monitoring information retrieved from the FastAPI backend.

**Implemented Dashboard Sections:**

- Overview
- Threat Detection
- Kubernetes
- Network Security
- Access Control
- Reports

**Verified During Development:**

1. **Kubernetes Monitoring**
   - Node and pod monitoring implemented.
   - Kubernetes information displayed in the frontend.
   - Production build completed successfully.

2. **Threat Detection**
   - Threat Detection page verified in the browser.
   - Live Falco events retrieved from `/api/security/events?limit=100`.
   - Dashboard displayed 20 events during verification.
   - Auto-refresh configured for every 15 seconds.
   - Custom Falco detection events verified through backend integration.
   - Host-level events were also observed and identified separately from Kubernetes container events.

3. **Network Security**
   - Network Security page verified in the browser.
   - Four live NetworkPolicies displayed.
   - Two namespaces covered: `k8s-net-hardened` and `k8s-net-test`.
   - Ingress policies, selectors, isolation status and rules displayed correctly.
   - Egress policies: 0.

4. **Access Control**
   - Access Control page verified in the browser.
   - Live RBAC information retrieved from `/api/rbac/overview`.
   - Displayed 14 Roles, 75 ClusterRoles, 14 RoleBindings and 61 ClusterRoleBindings.
   - Broad permission roles: 9.
   - Cluster-admin bindings: 2.
   - Namespace-level role information displayed.

**Additional Backend Verification:**

- Backend health endpoint returned a healthy status.
- Kubernetes API connection confirmed.
- Backend monitoring endpoints returned live data.
- Frontend production build completed successfully after React hook and Vite configuration corrections.

**Remaining Verification:**

- Overview and Reports pages require final browser-level verification.
- The 15-second polling configuration is implemented; continuous refresh behaviour should receive a final observation test.
- The dashboard's remaining demo or mixed-data indicators require review before claiming that every dashboard metric is live.

**Result:** Threat Detection, Kubernetes, Network Security and Access Control monitoring have been verified. Overview and Reports remain outside the completed end-to-end verification scope.

**Status:** PARTIALLY VERIFIED — CORE MONITORING PAGES VERIFIED
---

## 8. Test Summary

| Test Area | Status |
|---|---|
| Backend health and Kubernetes connectivity | PASS |
| Node monitoring | PASS |
| Pod monitoring | PASS |
| NetworkPolicy discovery | PASS |
| Network traffic allow/deny validation | PENDING |
| RBAC resource discovery | PASS |
| ServiceAccount permission inspection | PASS |
| RBAC privilege enforcement | PENDING |
| Falco custom rule configuration | PASS |
| Falco runtime detection | PENDING |
| Frontend production build | PASS |
| Final browser integration verification | PENDING |

---

## 9. Known Limitations

1. NetworkPolicy discovery confirms configuration but does not independently prove actual packet delivery or blocking.
2. Both test and hardened namespaces currently have equivalent NetworkPolicy configurations.
3. Effective permissions can change when additional RoleBindings or ClusterRoleBindings are added.
4. Falco rule validation does not independently establish successful runtime detection.
5. End-to-end browser verification is still required for the repaired Access Control page.
6. Additional active security tests are needed to validate enforcement rather than configuration alone.

---

## 10. Conclusion

KubeSentinel has successfully implemented and verified its core Kubernetes monitoring integrations, including backend connectivity, node and pod monitoring, NetworkPolicy discovery, and RBAC resource monitoring.

Falco custom rule configuration has also passed schema validation.

Further validation is required for active network traffic enforcement, RBAC privilege restrictions, runtime threat detection, and complete frontend integration.

These remaining tests will provide stronger evidence of the application's security monitoring and validation capabilities.

---

**Project:** KubeSentinel – Kubernetes Security Monitoring
**Document:** Testing and Validation
**Environment:** Kali Linux, kind, Calico and Falco
**Development Stage:** Testing and Validation
