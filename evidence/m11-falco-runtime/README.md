# M11 — Falco Runtime Detection Evidence

## Environment
- Kubernetes: Kind cluster `calico-cluster`
- Namespace: `falco`
- Test namespace: `k8s-net-test`
- Falco version: 0.45.2

## Custom Runtime Detection Tests

### 1. Shell Spawned in Container
- Test: Shell execution inside a container.
- Result: Custom Falco alert previously verified.

### 2. Package Manager Executed in Container
- Test: `apt-get --version` inside a container.
- Result: Custom Falco alert previously verified.

### 3. Sensitive File Access in Container
- Test: `cat /etc/shadow` inside `m11-sensitive-test`.
- Result: Falco detected the `openat` event.
- File: `/etc/shadow`
- Process: `cat`
- Namespace: `k8s-net-test`
- Built-in rule triggered: `Read sensitive file untrusted`.
- Custom rule `Sensitive File Access in Container`: Not independently verified.

## Conclusion
Falco successfully demonstrated runtime detection of shell execution,
package manager execution, and sensitive-file access. The sensitive-file
event was detected by Falco's built-in rule, not the custom rule.
