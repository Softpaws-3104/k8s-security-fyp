import json
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from kubernetes import client, config

app = FastAPI(
    title="KubeSentinel API",
    description="Backend API for Kubernetes Security Operations Dashboard",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {
        "message": "KubeSentinel API is running",
        "mode": "development",
    }


@app.get("/api/health")
def health():
    return {
        "status": "healthy",
        "service": "KubeSentinel Backend",
        "kubernetes_connected": True,
        "data_mode": "live",
    }


@app.get("/api/cluster/nodes")
def get_nodes():
    try:
        config.load_kube_config()
        v1 = client.CoreV1Api()
        nodes = v1.list_node().items

        result = []

        for node in nodes:
            conditions = node.status.conditions or []
            ready = next(
                (condition.status == "True"
                 for condition in conditions
                 if condition.type == "Ready"),
                False,
            )

            result.append({
                "name": node.metadata.name,
                "status": "Ready" if ready else "NotReady",
                "kubernetes_version": node.status.node_info.kubelet_version,
                "os": node.status.node_info.os_image,
                "container_runtime": node.status.node_info.container_runtime_version,
                "internal_ip": next(
                    (address.address for address in node.status.addresses
                     if address.type == "InternalIP"),
                    None,
                ),
            })

        return {
            "source": "live",
            "total_nodes": len(result),
            "nodes": result,
        }

    except Exception as error:
        raise HTTPException(
            status_code=503,
            detail=f"Unable to retrieve Kubernetes nodes: {error}",
        )

@app.get("/api/cluster/pods")
def get_pods():
    try:
        config.load_kube_config()
        v1 = client.CoreV1Api()

        pods = v1.list_pod_for_all_namespaces().items

        result = []

        for pod in pods:
            container_statuses = pod.status.container_statuses or []

            ready_containers = sum(
                1 for container in container_statuses
                if container.ready
            )

            total_containers = len(pod.spec.containers or [])

            restart_count = sum(
                container.restart_count or 0
                for container in container_statuses
            )

            container_reasons = []
            for container in container_statuses:
                state = container.state
                if state and state.waiting and state.waiting.reason:
                    container_reasons.append(state.waiting.reason)
                elif state and state.terminated and state.terminated.reason:
                    container_reasons.append(state.terminated.reason)

            phase = pod.status.phase or "Unknown"
            healthy = (
                phase == "Succeeded"
                or (
                    phase == "Running"
                    and total_containers > 0
                    and ready_containers == total_containers
                )
            )

            result.append({
                "name": pod.metadata.name,
                "namespace": pod.metadata.namespace,
                "status": phase,
                "ready_containers": ready_containers,
                "total_containers": total_containers,
                "restart_count": restart_count,
                "container_reasons": container_reasons,
                "healthy": healthy,
                "node": pod.spec.node_name,
                "pod_ip": pod.status.pod_ip,
            })

        return {
            "source": "live",
            "total_pods": len(result),
            "pods": result,
        }

    except Exception as error:
        raise HTTPException(
            status_code=503,
            detail=f"Unable to retrieve Kubernetes pods: {error}",
        )
@app.get("/api/security/events")
def get_security_events(limit: int = 100):
    try:
        config.load_kube_config()
        v1 = client.CoreV1Api()

        pods = v1.list_namespaced_pod(
            namespace="falco",
            label_selector="app.kubernetes.io/name=falco",
        ).items

        if not pods:
            raise HTTPException(
                status_code=503,
                detail="No Falco pod found",
            )

        falco_pod = pods[0]
        logs = v1.read_namespaced_pod_log(
            name=falco_pod.metadata.name,
            namespace="falco",
            container="falco",
            tail_lines=1000,
)


        events = []

        for line in logs.splitlines():
            try:
                event = json.loads(line)
                if not isinstance(event, dict) or "rule" not in event:
                    continue

                events.append({
                    "hostname": event.get("hostname"),
                    "rule": event.get("rule"),
                    "priority": event.get("priority"),
                    "time": event.get("time"),
                    "output": event.get("output"),
                    "output_fields": event.get("output_fields", {}),
                    "tags": event.get("tags", []),
                    "source": event.get("source"),
                })

            except json.JSONDecodeError:
                continue

        events = events[-max(1, min(limit, 500)):]

        return {
            "source": "live",
            "falco_pod": falco_pod.metadata.name,
            "total_events": len(events),
            "events": list(reversed(events)),
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=503,
            detail=f"Unable to retrieve Falco events: {error}",
        )


@app.get("/api/network/policies")
def get_network_policies():
    try:
        config.load_kube_config()
        networking = client.NetworkingV1Api()

        policies = networking.list_network_policy_for_all_namespaces().items

        result = []

        for policy in policies:
            spec = policy.spec
            ingress_rules = []
            egress_rules = []

            for rule in spec.ingress or []:
                ingress_rules.append({
                    "from": [
                        {
                            "pod_selector": source.pod_selector.match_labels
                            if source.pod_selector else None,
                            "namespace_selector": source.namespace_selector.match_labels
                            if source.namespace_selector else None,
                            "ip_block": source.ip_block.cidr
                            if source.ip_block else None,
                        }
                        for source in rule._from or []
                    ],
                    "ports": [
                        {
                            "port": port.port,
                            "protocol": port.protocol or "TCP",
                        }
                        for port in rule.ports or []
                    ],
                })

            for rule in spec.egress or []:
                egress_rules.append({
                    "to": [
                        {
                            "pod_selector": destination.pod_selector.match_labels
                            if destination.pod_selector else None,
                            "namespace_selector": destination.namespace_selector.match_labels
                            if destination.namespace_selector else None,
                            "ip_block": destination.ip_block.cidr
                            if destination.ip_block else None,
                        }
                        for destination in rule.to or []
                    ],
                    "ports": [
                        {
                            "port": port.port,
                            "protocol": port.protocol or "TCP",
                        }
                        for port in rule.ports or []
                    ],
                })

            result.append({
                "name": policy.metadata.name,
                "namespace": policy.metadata.namespace,
                "pod_selector": spec.pod_selector.match_labels or {},
                "policy_types": spec.policy_types or ["Ingress"],
                "ingress_rules": ingress_rules,
                "egress_rules": egress_rules,
                "ingress_isolated": "Ingress" in (spec.policy_types or ["Ingress"]),
                "egress_isolated": "Egress" in (spec.policy_types or []),
            })

        return {
            "source": "live",
            "total_policies": len(result),
            "policies": result,
        }

    except Exception as error:
        raise HTTPException(
            status_code=503,
            detail=f"Unable to retrieve network policies: {error}",
        )


@app.get("/api/rbac/overview")
def get_rbac_overview():
    try:
        config.load_kube_config()
        rbac = client.RbacAuthorizationV1Api()

        def serialize_rules(rules):
            result = []
            for rule in rules or []:
                result.append({
                    "api_groups": rule.api_groups or [],
                    "resources": rule.resources or [],
                    "resource_names": rule.resource_names or [],
                    "verbs": rule.verbs or [],
                    "non_resource_urls": rule.non_resource_urls or [],
                    "broad_access": (
                        "*" in (rule.api_groups or [])
                        or "*" in (rule.resources or [])
                        or "*" in (rule.verbs or [])
                    )
                })
            return result

        def serialize_subjects(subjects):
            return [
                {
                    "kind": subject.kind,
                    "name": subject.name,
                    "namespace": subject.namespace,
                    "api_group": subject.api_group
                }
                for subject in subjects or []
            ]

        roles = []
        for role in rbac.list_role_for_all_namespaces().items:
            roles.append({
                "name": role.metadata.name,
                "namespace": role.metadata.namespace,
                "rules": serialize_rules(role.rules)
            })

        cluster_roles = []
        for role in rbac.list_cluster_role().items:
            cluster_roles.append({
                "name": role.metadata.name,
                "rules": serialize_rules(role.rules)
            })

        role_bindings = []
        for binding in rbac.list_role_binding_for_all_namespaces().items:
            role_bindings.append({
                "name": binding.metadata.name,
                "namespace": binding.metadata.namespace,
                "role_ref": {
                    "kind": binding.role_ref.kind,
                    "name": binding.role_ref.name,
                    "api_group": binding.role_ref.api_group
                },
                "subjects": serialize_subjects(binding.subjects)
            })

        cluster_role_bindings = []
        for binding in rbac.list_cluster_role_binding().items:
            cluster_role_bindings.append({
                "name": binding.metadata.name,
                "role_ref": {
                    "kind": binding.role_ref.kind,
                    "name": binding.role_ref.name,
                    "api_group": binding.role_ref.api_group
                },
                "subjects": serialize_subjects(binding.subjects)
            })

        broad_roles = sum(
            1 for role in roles + cluster_roles
            if any(rule["broad_access"] for rule in role["rules"])
        )

        admin_bindings = sum(
            1 for binding in role_bindings + cluster_role_bindings
            if binding["role_ref"]["name"] == "cluster-admin"
        )

        return {
            "source": "live",
            "summary": {
                "total_roles": len(roles),
                "total_cluster_roles": len(cluster_roles),
                "total_role_bindings": len(role_bindings),
                "total_cluster_role_bindings": len(cluster_role_bindings),
                "broad_permission_roles": broad_roles,
                "cluster_admin_bindings": admin_bindings
            },
            "roles": roles,
            "cluster_roles": cluster_roles,
            "role_bindings": role_bindings,
            "cluster_role_bindings": cluster_role_bindings
        }

    except Exception as error:
        raise HTTPException(
            status_code=503,
            detail=f"Unable to retrieve Kubernetes RBAC data: {error}"
        )
