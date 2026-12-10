# KubeSentinel – System Architecture Documentation

## 1. Introduction

KubeSentinel is a Kubernetes Security Monitoring System designed to provide centralized visibility into the security posture of a Kubernetes cluster.

The system integrates runtime threat detection, network security monitoring and Role-Based Access Control (RBAC) monitoring into a unified web-based dashboard.

It uses Falco for runtime security monitoring, Calico for Kubernetes networking and network policy enforcement, FastAPI for backend services, and React for the frontend interface.

The primary objective is to help administrators monitor Kubernetes security events, inspect cluster configurations and identify potential security risks through a centralized platform.

## 2. System Objectives

The main objectives of KubeSentinel are:

- Monitor Kubernetes runtime security events.
- Detect suspicious activities inside containers.
- Monitor Kubernetes NetworkPolicy configurations.
- Inspect namespace-level and cluster-level RBAC permissions.
- Identify potentially excessive permissions.
- Provide live Kubernetes cluster information.
- Display security information through a centralized dashboard.
- Support security analysis, auditing and testing.

## 3. Technology Stack

| Technology | Purpose |
|---|---|
| Kali Linux | Development environment |
| Kubernetes | Container orchestration |
| kind | Local Kubernetes cluster |
| Calico | Container networking and policy enforcement |
| Falco | Runtime security monitoring |
| Python | Backend programming |
| FastAPI | REST API framework |
| Kubernetes Python Client | Kubernetes API integration |
| React | Frontend development |
| Vite | Frontend development server and build tool |
| Tailwind CSS | Frontend styling |
| Recharts | Data visualization |
| Lucide React | Dashboard icons |
| Git and GitHub | Version control |

## 4. Overall System Architecture

KubeSentinel follows a modular architecture consisting of infrastructure, security monitoring, backend processing and frontend presentation layers.

### 4.1 Architecture Layers

**Layer 1: Kubernetes Infrastructure**

This layer provides the container orchestration environment.

Components:
- Kubernetes cluster.
- kind cluster nodes.
- Kubernetes namespaces.
- Pods and containers.
- Kubernetes API Server.

**Layer 2: Security Monitoring**

This layer provides security monitoring capabilities.

Components:
- Falco runtime security monitoring.
- Calico networking.
- Kubernetes NetworkPolicies.
- Kubernetes RBAC resources.

**Layer 3: Backend Processing**

The backend retrieves information from Kubernetes and processes it for the dashboard.

Components:
- Python.
- FastAPI.
- Kubernetes Python Client.
- REST API endpoints.
- JSON serialization.

**Layer 4: Frontend Presentation**

The frontend provides a centralized interface for viewing security information.

Components:
- React.
- Vite.
- Tailwind CSS.
- Recharts.
- Lucide React.

## 5. High-Level Architecture Diagram

```mermaid id="kubesentinel-architecture"
flowchart TB
    subgraph INFRA["Kubernetes Infrastructure"]
        K8S["Kubernetes Cluster - kind"]
        API["Kubernetes API Server"]
        PODS["Pods and Containers"]
        K8S --> API
        K8S --> PODS
    end

    subgraph SEC["Security Monitoring Layer"]
        FALCO["Falco Runtime Monitoring"]
        CALICO["Calico Networking"]
        NET["NetworkPolicies"]
        RBAC["RBAC Resources"]
        PODS --> FALCO
        CALICO --> NET
        API --> RBAC
    end

    subgraph BACK["Backend Layer"]
        CLIENT["Kubernetes Python Client"]
        FASTAPI["FastAPI Backend"]
        REST["REST API Endpoints"]
        CLIENT --> FASTAPI
        FASTAPI --> REST
    end

    subgraph FRONT["Frontend Layer"]
        REACT["React Dashboard"]
        OVERVIEW["Security Overview"]
        THREAT["Threat Detection"]
        NETWORK["Network Security"]
        ACCESS["Access Control"]
        REACT --> OVERVIEW
        REACT --> THREAT
        REACT --> NETWORK
        REACT --> ACCESS
    end

    API --> CLIENT
    FALCO --> FASTAPI
    NET --> CLIENT
    RBAC --> CLIENT
    REST --> REACT
```

The diagram represents the logical architecture and data flow of the system.

## 6. Kubernetes Infrastructure

The project uses a local Kubernetes environment created with kind.

### Cluster Configuration

| Parameter | Configuration |
|---|---|
| Cluster Name | `calico-cluster` |
| Cluster Type | kind |
| Kubernetes Version | v1.34.0 |
| Node Image | `kindest/node:v1.34.0` |
| Container Runtime | containerd |
| Networking | Calico |
| Operating System | Debian GNU/Linux 12 inside node |

The cluster provides the environment in which the security monitoring and testing components operate.

### Project Namespaces

The project includes the following namespaces:

- `falco`
- `k8s-net-hardened`
- `k8s-net-test`
- `psa-lab`
- `rbac-lab`

These namespaces support runtime monitoring, network security experiments, Pod Security Admission testing and RBAC experiments.

## 7. Security Monitoring Components

### 7.1 Falco Runtime Security Monitoring

Falco is used to monitor runtime activities inside the Kubernetes environment.

It observes system activity and evaluates configured security rules to identify suspicious behaviour.

The project includes custom rules such as:

- Shell Spawned in Container.
- Package Manager Executed inside Container.

Falco generates security events when configured rules match observed activity.

KubeSentinel retrieves these events through the backend and presents them in the Threat Detection dashboard.

**Falco configuration:**

| Parameter | Value |
|---|---|
| Helm Chart | `falcosecurity/falco` |
| Chart Version | 9.2.2 |
| Falco Version | 0.45.2 |
| Custom Rules | Enabled |

### 7.2 Network Security Monitoring

Calico provides networking functionality and supports Kubernetes NetworkPolicy enforcement.

KubeSentinel retrieves NetworkPolicy resources to monitor:

- Policy names.
- Namespace coverage.
- Pod selectors.
- Ingress rules.
- Egress rules.
- Network isolation configurations.

The Network Security dashboard provides visibility into the configured network policies.

### 7.3 RBAC Monitoring

The RBAC module monitors Kubernetes access-control resources.

It retrieves:

- Roles.
- ClusterRoles.
- RoleBindings.
- ClusterRoleBindings.

The module identifies wildcard permission indicators and bindings referencing `cluster-admin`.

The Access Control dashboard presents the collected information for security auditing.

## 8. Backend Architecture

The backend is developed using Python and FastAPI.

It acts as the communication layer between Kubernetes and the React frontend.

### Main Responsibilities

1. Establish Kubernetes API connectivity.
2. Retrieve cluster resources.
3. Collect security events.
4. Retrieve NetworkPolicy configurations.
5. Retrieve RBAC information.
6. Process collected data.
7. Return structured JSON responses.

### Backend Directory

```text
backend/
├── main.py
└── .venv/
```

### REST API Endpoints

| Endpoint | Purpose |
|---|---|
| `/` | Backend root endpoint |
| `/api/health` | Backend and Kubernetes health |
| `/api/cluster/nodes` | Retrieve Kubernetes nodes |
| `/api/cluster/pods` | Retrieve Kubernetes Pods |
| `/api/security/events` | Retrieve Falco security events |
| `/api/network/policies` | Retrieve NetworkPolicy information |
| `/api/rbac/overview` | Retrieve RBAC information |

The backend uses the Kubernetes Python Client to communicate with the cluster and FastAPI to expose information to the frontend.

## 9. Frontend Architecture

The frontend is developed using React, Vite and Tailwind CSS.

It provides a centralized interface for monitoring Kubernetes security information.

### Frontend Directory

```text
frontend/
├── index.html
├── package.json
├── vite.config.js
├── src/
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
└── public/
```

### Dashboard Modules

**1. Overview**

Displays the general cluster and security monitoring information.

**2. Threat Detection**

Displays runtime security events retrieved from Falco.

**3. Kubernetes**

Displays live Kubernetes nodes and Pods, including their status and health information.

**4. Network Security**

Displays NetworkPolicy resources, selectors, isolation information and configured rules.

**5. Access Control**

Displays Roles, ClusterRoles, RoleBindings, ClusterRoleBindings and permission indicators.

**6. Reports**

Provides the dashboard area for security reporting.

## 10. Data Flow Architecture

The system uses REST-based communication between the frontend and backend.

### Data Flow Process

1. The Kubernetes cluster runs workloads and security components.
2. Falco monitors runtime activities.
3. Kubernetes stores network and RBAC configurations.
4. The backend retrieves information using the Kubernetes Python Client and relevant integrations.
5. FastAPI processes and serializes the information.
6. React sends HTTP requests to the backend.
7. The frontend receives JSON responses.
8. The dashboard displays the collected information.

### Frontend Refresh Mechanism

The Network Security, Access Control and other monitoring integrations use periodic data retrieval where implemented.

The Network Security and RBAC integrations use a 15-second refresh interval.

The actual availability of live data depends on backend connectivity and the relevant Kubernetes components.

## 11. System Execution Workflow

The application requires the Kubernetes environment, backend and frontend to be available.

### Step 1: Start Kubernetes Environment

Verify the cluster:

```bash id="jz3z91"
kubectl get nodes
```

### Step 2: Verify Security Components

```bash id="y8s6mt"
kubectl get pods -A
```

### Step 3: Start Backend

```bash id="d2m5nk"
cd ~/k8s-security-fyp
source backend/.venv/bin/activate
uvicorn main:app --app-dir backend --reload --host 127.0.0.1 --port 8000
```

### Step 4: Start Frontend

Open another terminal:

```bash id="u7q4rw"
cd ~/k8s-security-fyp/frontend
npm run dev -- --host 0.0.0.0
```

### Step 5: Open Dashboard

```text id="e2d9wp"
http://localhost:5173/
```

The frontend communicates with the backend at:

```text id="b8n6qa"
http://127.0.0.1:8000
```

## 12. Development Methodology

KubeSentinel was developed through an incremental and iterative development approach.

The project was divided into milestones, allowing individual modules to be implemented and tested progressively.

The development process includes:

1. Kubernetes environment preparation.
2. Security component installation.
3. Backend API development.
4. Live Kubernetes data integration.
5. Frontend dashboard development.
6. Network security monitoring.
7. RBAC monitoring.
8. Testing and validation.
9. Documentation and final demonstration.

This approach allows individual components to be tested before integration into the complete application.

## 13. System Security Considerations

The following considerations apply to KubeSentinel:

- Kubernetes credentials must be protected.
- Backend access should be restricted to trusted users.
- Kubernetes permissions should follow least privilege.
- Falco rules should be reviewed and maintained.
- NetworkPolicy configurations should be tested.
- Cluster-admin access should be restricted.
- API endpoints should be protected before production deployment.
- Sensitive cluster information should not be exposed publicly.

The current project is a development and monitoring environment. Production deployment would require additional authentication, authorization, transport security and operational hardening.

## 14. System Limitations

- The project currently operates in a local kind-based Kubernetes environment.
- Dashboard functionality depends on backend and Kubernetes API availability.
- Falco detection depends on configured rules and runtime event availability.
- NetworkPolicy monitoring displays configurations rather than actual packet-flow statistics.
- RBAC broad-permission indicators require manual security review.
- The Reports module may require additional development for complete report generation and export.
- The current system is primarily designed for monitoring and security visibility rather than automatic remediation.

## 15. Conclusion

KubeSentinel combines Kubernetes infrastructure monitoring, Falco runtime security monitoring, Calico network security and RBAC access-control monitoring into a centralized web-based application.

Its modular architecture separates infrastructure, security monitoring, backend processing and frontend presentation.

The integration of Kubernetes, Python, FastAPI and React provides a foundation for retrieving, processing and displaying live cluster security information.

The project demonstrates how multiple Kubernetes security mechanisms can be integrated into a centralized monitoring platform to improve visibility, support security auditing and assist administrators in identifying potential security risks.
