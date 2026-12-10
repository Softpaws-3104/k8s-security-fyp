# KubeSentinel
### Kubernetes Security Monitoring, Vulnerability Assessment and Hardening

KubeSentinel is a Kubernetes security project developed as a final-year B.Tech Computer Science and Engineering project. It demonstrates a layered approach to Kubernetes security through network isolation, access control, workload hardening, vulnerability assessment and runtime threat detection.

The project also includes a web-based monitoring dashboard built with React and FastAPI. It presents Kubernetes cluster information and Falco runtime security events.

| Project information | Details |
|---|---|
| Project name | KubeSentinel |
| Project type | Final-year B.Tech CSE project |
| Development environment | Kali Linux |
| Local cluster | Kind |
| Kubernetes version | v1.34.0 |
| Repository | [KubeSentinel on GitHub](https://github.com/Softpaws-3104/k8s-security-fyp) |
| Project guide | Prof. Priyanka Sharma |
| Institution | Lakshmi Narain College of Technology, Bhopal |

---

## 1. Project Overview

Kubernetes environments require security controls at multiple layers. KubeSentinel demonstrates a practical security architecture incorporating:

- **Network security:** Calico Container Network Interface (CNI) and Kubernetes NetworkPolicies.
- **Access control:** Kubernetes Role-Based Access Control (RBAC).
- **Workload security:** Pod Security Admission (PSA) and hardened container security contexts.
- **Vulnerability assessment:** Trivy, Kubescape and kube-bench.
- **Runtime security:** Falco rules for detecting selected suspicious container activity.
- **Monitoring dashboard:** React frontend and FastAPI backend for cluster information and security events.

The system is developed and tested in a local Kubernetes environment using Kind.

## 2. Project Objectives

1. Establish a local Kubernetes security testing environment.
2. Identify insecure Kubernetes configurations and workloads.
3. Implement network segmentation using Calico NetworkPolicies.
4. Apply least-privilege Kubernetes RBAC.
5. Enforce restricted Pod Security Admission policies.
6. Harden container workloads.
7. Assess Kubernetes security configurations using scanning tools.
8. Monitor container runtime activity using Falco.
9. Develop a dashboard for displaying cluster and security information.
10. Document testing results, limitations and supporting evidence.

## 3. Technology Stack

| Technology | Purpose |
|---|---|
| Kali Linux | Development and security testing |
| Kubernetes v1.34.0 | Container orchestration |
| Kind | Local Kubernetes cluster |
| Calico v3.33.0 | Container networking and NetworkPolicy enforcement |
| Falco v0.45.2 | Runtime threat detection |
| Helm chart 9.2.2 | Falco deployment |
| containerd 2.1.3 | Container runtime |
| kubectl | Kubernetes management |
| Trivy | Vulnerability scanning |
| Kubescape | Kubernetes security posture assessment |
| kube-bench | Kubernetes benchmark assessment |
| Python | Backend development |
| FastAPI | Backend REST API |
| React | Frontend interface |
| Vite | Frontend build and development |
| Tailwind CSS | Frontend styling |
| Recharts | Dashboard charts |
| Lucide React | Interface icons |
| Git and GitHub | Version control |

## 4. System Architecture

```mermaid
flowchart TD
    A["Kali Linux"] --> B["Kind Kubernetes Cluster"]

    B --> C["Calico CNI"]
    B --> D["Kubernetes Workloads"]
    B --> E["RBAC and Pod Security Admission"]
    B --> F["Falco Runtime Monitoring"]

    C --> G["NetworkPolicy Enforcement"]
    D --> H["Kubernetes API"]
    E --> H
    F --> I["Falco Security Events"]

    H --> J["FastAPI Backend"]
    I --> J

    J --> K["React Dashboard"]

    G --> L["Security Testing and Evidence"]
    K --> M["Monitoring and Reporting"]
```

The FastAPI backend communicates with Kubernetes using the Kubernetes Python client and retrieves runtime security events from Falco pod logs.

The React frontend communicates with the backend through REST API endpoints.

## 5. Dashboard

The dashboard provides pages for:

- Overview
- Recent Events
- Threat Detection
- Kubernetes monitoring
- Network Security
- Access Control and RBAC
- Reports
- Settings

### Frontend

- React
- Vite
- Tailwind CSS
- Recharts
- Lucide React

### Backend

- Python
- FastAPI
- Kubernetes Python client

### Backend API endpoints

| Endpoint | Purpose |
|---|---|
| `GET /` | Basic API status |
| `GET /api/health` | Backend and Kubernetes health |
| `GET /api/cluster/nodes` | Kubernetes node information |
| `GET /api/cluster/pods` | Pod information across namespaces |
| `GET /api/security/events` | Parsed Falco security events |
| `GET /api/network/policies` | Kubernetes NetworkPolicy information |
| `GET /api/rbac/overview` | RBAC resource overview |

**Data accuracy:** The backend health, node, pod, NetworkPolicy and Falco endpoints were verified against the local cluster during testing. Some Overview dashboard indicators use illustrative demo data and must not be interpreted as live cluster measurements.

## 6. Environment Configuration

The tested environment includes:

| Component | Verified configuration |
|---|---|
| Operating system | Kali Linux |
| Cluster platform | Kind |
| Cluster name | `calico-cluster` |
| Kubernetes | v1.34.0 |
| Network plugin | Calico v3.33.0 |
| Runtime monitoring | Falco v0.45.2 |
| Falco Helm chart | 9.2.2 |
| Container runtime | containerd 2.1.3 |
| Kind node | `calico-cluster-control-plane` |
| Node operating system | Debian GNU/Linux 12 |

## 7. Security Controls and Testing Results

### 7.1 NetworkPolicy testing

Four active connectivity tests were conducted across `k8s-net-hardened` and `k8s-net-test`, using TCP port 8080.

| Test | Expected result | Observed result |
|---|---|---|
| Authorized client to server in hardened namespace | Allowed | Successful |
| Unauthorized client to server in hardened namespace | Blocked | Timed out |
| Authorized client to server in test namespace | Allowed | Successful |
| Unauthorized client to server in test namespace | Blocked | Timed out |

**Result: 4/4 expected outcomes.**

Both namespaces demonstrated equivalent NetworkPolicy behavior during these tests.

### 7.2 RBAC testing

Two ServiceAccounts were tested:

- `test-reader` in `k8s-net-test`
- `app-service` in `rbac-lab`

| Operation | Observed result |
|---|---|
| Read pods in own namespace | Allowed |
| Create pods in own namespace | Denied |
| Delete pods in own namespace | Denied |
| Read pods in another namespace | Denied |

**Result: 8/8 authorization checks passed across both ServiceAccounts.**

### 7.3 Pod Security Admission and workload hardening

Testing demonstrated that:

- A privileged test pod was rejected under the restricted Pod Security Admission profile.
- A hardened pod successfully ran with restricted security settings.
- The hardened configuration includes non-root execution, disabled privilege escalation, dropped capabilities, a read-only root filesystem and RuntimeDefault seccomp.

### 7.4 Falco runtime detection

Falco v0.45.2 was deployed using Helm chart 9.2.2.

Three custom runtime detection rules were tested:

| Custom rule | Test activity | Result |
|---|---|---|
| Shell Spawned in Container | Shell execution in a test container | Detected |
| Package Manager Executed in Container | `apt-get --version` in a test container | Detected |
| Sensitive File Access in Container | Access to `/etc/shadow` | Detected |

**Result: 3/3 custom rules generated the expected events.**

The backend security-event endpoint also returned events from live Falco logs.

**Testing limitations:**
- The package-manager test verified process execution detection, not successful package installation.
- Falco artifact installation and follow functionality were disabled after GHCR rate-limit errors prevented artifact downloads.
- Some built-in Falco events require investigation before they can be classified as genuine threats. For example, observed `mount` events involving read-only container metadata mounts appeared consistent with runtime initialization, but were not conclusively confirmed as false positives.

### 7.5 Vulnerability and configuration assessment

The project includes baseline assessment work using:

- **Trivy:** Vulnerability scanning.
- **Kubescape:** Kubernetes security posture assessment.
- **kube-bench:** Kubernetes benchmark checks.

Evidence is stored in `evidence/m9-baseline/`.

## 8. Project Milestones

| Milestone | Work | Status |
|---|---|---|
| M1–M5 | Environment setup, Calico networking, RBAC, workload hardening and Falco deployment | Completed |
| M6 | Controlled security testing and detection validation | Completed |
| M7 | Kubernetes nodes and pods monitoring | Completed |
| M8 | Network Security monitoring and dashboard integration | Completed |
| M9 | RBAC and Access Control monitoring and dashboard integration | Completed |
| M10 | Security testing, Falco validation, backend/frontend integration and documentation updates | Completed |
| M11 | Final documentation, research results and project demonstration | In progress |

Final assessment report: `reports/final-kubernetes-security-assessment.md`

## 9. Repository Structure

```text
k8s-security-fyp/
├── backend/
│   └── main.py
├── backups/
├── docs/
│   ├── NETWORK_SECURITY.md
│   ├── RBAC_MONITORING.md
│   ├── SYSTEM_ARCHITECTURE.md
│   └── TESTING_AND_VALIDATION.md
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
│   ├── src/
│   ├── package.json
│   └── package-lock.json
├── hardened/
├── reports/
├── vulnerable/
├── kind-calico-config.yaml
├── kind-config.yaml
├── nginx-demo-fixed.yaml
├── rbac-pod-reader-binding.yaml
├── rbac-pod-reader.yaml
├── .gitignore
└── README.md
```

This is a high-level repository view. Some folders contain additional files and subdirectories.

## 10. Installation and Getting Started

### 10.1 Prerequisites

Install or configure the following tools on Kali Linux:

- Docker
- Kind
- kubectl
- Helm
- Git
- Python 3
- Node.js and npm

### 10.2 Clone the repository

```bash
git clone https://github.com/Softpaws-3104/k8s-security-fyp.git
cd k8s-security-fyp
```

### 10.3 Create the Kind cluster

If the cluster does not already exist:

```bash
kind create cluster --name calico-cluster --config kind-calico-config.yaml
```

If `calico-cluster` already exists, do not create it again.

### 10.4 Install Calico

For a fresh cluster that requires Calico, download the v3.33.0 manifest:

```bash
curl -LO https://raw.githubusercontent.com/projectcalico/calico/v3.33.0/manifests/calico.yaml
```

Apply the manifest:

```bash
kubectl apply -f calico.yaml
```

Wait for Calico pods to become ready:

```bash
kubectl get pods -n kube-system | grep calico
```

**Important:** Do not reinstall Calico in an existing working cluster. This project environment already has Calico v3.33.0 installed.

For additional Kind-specific guidance, consult the [official Calico documentation](https://docs.tigera.io/calico/latest/getting-started/kubernetes/kind).

### 10.5 Verify the Kubernetes cluster

```bash
kubectl get nodes -o wide
kubectl get pods -A
kubectl get networkpolicies -A
kubectl get roles,rolebindings -A
kubectl get pods -n falco
```

### 10.6 Start the backend

From the repository root, create and activate the Python virtual environment:

```bash
python3 -m venv backend/.venv
source backend/.venv/bin/activate
```

Install the required backend packages:

```bash
python -m pip install --upgrade pip
python -m pip install fastapi uvicorn kubernetes
```

Start the FastAPI backend:

```bash
uvicorn main:app --app-dir backend --reload --host 127.0.0.1 --port 8000
```

Backend address:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

Keep the backend terminal running.

### 10.7 Start the frontend

Open a second terminal:

```bash
cd ~/k8s-security-fyp/frontend
```

Install frontend dependencies:

```bash
npm ci
```

Start the Vite development server:

```bash
npm run dev -- --host 0.0.0.0
```

Open the dashboard:

`http://localhost:5173/`

### 10.8 Verify backend health

In another terminal:

```bash
curl http://127.0.0.1:8000/api/health
```

A healthy response should report the backend status and Kubernetes connection state.

**Requirements:** The backend needs access to a valid Kubernetes kubeconfig and a running cluster. Falco event retrieval requires Falco to be available in the `falco` namespace.

## 11. Security Recommendations

- Apply least-privilege RBAC permissions.
- Avoid privileged containers unless strictly required.
- Run containers as non-root users.
- Disable privilege escalation.
- Drop unnecessary Linux capabilities.
- Use read-only root filesystems where practical.
- Enforce restricted Pod Security Admission policies.
- Use NetworkPolicies to limit unnecessary communication.
- Monitor container activity using runtime security tools.
- Regularly review Kubernetes configurations and security events.

## 12. Current Limitations and Future Scope

### Current limitations

- The package-manager test verifies execution detection, not successful installation.
- Falco artifact installation and follow functionality were disabled after GHCR rate-limit errors.
- Some Overview dashboard indicators are illustrative demo data rather than live cluster measurements.
- Continuous 15-second dashboard refresh behavior requires further observation.
- Some historical pod failures and restarts remain in the local cluster.
- Metrics Server is not installed, so Kubernetes resource metrics are unavailable through that service.
- Dashboard operation depends on the Kubernetes cluster, kubeconfig and Falco resources being available.

### Future improvements

- Add richer event filtering and investigation capabilities.
- Integrate centralized logging and alerting.
- Add automated vulnerability and configuration scanning.
- Integrate security checks into CI/CD pipelines.
- Expand controlled attack simulation scenarios.
- Improve live metrics collection and visualization.
- Add more detailed security reports and export options.

## 13. Security Disclaimer

KubeSentinel is intended for educational purposes and authorized security testing only.

Vulnerable configurations and attack simulations must be used exclusively in controlled environments. Do not deploy intentionally vulnerable manifests or testing workloads to production clusters without appropriate authorization and safeguards.

## 14. Author

**Madhur Kanoje**

B.Tech – Computer Science and Engineering
Lakshmi Narain College of Technology, Bhopal

GitHub: [Softpaws-3104](https://github.com/Softpaws-3104)

Project repository: [KubeSentinel – Kubernetes Security FYP](https://github.com/Softpaws-3104/k8s-security-fyp)
