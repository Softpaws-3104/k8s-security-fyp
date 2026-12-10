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

            result.append({
                "name": pod.metadata.name,
                "namespace": pod.metadata.namespace,
                "status": pod.status.phase or "Unknown",
                "ready_containers": ready_containers,
                "total_containers": total_containers,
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
