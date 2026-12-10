# KubeSentinel – Network Security Monitoring

## 1. Introduction

Network security is an important part of Kubernetes cluster protection. Kubernetes NetworkPolicies provide a mechanism for controlling communication between Pods and network endpoints.

KubeSentinel includes a Network Security Monitoring module that retrieves Kubernetes NetworkPolicy resources and displays their configurations through a centralized dashboard.

The module uses Calico as the Kubernetes networking implementation and provides visibility into namespace-level network isolation and traffic rules.

## 2. Objectives

The main objectives of the Network Security Monitoring module are:

- Monitor Kubernetes NetworkPolicy resources.
- Identify namespaces containing network policies.
- Display policy names and Pod selectors.
- Inspect ingress and egress isolation.
- Display configured network traffic rules.
- Provide centralized network security visibility.
- Support the identification of potentially weak or incomplete network configurations.

## 3. Technologies Used

| Technology | Purpose |
|---|---|
| Kubernetes | Container orchestration |
| Calico | Container networking and network policy enforcement |
| kind | Local Kubernetes cluster |
| Python | Backend implementation |
| Kubernetes Python Client | Retrieve NetworkPolicy resources |
| FastAPI | Provide REST API endpoints |
| React | Frontend dashboard |
| JSON | Exchange network policy information |

## 4. Network Security Architecture

The project uses a Kubernetes cluster created with kind and configured with Calico networking.

Calico provides networking functionality and enforces Kubernetes NetworkPolicy rules.

The monitoring architecture follows this flow:

1. Kubernetes stores NetworkPolicy resources.
2. The backend connects to the Kubernetes API.
3. The Kubernetes Python Client retrieves NetworkPolicy configurations.
4. FastAPI processes the collected information.
5. The backend returns the information through a REST API.
6. React retrieves and displays the policies.
7. The dashboard periodically refreshes the information.

### Architecture Components

**Kubernetes cluster:** `calico-cluster-control-plane`

**Network plugin:** Calico

**Backend:** `backend/main.py`

**Frontend:** `frontend/src/App.jsx`

**API endpoint:** `/api/network/policies`

**Data source:** Live Kubernetes cluster.

## 5. Calico Networking Configuration

Calico is used as the networking implementation in the Kubernetes cluster.

During project inspection, the following Calico components were identified:

- `calico-node`
- `calico-kube-controllers`

Both components were observed in the `kube-system` namespace and were Running during the inspection.

The cluster also contained Calico CustomResourceDefinitions (CRDs), including:

- `caliconodestatuses`
- `globalnetworkpolicies`
- `networkpolicies`
- `ippools`

### 5.1 IP Pool Configuration

The observed Calico IP pool configuration was:

| Parameter | Value |
|---|---|
| IP Pool Name | `default-ipv4-ippool` |
| CIDR | `192.168.0.0/16` |
| Block Size | `/26` |
| IPIP Mode | Always |
| VXLAN Mode | Never |
| NAT Outgoing | Enabled |
| Assignment | Automatic |
| Allocatable | True |

These values represent the cluster configuration observed during testing.

## 6. Kubernetes NetworkPolicies

The project contains two network security namespaces:

- `k8s-net-test`
- `k8s-net-hardened`

The following four NetworkPolicy resources were identified:

| Namespace | NetworkPolicy |
|---|---|
| `k8s-net-test` | `allow-client-to-server` |
| `k8s-net-test` | `deny-server-ingress` |
| `k8s-net-hardened` | `allow-client-to-server` |
| `k8s-net-hardened` | `deny-server-ingress` |

## 7. NetworkPolicy Analysis

### 7.1 allow-client-to-server

This policy selects Pods with the label:

```yaml id="p1z8nk"
app: net-server
```

It allows ingress traffic from Pods matching:

```yaml id="l6p7xq"
app: net-client
```

The permitted traffic uses:

| Parameter | Configuration |
|---|---|
| Direction | Ingress |
| Source | `app=net-client` |
| Destination | `app=net-server` |
| Protocol | TCP |
| Port | 8080 |

**Purpose:** Allow communication from designated client Pods to server Pods on TCP port 8080.

### 7.2 deny-server-ingress

This policy selects Pods matching:

```yaml id="u5d2wa"
app: net-server
```

It establishes ingress isolation for the selected Pods without defining an allow ingress rule.

Under Kubernetes NetworkPolicy semantics, other ingress traffic is denied unless another applicable policy allows it.

**Purpose:** Restrict unauthorized ingress communication to selected server Pods.

## 8. NetworkPolicy Behaviour

Kubernetes NetworkPolicies are additive.

When multiple policies select the same Pod, traffic is allowed if it matches at least one applicable allow rule.

The following points are important:

- Policies selecting Pods for ingress isolation restrict incoming connections.
- Matching ingress allow rules permit the specified traffic.
- Traffic not allowed by any applicable ingress policy is denied.
- Egress traffic is not restricted by the inspected policies because no egress isolation was configured in them.
- A NetworkPolicy defines permitted communication; it does not itself provide actual traffic-flow statistics.

## 9. Namespace Comparison

The project contains two namespaces for network security testing.

| Feature | k8s-net-test | k8s-net-hardened |
|---|---|---|
| allow-client-to-server | Present | Present |
| deny-server-ingress | Present | Present |
| NetworkPolicy count | 2 | 2 |
| Client-to-server TCP 8080 rule | Present | Present |
| Server ingress isolation | Present | Present |

The inspected policies in both namespaces were identical.

Therefore, the existence of the `k8s-net-hardened` namespace does not establish that it has stronger network restrictions than `k8s-net-test`.

## 10. Backend Implementation

The backend uses the Kubernetes Python Client to retrieve NetworkPolicy resources.

The implementation collects information such as:

- Policy name.
- Namespace.
- Pod selector.
- Ingress rules.
- Egress rules.
- Policy types.
- Allowed protocols and ports.
- Source and destination selectors.

FastAPI exposes the collected information through:

```text id="q5x4zs"
GET /api/network/policies
```

The endpoint returns the NetworkPolicy information in JSON format.

## 11. Frontend Dashboard Implementation

The React frontend contains a dedicated Network Security page.

The dashboard displays:

1. Total NetworkPolicies.
2. Namespace coverage.
3. Ingress isolation information.
4. Egress isolation information.
5. Pod selectors.
6. Configured ingress and egress rules.
7. Policy details and security interpretations.

The frontend periodically requests updated NetworkPolicy information from the backend.

**Refresh interval:** 15 seconds.

## 12. Experimental Results

The following results were obtained during live cluster inspection on 10 December 2026.

| Test Parameter | Observed Result |
|---|---|
| NetworkPolicy resources | 4 |
| Namespaces covered | 2 |
| Policies in `k8s-net-test` | 2 |
| Policies in `k8s-net-hardened` | 2 |
| Client-to-server policy | Present |
| Server ingress isolation policy | Present |
| Calico networking components | Identified |
| Backend data source | Live |

The backend NetworkPolicy endpoint returned:

```text id="l0m7xy"
source: live
total_policies: 4
```

These results describe the configuration retrieved from the cluster. They do not represent measured packet counts or proof of successful or blocked connectivity tests.

## 13. Testing and Validation

The following command was used to inspect NetworkPolicies:

```bash id="h5w9zr"
kubectl get networkpolicies -A
```

To inspect a particular policy:

```bash id="b4n8av"
kubectl describe networkpolicy allow-client-to-server -n k8s-net-test
```

To inspect Calico components:

```bash id="d1m4qz"
kubectl get pods -n kube-system
```

To test the backend endpoint:

```bash id="v7r2kp"
curl -s http://127.0.0.1:8000/api/network/policies | python -m json.tool
```

The endpoint successfully returned four live NetworkPolicy resources during validation.

## 14. Security Recommendations

The following recommendations can improve Kubernetes network security:

1. Apply default-deny policies where appropriate.
2. Define explicit ingress and egress rules.
3. Restrict communication between namespaces.
4. Allow only necessary application ports and protocols.
5. Review Pod selectors carefully.
6. Test allowed and denied network paths.
7. Monitor changes to NetworkPolicy resources.
8. Use network flow monitoring or packet capture when actual traffic visibility is required.

## 15. Limitations

- The module monitors NetworkPolicy configurations; it does not automatically modify policies.
- NetworkPolicy definitions do not provide actual packet-flow statistics.
- The inspected policies do not restrict egress traffic.
- The policies in the two inspected namespaces were identical.
- The presence of Calico CRDs does not mean Calico GlobalNetworkPolicy resources have been configured.
- Effective policy behaviour depends on all applicable policies and the networking implementation.
- The dashboard depends on Kubernetes API and backend availability.

## 16. Conclusion

The KubeSentinel Network Security Monitoring module successfully retrieves Kubernetes NetworkPolicy configurations through the Kubernetes Python Client and FastAPI.

The React dashboard provides centralized visibility into network policies, namespace coverage, Pod selectors, ingress rules and isolation configurations.

The implementation helps administrators understand the configured network security posture of a Kubernetes cluster and identify areas that require additional security testing or policy improvements.
