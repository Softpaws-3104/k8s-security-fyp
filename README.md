# KubeSentinel
### Kubernetes Security Monitoring, Vulnerability Assessment & Hardening

KubeSentinel is a practical Kubernetes security project that combines cluster security hardening, vulnerability assessment, network isolation, access control, and runtime threat detection. It also includes a web dashboard with a React frontend and FastAPI backend for viewing Kubernetes cluster information and Falco security events.

> **Project type:** Final-year B.Tech CSE project  
> **Environment:** Kali Linux, Kind, Kubernetes  
> **Repository:** [Softpaws-3104/k8s-security-fyp](https://github.com/Softpaws-3104/k8s-security-fyp)

---

## 1. Project Overview

Kubernetes environments need protection at multiple layers. KubeSentinel demonstrates a layered security approach by combining:

- **Network security:** Calico NetworkPolicies to control pod-to-pod communication.
- **Access control:** Kubernetes RBAC configured around least privilege.
- **Workload security:** Pod Security Admission (PSA) and hardened container security contexts.
- **Vulnerability assessment:** Baseline scanning with Trivy, Kubescape, and kube-bench.
- **Runtime monitoring:** Falco rules to detect selected suspicious activity inside containers.
- **Dashboard:** React frontend and FastAPI backend for presenting cluster information and runtime events.

The project is developed and tested in a local Kubernetes environment using Kind.

## 2. Project Objectives

1. Build a local Kubernetes environment for security assessment.
2. Identify insecure Kubernetes configurations and workloads.
3. Enforce network segmentation with Calico NetworkPolicies.
4. Apply least-privilege Kubernetes RBAC.
5. Enforce restricted Pod Security Admission standards.
6. Harden container workloads.
7. Assess the environment with Kubernetes security scanning tools.
8. Monitor runtime activity using Falco.
9. Present selected cluster and security-event information through a dashboard.
10. Record test results, limitations, and supporting evidence.

## 3. Technology Stack

| Technology | Purpose |
|---|---|
| Kali Linux | Development and security testing environment |
| Kubernetes v1.34.0 | Container orchestration |
| Kind | Local Kubernetes cluster |
| Calico v3.33.0 | Container networking and NetworkPolicy enforcement |
| Falco v0.45.2 | Runtime security monitoring |
| containerd 2.1.3 | Container runtime in the Kind node |
| kubectl | Kubernetes cluster management |
| Helm | Falco deployment management |
| Trivy | Vulnerability scanning |
| Kubescape | Kubernetes security posture assessment |
| kube-bench | Kubernetes benchmark checks |
| Python and FastAPI | Dashboard backend API |
| React and Vite | Dashboard frontend |
| Recharts | Dashboard charts |
| Git and GitHub | Version control and project hosting |

## 4. System Architecture

```mermaid
flowchart TD
    A["Kali Linux"] --> B["Kind Kubernetes Cluster"]
    B --> C["Calico CNI and NetworkPolicies"]
    B --> D["Kubernetes Workloads"]
    B --> E["RBAC and Pod Security Admission"]
    B --> F["Falco Runtime Monitoring"]
    F --> G["Falco Security Events"]
    D --> H["Kubernetes API"]
    E --> H
    C --> I["Network Isolation Tests"]
    H --> J["FastAPI Backend"]
    G --> J
    J --> K["React Dashboard"]
    I --> L["Evidence and Assessment Reports"]
    K --> L
```

The dashboard backend reads Kubernetes information through the Kubernetes Python client and retrieves Falco events from Falco pod logs. The frontend communicates with the backend API.

## 5. Dashboard

KubeSentinel includes a web dashboard built with:

- **Frontend:** React, Vite, Tailwind CSS, Recharts, and Lucide React.
- **Backend:** Python and FastAPI.
- **Kubernetes data:** Kubernetes Python client using the configured kubeconfig.
- **Runtime events:** Falco pod logs from the `falco` namespace.

### Backend API endpoints

| Endpoint | Purpose |
|---|---|
| `GET /` | Basic API status |
| `GET /api/health` | Backend health and Kubernetes connection status |
| `GET /api/cluster/nodes` | Retrieves Kubernetes node information |
| `GET /api/cluster/pods` | Retrieves pod information across namespaces |
| `GET /api/security/events` | Retrieves parsed Falco security events |
| `GET /api/network/policies` | Retrieves Kubernetes NetworkPolicy information |
| `GET /api/rbac/overview` | Retrieves Roles, ClusterRoles, RoleBindings and ClusterRoleBindings |

The cluster node and pod endpoints query the Kubernetes API. The security-events endpoint reads Falco pod logs and parses JSON-formatted events.

**Implementation note:** The backend health endpoint was verified to report a healthy service and an active Kubernetes connection during testing. Dashboard metrics that still use demo data are identified as a remaining limitation.

## 6. Environment Configuration

| Component | Configuration |
|---|---|
| Operating system | Kali Linux |
| Cluster platform | Kind |
| Kubernetes version | v1.34.0 |
| Network plugin | Calico v3.33.0 |
| Runtime monitoring | Falco v0.45.2 |
| Container runtime | containerd 2.1.3 |
| Cluster name | calico-cluster |

## 7. Security Controls and Test Results

### 7.1 NetworkPolicy testing

Four active connectivity tests were conducted across `k8s-net-hardened` and `k8s-net-test`, using TCP port 8080.

| Test | Expected result | Observed result |
|---|---|---|
| Authorized client to server in hardened namespace | Allowed | Successful |
| Unauthorized client to server in hardened namespace | Blocked | Timed out |
| Authorized client to server in test namespace | Allowed | Successful |
| Unauthorized client to server in test namespace | Blocked | Timed out |

**Result:** 4/4 expected outcomes. Both namespaces currently have equivalent NetworkPolicy behavior.

### 7.2 RBAC testing

### 7.2 RBAC testing

Two ServiceAccounts were tested: `test-reader` in `k8s-net-test` and `app-service` in `rbac-lab`.

| Operation | Observed result |
|---|---|
| Read pods in own namespace | Allowed |
| Create pods in own namespace | Denied |
| Delete pods in own namespace | Denied |
| Read pods in another namespace | Denied |

**Result:** 8/8 authorization checks passed across both ServiceAccounts.

### 7.3 Pod Security Admission and workload hardening

- A privileged test pod was rejected under the restricted Pod Security Admission profile.
- The hardened pod successfully ran with restricted security settings.
- The hardened configuration includes non-root execution, disabled privilege escalation, dropped capabilities, a read-only root filesystem, and RuntimeDefault seccomp.

### 7.4 Falco runtime detection

Falco 0.45.2 was deployed using Helm chart 9.2.2. Three custom runtime detection rules were tested:

| Custom rule | Test activity | Result |
|---|---|---|
| Shell Spawned in Container | Shell execution in a test container | Detected |
| Package Manager Executed in Container | `apt-get --version` in a test container | Detected |
| Sensitive File Access in Container | Access to `/etc/shadow` | Detected |

**Result:** 3/3 custom rules successfully generated expected events.

The backend event endpoint also returned these events from live Falco logs.

**Testing limitation:** The package-manager test verified process execution detection, not successful package installation. Falco artifact installation and follow functionality were disabled after GHCR rate-limit errors prevented artifact downloads.

Evidence:
- `evidence/m6-falco/`
- `evidence/m11-falco-runtime/`

### 7.5 Vulnerability and configuration assessment

The project includes baseline assessment work using:

- Trivy for vulnerability scanning.
- Kubescape for Kubernetes security posture assessment.
- kube-bench for Kubernetes benchmark checks.

Evidence: `evidence/m9-baseline/`

## 8. Project Milestones

| Milestone | Work completed | Status |
|---|---|---|
| M1–M5 | Environment setup, Calico networking, RBAC, workload hardening, and Falco deployment | Completed |
| M6 | Controlled security testing and detection validation | Completed |
| M7 | Live Kubernetes nodes and pods monitoring | Completed |
| M8 | Network Security monitoring and dashboard integration | Completed |
| M9 | RBAC and Access Control monitoring and dashboard integration | Completed |
| M10 | Security testing, Falco validation, backend and frontend integration verification, and documentation updates | Completed |
| M11 | Final documentation, research results, and project demonstration | Upcoming |

Final assessment report: `reports/final-kubernetes-security-assessment.md`

## 9. Repository Structure

```text
k8s-security-fyp/
├── attack-scripts/
├── backend/
│   └── main.py
├── backups/
├── docs/
├── evidence/
│   ├── m6-falco/
│   ├── m6-network/
│   ├── m6-security/
│   ├── m8-demo/
│   ├── m9-baseline/
│   ├── m10-attacks/
│   └── m11-falco-runtime/
├── falco/
├── frontend/
├── hardened/
├── reports/
├── vulnerable/
├── kind-calico-config.yaml
├── kind-config.yaml
├── .gitignore
└── README.md
```

This is a high-level view of the repository. Refer to the folders in the repository for the complete set of manifests, scripts, evidence, and reports.

## 10. Getting Started

### Prerequisites

The local lab requires Kali Linux (or a compatible Linux environment), Docker, Kind, kubectl, Helm, and Git. The dashboard additionally requires Python and Node.js/npm.

### Clone the repository

```bash
git clone https://github.com/Softpaws-3104/k8s-security-fyp.git
cd k8s-security-fyp
```

### Create the Kind cluster

Use the repository's Kind configuration:

```bash
kind create cluster --name calico-cluster --config kind-calico-config.yaml
```

### Install Calico

Follow the official Calico instructions for Kind:

https://docs.tigera.io/calico/latest/getting-started/kubernetes/kind

### Verify the cluster

```bash
kubectl get nodes
kubectl get pods -A
kubectl get networkpolicies -A
kubectl get roles,rolebindings -A
kubectl get pods -n falco
```

### Run the dashboard

The dashboard has separate backend and frontend components. Install dependencies using the project files in `backend/` and `frontend/`, then start each component using its configured run scripts and environment.

The backend requires access to a configured Kubernetes cluster through kubeconfig. Falco event retrieval requires the relevant Falco pod to be available in the `falco` namespace.

## 11. Security Recommendations

- Apply least-privilege RBAC permissions.
- Avoid privileged containers unless strictly required.
- Run containers as non-root users.
- Disable privilege escalation.
- Drop unnecessary Linux capabilities.
- Enforce Pod Security Admission restricted policies.
- Use NetworkPolicies to restrict unnecessary communication.
- Monitor container activity using runtime security tools.
- Regularly review Kubernetes configuration and security logs.

## 12. Current Limitations and Future Scope

Current known limitations:

- The package-manager test verified process execution detection, not successful package installation.
- Falco artifact installation and follow functionality were disabled after GHCR rate-limit errors.
- Overview and Reports pages still require final browser-level verification.
- Continuous 15-second dashboard refresh behavior requires final observation.
- Some dashboard indicators may still use demo metrics; not every displayed metric has been confirmed as live.
- Dashboard operation depends on the Kubernetes cluster, kubeconfig, and Falco resources being available.

Potential future improvements:

- Add richer dashboard filtering and event analysis.
- Add centralized logging and alerting.
- Automate vulnerability and configuration scanning.
- Integrate security checks into CI/CD.
- Expand controlled attack simulation scenarios.

## 13. Security Disclaimer

This project is intended for educational and authorized security testing purposes only. Vulnerable configurations and attack simulations should be used exclusively in controlled environments. Do not deploy intentionally vulnerable manifests to production clusters.

## 14. Author

**Madhur Kanoje**  
B.Tech – Computer Science and Engineering

GitHub: [Softpaws-3104](https://github.com/Softpaws-3104)  
Project: [KubeSentinel – Kubernetes Security FYP](https://github.com/Softpaws-3104/k8s-security-fyp)
