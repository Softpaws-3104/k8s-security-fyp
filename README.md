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
| `GET /api/health` | Dashboard backend health response |
| `GET /api/cluster/nodes` | Retrieves Kubernetes node information |
| `GET /api/cluster/pods` | Retrieves pod information across namespaces |
| `GET /api/security/events` | Reads and returns parsed Falco events |

The cluster node and pod endpoints query the Kubernetes API. The security-events endpoint reads Falco pod logs and parses JSON-formatted events.

**Implementation note:** The current `/api/health` response contains static status fields. It should not be interpreted as an independent live verification of Kubernetes connectivity.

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

Network communication was tested between authorized and unauthorized workloads.

| Test | Expected result | Observed result |
|---|---|---|
| Authorized client to server on TCP 8080 | Allowed | Successful |
| Unauthorized client to server on TCP 8080 | Blocked | Timed out |
| Authorized client to server on TCP 8081 | Blocked | Timed out |

Evidence: `evidence/m6-network/network-policy-test-results.txt`

### 7.2 RBAC testing

The least-privilege ServiceAccount was tested against Kubernetes API permissions.

| Operation | Observed result |
|---|---|
| List pods | Allowed |
| Get secrets | Denied |
| Create pods | Denied |

The overprivileged ClusterRoleBinding was confirmed absent.

Evidence: `evidence/m6-security/psa-rbac-hardening.txt`

### 7.3 Pod Security Admission and workload hardening

- A privileged test pod was rejected under the restricted Pod Security Admission profile.
- The hardened pod successfully ran with restricted security settings.
- The hardened configuration includes non-root execution, disabled privilege escalation, dropped capabilities, a read-only root filesystem, and RuntimeDefault seccomp.

### 7.4 Falco runtime detection

Falco was deployed to monitor runtime activity in the Kubernetes cluster. Custom rules were used to detect:

- Shell execution inside a container.
- Package-manager process execution inside a container.

Built-in Falco detection of sensitive file access was also verified.

**Testing limitation:** The custom Sensitive File Access in Container rule remains unverified.

**Package-manager test note:** The BusyBox `dpkg --version` test returned an error because the BusyBox applet did not support that option. Falco nevertheless detected the `dpkg` process execution. This confirms process detection, not successful package installation or package management.

Evidence:
- `evidence/m6-falco/controlled-shell-detection.log`
- `evidence/m6-falco/package-manager-detection.log`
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
| M1 – Environment Setup | Kind cluster creation and Kubernetes environment verification | Completed |
| M2 – Kubernetes Network Security | Calico installation and NetworkPolicy testing | Completed |
| M3 – RBAC | ServiceAccounts, Roles, RoleBindings, and permission testing | Completed |
| M4 – Workload Hardening | Security contexts and restricted PSA testing | Completed |
| M5 – Falco Runtime Detection | Falco deployment and custom runtime rules | Completed |
| M6 – Attack Simulation and Detection | Controlled network, RBAC, PSA, and runtime tests | Completed |
| M7 – Security Assessment and Documentation | Assessment results, recommendations, and report | Completed |
| M8 – Final Demonstration and Submission | Demonstration preparation and submission checks | In Progress |
| M9 – Vulnerability Assessment | Trivy, Kubescape, and kube-bench baseline assessment | Completed |
| M10 – Controlled Attack Simulations | Six controlled Kubernetes security test scenarios | Completed |
| M11 – Falco Runtime Detection | Runtime detection validation; one custom rule remains unverified | Completed with limitation |
| M12 – Final Project Verification | Final cluster, configuration, documentation, and evidence checks | In Progress |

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
- The custom Sensitive File Access in Container Falco rule has not yet been verified.
- The package-manager test verified process detection, not successful package installation.
- The dashboard health endpoint currently returns static status fields.
- Dashboard operation depends on the Kubernetes cluster, kubeconfig, and Falco resources being available.

Potential future improvements:
- Verify and refine additional Falco rules.
- Add dashboard filtering and richer event analysis.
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
