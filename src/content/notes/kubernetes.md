---
title: "Kuberntess"
slug: "aKuberntes"
summary: "Astro's content collection slug and your frontmatter slug field are two different things — here's why that matters."
authorId: "jonah-kessler"
category: "frontend"
tags: ["astro", "content-collections"]
status: "published"
publishedAt: 2026-11-10
draft: false
---

- **Bare Metal:** Applications ran directly on physical hardware, making deployments slow, rigid, and highly wasteful of server resources.
- **Virtual Machines:** Hypervisors split physical servers into virtual ones, introducing on-demand cloud scaling but carrying heavy OS overhead.
- **Containers (Docker):** Apps were packed with their dependencies to share a single OS kernel, creating a lightweight, fast, and highly portable standard.
- **Kubernetes:** Automation tools took over to manage, scale, and heal massive fleets of these containers across clusters of machines automatically.

| Stage                   | What gets abstracted | Primary Unit         | Main Benefit                   | Main Pain Point         |
| ----------------------- | -------------------- | -------------------- | ------------------------------ | ----------------------- |
| **Bare Metal**          | None                 | Physical Server      | Direct hardware speed          | Slow, wasteful, rigid   |
| **Virtual Machines**    | Physical Hardware    | Virtual Machine (VM) | Resource splitting & isolation | Heavy OS overhead       |
| **Containers (Docker)** | Guest OS             | Container            | Lightweight & portable         | Hard to manage at scale |
| **Kubernetes**          | Server clusters      | Pod / Container      | Full multi-node orchestration  | Steep learning curve    |

> [!question] What is Container?
The container is used to encapsulate the application with all sufficient dependencies into a single reproducible images.
> When we launch the image then it will become the container originally which actually creates a separate linux namespace to isolate its new process, network, etc from the host.

> [!question] What is Kubernetes?
**Kubernetes** ==(K8s)== is an open-source container orchestration system that automates the deployment, scaling, and management of containerized applications

### Creation of Cluster
**Tool:** 
- `kubeadm` it can be self-manages or managed
- `minikube` it use to spin up a local environment to play around with kubernetes.

> [!question] What we have to do?
> create an instance or virtual machine and initilize it as kubernetes worker node. Then connect the worker node to the master node via the credentials it gave back after initilization. 

> [!tip]
> If you already know the linux and networking then go with the kubeadm + a virtual machine(alpine or fedora)
> Use the VM as worker and your host as master or you can spin a persistent container just to use as master so you not break your system.
> Use minikube with "kvm2" driver its very stable and safe for your system. Make sure you don't attract to use `kind` or driver as docker/dockerd because it may use less ram but can lead to break the system as we are new to learn it.
> Sorry i forgot that the windows exists. Please install linux or use docker desktop. Or podman desktop.

> [!note]
> Never practice those things on host directly which may break you system even it says might be or  maybe.

Try this [ExoScale](https://www.exoscale.com/sks/) this provide a free-tier manages k8s cluster to learn.

## Let's begin to work on Cli

The `kubectl` is the command line tool use to communicate with the kubernetes cluster(kube-api-server).
![[kubernetes-master-worker-arch|639]]
#### some common commands
1. **kubectl get nodes -A**: list all the nodes running in the cluster.(node: A physical or virtual machine in the cluster)
2. **kubectl get pods -A**: list the nodes deployed in the cluster.(pod: The smallest deployable computing unit (a wrapper for one or more containers)
3. **kubectl config view**: Displays the entire merged configuration in yaml.
#### GVR vs GVK
- **GVK (Group, Version, Kind):**
    - **Group:** The API category (e.g., `apps`, `batch`, or the core empty group `""`).
    - **Version:** The API iteration/lifecycle stage (e.g., `v1`, `v1beta1`).
    - **Kind:** The specific data structure name in singular CamelCase (e.g., `Deployment`, `Pod`, `Service`).
- **GVR (Group, Version, Resource):**
    - **Group:** Same API category as the GVK (`apps`, `core`, etc.).
    - **Version:** Same API version (`v1`, etc.).
    - **Resource:** The lowercase, plural endpoint name used in REST API paths (e.g., `deployments`, `pods`, `services`).

#### imperative vs declarative
imperative management tells Kubernetes how to do a task via explicit action commands, while declarative management defines what the final state should look like using configuration files.
In simple in imperative way we execute each statement in a well specified order to perform a task while in declarative way we write a config file(yaml) with all the requirements and the kubernetes automatically figures out how to do i.e. no juggling between commands.
##### generate a openssl csr and apply it to the kubernetes via yaml

1. `openssl genrsa -out minikube-user.key 2048` creates a certificate.
2. `openssl req -new -key minikube-user.key -out minikube-user.csr -subj "/CN=minikube-user"` to generate a csr file.
3. now encode data in the "minikube-user.csr" to base64 and put it into a yaml file.

```yaml
apiVersion: certificates.k8s.io/v1
kind: CertificateSigningRequest
metadata:
  name: minikube-user
spec:
  request: <BASE64_ENCODED_CSR_HERE>
  signerName: kubernetes.io/kube-apiserver-client
  expirationSeconds: 31556926 # expire in 1 year 
  usages:
  - client auth
```

4. apply the this yaml file by the command `kubectl apply -f csr.yaml` 
5. approve the applied certificate to the kubernetes via `kubectl certificate approve minikube-user` command
6. check the certificate status by the command `kubectl get csr minikube-user -o jsonpath='{.status.certificate}' | base64 --decode > minikube-user.crt`
> [!note]
> you have to generate a new crt every time 
#### create a new role and bind it

Use the yaml. This creates a role name 'pod-reader' with the permission to access only "pods" and authorize to get, list and watch the pods only.

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  namespace: default
  name: pod-reader
rules:
  - apiGroups: [""] # "" indicates the core API group
    resources: ["pods"]
    verbs: ["get", "list", "watch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  namespace: default
  name: read-pods
subjects:
  - kind: User
    name: minikube-user
    apiGroup: rbac.authorization.k8s.io
roleRef:
  kind: Role
  name: pod-reader
  apiGroup: rbac.authorization.k8s.io

```

apply to the cluster.
```shell
$ kubectl apply -f roleverb.yaml
role.rbac.authorization.k8s.io/pod-reader created
rolebinding.rbac.authorization.k8s.io/read-pods created
```

configure the certificate to use kubectl as "minikube-user"
```shell
$ kubectl config set-credentials minikube-user \ 
--client-certificate=minikube-user.crt \
--client-key=minikube-user.key 
User "minikube-user" set.
```

change the context( ensure select the current cluster and namespace)
```shell
$ kubectl config set-context minikube-user-context \
--cluster=minikube \
--namespace=default \
--user=minikube-user 
Context "minikube-user-context" created.
```

list the context available in the cluster
```shell
$ kubectl config get-contexts
CURRENT   NAME                    CLUSTER      AUTHINFO        NAMESPACE
*         minikube                minikube     minikube        default
         minikube-user-context   kubernetes   minikube-user   default
```

switch/change the context to the "minikube-user-context" 
```shell
$ kubectl config use-context minikube-user-context
Switched to context "minikube-user-context".
```

try accessing the pods using this user and context.
```shell
$ kubectl get pods  
No resources found in default namespace.

$ kubectl get deploy
Error from server (Forbidden): deployments.apps is forbidden: User "minikube-user" cannot list resource "deployments" in API group "apps" in the namespace "default"
```
Since we only allow this user to only list the pods not the resources also it is not able to create or modify any pods.

### Create a service Account

> [!why]
The ==Principle of Least Privilege ==(PoLP)—also known as minimal privilege or least authority—is a core cyber security concept. It dictates that users, programs, and processes should receive only the bare minimum access and permissions necessary to perform their specific job or function, and nothing more.

> [!tip]
>We not perform all action as root. we create different accounts with different roles and permission for certain tasks like one for monitoring, one for service and one, etc.

#### **Steps**
1. create a service account using `kubectl create serviceaccount vansh --namespace default`.
2. create bindings to the new account so we can operate the cluster as admin. `kubectl create clusterrolebinding vansh-clusteradmin-binding --clusterrole=cluster-admin --serviceaccount=default:vansh`
3. create a token to use the service account "vansh". `kubectl crete token vansh` then put the token inside an TOKEN vriable.
4. get the detail of the api server of the kubernetes.`kubectl config view --minify -o jsonpath='{.clusters[0].cluster.server}'` and put it inside the APISERVER variable.
5. Login to the API server using the token and the server address.
```shell
$ curl -X GET \
  $APISERVER/apis/apps/v1/namespaces/default/deployments \ 
  -H "Authorization: Bearer $TOKEN" \
  -k
{
  "kind": "DeploymentList",
  "apiVersion": "apps/v1",
  "metadata": {
    "resourceVersion": "23453"
  },
  "items": []
}
```

6. Try to create a deployment using the server RESTAPI.
```shell
$ curl -X POST \
  $APISERVER/apis/apps/v1/namespaces/default/deployments \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d @deploy.json \
  -k
{
  "kind": "DeploymentList",
  "apiVersion": "apps/v1",
  "metadata": {
    "resourceVersion": "24880"
  },
 "items": [
    {
	...
    }
  ]
}
```

## Architecture
![[kubernetes-working|692]]

### CRI(Container Runtime Interface)
CRI is develop around Dec 2026 as a pod life-cycle(start/stop/delete) manager, image(pull/push) manager, monitoring(status) and interrogator(exec/log/attach..etc).

$\text{kubelet} \to \text{CRI API} \to \text{containerd} \to \text{containerd-shim} \to \text{runc} \to \text{linux namespaces}$

- **kubelet:** Watches the Kubernetes API server for scheduled Pods and translates Pod specifications into container lifecycle commands.
- **CRI API:** Provides a standardized gRPC interface that decouples the kubelet from specific container runtimes.
- **containerd:** Manages image pulling, storage unpacking, and high-level container execution on the host node.
- **containerd-shim:** Acts as a persistent parent process for the container so it can survive containerd daemon restarts and handle standard I/O.
- **runc:** Reads the OCI bundle to invoke Linux kernel system calls that create the container process before exiting immediately.
- **Linux namespaces:** Isolates the running application process by restricting what system resources (PIDs, network, mounts) it can see.
#### Open Container Initiative
+ **Container Runtime:** Defines how to unpack a filesystem bundle and execute a container using a standard config.json file, implemented by tools like runc and crun.
+ **Container Registry:** Defines the HTTP API protocol (OCI Distribution Specification) for pushing, pulling, and discovering container images and artifacts across registries like Docker Hub and Harbor.
### CNI(Container Network Interface)
Container Network Interface (CNI) is a vendor-neutral specification and project under the Cloud Native Computing Foundation (CNCF) that standardizes how container runtimes configure and remove network interfaces for Linux and Windows containers.

```mermaid
flowchart LR
    %% Borderless text style
	classDef bigText fill:transparent,stroke:none,font-size:28px,font-weight:bold 
	classDef rightText fill:transparent,stroke:none,font-size:14px
    %% Left Text
    LeftText["<b>CNI</b>"]:::bigText

    %% Right 5 Text Items
    T1["Assigning an IP addresses to the pod"]:::textOnly
    T2["Setting up Virtual Ethernet(veth) pairs between the pod and the host"]:::textOnly
    T3["Connecting the pod to the cluster network(often via bridge or overlay)"]:::textOnly
    T4["Ensureing routing and connectivity between pods across nodes"]:::textOnly

    %% Arrows pointing left to right
    LeftText --> T1
    LeftText --> T2
    LeftText --> T3
    LeftText --> T4

```

#### pod network
![[CNI-pod-network-setup|692]]

setting up 2 container in a node in a shared-namespace.
```yaml
apiVersion: v1
kind: Pod
metadata:
 
apiVersion: v1
kind: Services
metadata:
  named: shared-service
spec:
  selector:
    app: shared
  ports:
  - protocol: TCP
    port: 80
    target: 80 name: shared-namespace
spec:
  containers:
    - name: p1
      image: busybox
      command: ["/bin/sh", "-c", "sleep 10000"]
    - name: p2
      image: nginx
```

Now apply this file to the cluster node.
```shell
$ kubectl apply -f multi.yaml
pod/shared-namespace created
```

Check for the running pods in the cluster
```shell
$ kubectl get pods  
NAME               READY   STATUS    RESTARTS   AGE
shared-namespace   2/2     Running   0          5m34s
$ kubectl get pods -owide # gives more info about pods
NAME               READY   STATUS    RESTARTS   AGE    IP            NODE       NOMINATED NODE   READINESS GATES
nginx              1/1     Running   0          13m    10.244.0.46   minikube   <none>           <none>
shared-namespace   2/2     Running   5          4d2h   10.244.0.42   minikube   <none>           <none>
```

This command scale down the deployment we apply via Rest api "deploy.json" if you find other pods also running.
```shell
$ kubectl scale deployment nginx-deployment --replicas=0 
deployment.apps/nginx-deployment scaled
```

Entering the shared-namespace using command
```shell
$ kubectl exec -it shared-namespace -- sh
Defaulted container "p1" out of: p1, p2
/#
```
This open the shell of the default container inside the shared-namespace i.e. p1

execute the below command in the node shell to get observer the namespaces(like i ssh as root user to my single node minikube vm to look its namespaces and neth)
```shell
$ lsns | grep nginx
4026532931 mnt         7  5783 root             nginx: master process nginx -g daemon off;
4026532932 pid         7  5783 root             nginx: master process nginx -g daemon off;
4026532933 cgroup      7  5783 root             nginx: master process nginx -g daemon off;
```

To view the all processes in the linux namespace is `nsls -p <pid>`

To view the sleep process in the node 
```shell
$ lsns | grep sleep
4026532937 mnt         1  5927 root             sleep 10000
4026532938 pid         1  5927 root             sleep 10000
4026532939 cgroup      1  5927 root             sleep 10000 
```

Entering the shared-namespace using command and make a web request to localhost on port 80 i.e. to the nginx container server from the busybox container.
```shell
$ kubectl exec -it shared-namespace -- sh # enter the p1
Defaulted container "p1" out of: p1, p2
/ # wget -qO - localhost
<!DOCTYPE html>
<html>
<head>
<title>Welcome to nginx!</title>
<style>
html { color-scheme: light dark; }
body { width: 35em; margin: 0 auto;
font-family: Tahoma, Verdana, Arial, sans-serif; }
</style>
</head>
<body>
<h1>Welcome to nginx!</h1>
<p>If you see this page, nginx is successfully installed and working.
Further configuration is required for the web server, reverse proxy, 
API gateway, load balancer, content cache, or other features.</p>

<p>For online documentation and support please refer to
<a href="https://nginx.org/">nginx.org</a>.<br/>
To engage with the community please visit
<a href="https://community.nginx.org/">community.nginx.org</a>.<br/>
For enterprise grade support, professional services, additional 
security features and capabilities please refer to
<a href="https://f5.com/nginx">f5.com/nginx</a>.</p>
 
<p><em>Thank you for using nginx.</em></p>
</body>
</html>
```

### CSI( Container Storage Interface)

CSI went in GA in kubernetes 1.13
As of kubernetes 1.33 almost all the in tree cloud providers and storage drivers are deprecated.

It allows kubernetes to:
+ provision persistent storage(block, file, raw volume)
+ Attach/Detach volumes to node.
+ Mount/unmount and format volumes on nodes.
+ Snapshot, clone, expand volumes.

This is overall standard/spec that defines how storage plugins works inside kubernetes.
Before CSI, storage vendors build drivers inside kubernetes itself(in-tree). So, they get tied to kubernetes releases.
With CSI, storage drivers live outside kubernetes, and kubernetes just talks to them over a well-defined gRPC API.
```mermaid
flowchart TB
    %% Borderless text style
	classDef bigText fill:transparent,stroke:none,font-size:28px,font-weight:bold 
	classDef rightText fill:transparent,stroke:none,font-size:14px
    %% Left Text
    LeftText["<b>CSI</b>"]:::bigText

    %% Right 5 Text Items
    T1["Controller Plugin"]:::textOnly
    T2["Node Plugin"]:::textOnly

    %% Arrows pointing left to right
    LeftText --> T1
    LeftText --> T2
```
![[CSI-container-storage-interface|692]]

### Kube Proxy
![[kubernetes-kube-proxy|692]]

#### iptables vs nftables vs IPVS


pick the pod we created with name "shared-namespace" with 2 shared pod deployment and add put a new label to it i.e. "shared"
```shell
$ kubectl get pods # view the pods status
NAME               READY   STATUS    RESTARTS   AGE
shared-namespace   2/2     Running   2          2d

$ kubectl get pods --show-labels # view the label
NAME               READY   STATUS    RESTARTS   AGE   LABELS
shared-namespace   2/2     Running   2          2d    <none>

$ kubectl label pod shared-namespace app=shared # set new label
pod/shared-namespace labeled
```

Create a shared service with the configs.
```yaml
apiVersion: v1
kind: Service
metadata:
  named: shared-service
spec:
  selector:
    app: shared
  ports:
  - protocol: TCP
    port: 80
    targetPort: 80
```
Now apply this file to the cluster.
```shell
$ kubectl apply -f svc.yaml
service/shared-service created
```
view the svc using command
```shell
kubectl get svc
NAME             TYPE        CLUSTER-IP       EXTERNAL-IP   PORT(S)   AGE
kubernetes       ClusterIP   10.96.0.1        <none>        443/TCP   23d
shared-service   ClusterIP   10.105.245.154   <none>        80/TCP    3m28s
```
View the endpointslice.
```shell
$ kubectl get endpointslice
NAME                   ADDRESSTYPE   PORTS   ENDPOINTS       AGE
kubernetes             IPv4          8443    192.168.39.91   23d
shared-service-p5t5x   IPv4          80      10.244.0.42     5m25s
```
> [!question] What is an Endpointslice?
> It resources in your current Kubernetes namespace. EndpointSlices are the scalable replacement for the legacy `Endpoints` API, grouping backend Pod IPs and ports (up to 100 per slice by default) so `kube-proxy` and CoreDNS can route Service traffic efficiently.

Check the pod IP
```shell
$ kubectl get pods -owide
NAME               READY   STATUS    RESTARTS   AGE    IP            NODE       NOMINATED NODE   READINESS GATES
shared-namespace   2/2     Running   5          4d1h   10.244.0.42   minikube   <none>           <none>
```


Now we can view that a new entry in the node's host iptables is created with the in comment attach to it contains "default/shared-service".(default->kubernetes default namespace and shared-service->service namespace).
Or may use the service IP from `kubectl get svc`.
```shell
$ iptables -t nat -L KUBE-SERVICES | grep shared-service
KUBE-SVC-2JWKBRQZFJKXWXF4  tcp  --  anywhere             10.105.245.154       /* default/shared-service cluster IP */ tcp dpt:www

$ iptables -t nat -L KUBE-SERVICES -n --line-numbers | grep 10.105.245.154 
7    KUBE-SVC-2JWKBRQZFJKXWXF4  tcp  --  0.0.0.0/0            10.105.245.154       /* default/shared-service cluster IP */ tcp dpt:80
```

To get more inside the service chain use the target id as chain Link (with -L flag)
```shell
$ iptables -t nat -L KUBE-SVC-2JWKBRQZFJKXWXF4 -n --line-numbers                       
Chain KUBE-SVC-2JWKBRQZFJKXWXF4 (1 references)
num  target     prot opt source               destination         
1    KUBE-MARK-MASQ  tcp  -- !10.244.0.0/16        10.105.245.154       /* default/shared-service cluster IP */ tcp dpt:80
2    KUBE-SEP-6C3VJ3WM4HDJTCCT  all  --  0.0.0.0/0            0.0.0.0/0            /* default/shared-service -> 10.244.0.42:80 */ 
```
further get inside the pod chain using the target id again
```shell
$ iptables -t nat -S KUBE-SEP-6C3VJ3WM4HDJTCCT 
-N KUBE-SEP-6C3VJ3WM4HDJTCCT
-A KUBE-SEP-6C3VJ3WM4HDJTCCT -s 10.244.0.42/32 -m comment --comment "default/shared-service" -j KUBE-MARK-MASQ
-A KUBE-SEP-6C3VJ3WM4HDJTCCT -p tcp -m comment --comment "default/shared-service" -m tcp -j DNAT --to-destination 10.244.0.42:80
```

### CoreDNS
CoreDNS is a DNS server. It is written in Go. It can be use in multitude of environment because of its flexibility.

- flexible, extensible DNS server
- used by the Kubernetes cluster to resolve service names (like my-service.default.svc.cluster.local)
- replacing the older kube-dns for better performance, plugin support, and simpler configs.

To look where the coreDNS is running in the node
```shell
$ kubectl get pods -n kube-system | grep dns
coredns-7d764666f9-bfd45           1/1     Running   7              23d

$ kubectl get svc -n kube-system | grep dns
kube-dns         ClusterIP   10.96.0.10       <none>        53/UDP,53/TCP,9153/TCP   23d
```

This pod runs a coreDNS inside of it with a which we can view using the command.
```shell
$ kubectl -n kube-system get configmap coredns -o yaml
apiVersion: v1
data:
  Corefile: |
    .:53 {
        log
        errors
        health {
           lameduck 5s
        }
        ready
        kubernetes cluster.local in-addr.arpa ip6.arpa {
           pods insecure
           fallthrough in-addr.arpa ip6.arpa
           ttl 30
        }
        prometheus :9153
        hosts {
           192.168.39.1 host.minikube.internal
           fallthrough
        }
        forward . /etc/resolv.conf {
           max_concurrent 1000
        }
        cache 30 {
           disable success cluster.local
           disable denial cluster.local
        }
        loop
        reload
        loadbalance
    }
kind: ConfigMap
metadata:
  creationTimestamp: "2026-11-03T09:22:59Z"
  name: coredns
  namespace: kube-system
  resourceVersion: "313"
  uid: 626cda2e-0f93-455a-9c1b-ce7e9871379a
```

**Domain Name => What is does**
my-service => Searches in pod's  namespace
my-service.default => Searches in "default" namespace
my-service.default.svc.cluster.local => Fully Qualified Domain Name (FQDN)

#### Create a new deployment to observer the coreDNS

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: nginx
spec:
  containers:
    - name: nginx
      image: nginx

---
apiVersion: v1
kind: Service
metadata:
  name: nginx-service
spec:
  selector:
    app: nginx
  ports:
    - port: 80
      targetPort: 80
```

Now apply this file to the cluster.
```shell
$ kubectl apply -f nginx-pod.yaml # create it
pod/nginx unchanged
service/nginx-service created

$ kubectl get pods # view pods
NAME               READY   STATUS    RESTARTS   AGE
nginx              1/1     Running   0          2m39s
shared-namespace   2/2     Running   5          4d1h

$ kubectl get svc # view services
NAME             TYPE        CLUSTER-IP       EXTERNAL-IP   PORT(S)   AGE
kubernetes       ClusterIP   10.96.0.1        <none>        443/TCP   23d
nginx-service    ClusterIP   10.108.108.140   <none>        80/TCP    2m21s
shared-service   ClusterIP   10.105.245.154   <none>        80/TCP    65m
```

run a busybox container to try dns query to nginx-pod from this pod.
```shell
$ kubectl run -it --rm busybox --image=busybox --restart=Never -- sh
/ # All commands and output from this session will be recorded in container logs, including credentials and sensitive information passed through the command prompt.
If you don't see a command prompt, try pressing enter.
/ # nslookup nginx-service # make a dns query
Server:		10.96.0.10
Address:	10.96.0.10:53

** server can't find nginx-service.cluster.local: NXDOMAIN

Name:	nginx-service.default.svc.cluster.local
Address: 10.108.108.140

** server can't find nginx-service.svc.cluster.local: NXDOMAIN

** server can't find nginx-service.svc.cluster.local: NXDOMAIN

** server can't find nginx-service.cluster.local: NXDOMAIN 
/ # exit
```


### Role Based Access Control (RBAC)
![[kubernetes-role-based-access-control|692]]

Role => RoleBinding (namespace scope)
ClusterRole => ClusterRoleBinding (cluster scope)
#### Cluster Role Creation
Create a cluster role to create deployment and daemonset
##### Account creation
```shell
$ kubectl create ns app # create a new namespace called "app"
namespace/app created

$ kubectl create sa demo-sa -n app # new service account for ns "app"
serviceaccount/demo-sa created

$ kubectl get sa -n app # fetch all service account of ns "app"
NAME      AGE
default   26s
demo-sa   13s
```

Creating the crets for out new service account
```shell
$ kubectl create token demo-sa -n app
eyJhbGciOiJSUzI1NiIsImtpZCI6IkxEM2Z6bkVhNjEwalZ3SE5zajU3QXM5WTNTUTNhTngzbE44aWJlNEYzU3cifQ.eyJhdWQiOlsiaHR0cHM6Ly9rdWJlcm5ldGVzLmRlZmF1bHQuc3ZjLmNsdXN0ZXIubG9jYWwiXSwiZXhwIjoxNzk1ODc1ODg2LCJpYXQiOjE3OTU4NzIyODYsImlzcyI6Imh0dHBzOi8va3ViZXJuZXRlcy5kZWZhdWx0LnN2Yy5jbHVzdGVyLmxvY2FsIiwianRpIjoiZGY2MmJlYjktZjdhYi00NTE0LWE0N2ItM2M2NDUwMTI5ODYzIiwia3ViZXJuZXRlcy5pbyI6eyJuYW1lc3BhY2UiOiJhcHAiLCJzZXJ2aWNlYWNjb3VudCI6eyJuYW1lIjoiZGVtby1zYSIsInVpZCI6ImUyNzBmNzhjLWI2YWMtNDI4Mi1hY2IxLWUxNzgzYTAxMjk1MiJ9fSwibmJmIjoxNzk1ODcyMjg2LCJzdWIiOiJzeXN0ZW06c2VydmljZWFjY291bnQ6YXBwOmRlbW8tc2EifQ.wFnwiv40w8CUSdhQfAIUuVt9BVzU_UjINSun8uOAd7HD8_kbWHnGBPEbpBPif-aXVTxHKU_n_O8m0R33ciJ_0MEf2fr1wLQZ6m2eu6JrlVn_bGaoVv_TwxV9yBrphCibCS_5U0suupDrcCh5KMd2WdbyceZj1ll8BRcgmB782py0eYjNXTiqQMsyKc1DApDAxxCwEl_f8JoR8NzHvZba7FOG5hL7ULKk9k4cQcXKkeuzpYkvilTK2AHY9Nk6MSP5OV47x657-la5X2jC6pJd83CvV5YeG8hLE6dPVvTBes5dr49Hdgz1Y8S1uQeGp6canJJq121LppJnF0U0QxW4Rg
```

##### Cluster Role Creation
```shell
$ kubectl create  clusterrole my-rules \
  --verb=create \
  --resource=deployments.apps \
  --dry-run=client -o yaml > my-rules.yaml
  
$ cat my-rules.yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: my-rules
rules:
- apiGroups:
  - apps
  resources:
  - deployments
  - daemonsets # implicit addition by the developer (not from the above shell command)
  verbs:
  - create
    
# Now apply the modified yaml(above is already modified)
$ kubectl apply -f my-rules.yaml
clusterrole.rbac.authorization.k8s.io/my-rules created
```

##### Bind Service account to Cluster Role
```shell
$ kubectl create clusterrolebinding demo-sa-global-binding \
  --clusterrole=my-rules \
  --serviceaccount=app:demo-sa # <namespace:serviceaccount>
clusterrolebinding.rbac.authorization.k8s.io/demo-sa-global-binding created
```


```shell
$ kubectl auth can-i create deployment \
  --as=system:serviceaccount:app:demo-sa \
  --namespace app
yes

$ kubectl auth can-i create daemonset \
  --as=system:serviceaccount:app:demo-sa \
  --namespace app
yes

$ kubectl auth can-i delete deployment \
  --as=system:serviceaccount:app:demo-sa \
  --namespace app
no

$ kubectl auth can-i get pod \       
  --as=system:serviceaccount:app:demo-sa \
  --namespace app
no
```

###### Try to create a pod first than a deployment
Creating a pod
```shell
$ kubectl run test-deploy \
  --image=nginx \
  --restart=Always \
  --dry-run=client -o yaml | \
  kubectl apply --as=system:serviceaccount:app:demo-sa -f -
Error from server (Forbidden): error when retrieving current configuration of:
Resource: "/v1, Resource=pods", GroupVersionKind: "/v1, Kind=Pod"
Name: "test-deploy", Namespace: "default"
from server for: "STDIN": pods "test-deploy" is forbidden: User "system:serviceaccount:app:demo-sa" cannot get resource "pods" in API group "" in the namespace "default"
```

Creating a deployment
```shell
$ kubectl create deployment test-deploy \
  --image=nginx \
  --replicas 2 \
  -n app \
  --as=system:serviceaccount:app:demo-sa
deployments.app/test-deploy created
```


#### Task
Give a service account name demo2-sa in namespace dev1 permission to create Deployment only in that namespace, and then use its token to perform an API call (e.g., POST Secret) to test what it can and cannot do.

##### Solution
```shell
$ kubectl create ns dev1
namespace/dev1 created

$ kubectl create serviceaccount demo2-sa -n dev1
serviceaccount/demo2-sa created

$ kubectl create role demo2-deployment-creator \
  --verb=create \
  --resource=deployment.app \
  -n dev1
role.rbac.authorization.k8s.io/demo2-deployment-creator created

$ kubectl create rolebinding demo2-sa-deplyment-binder \
  --role=demo2-deployment-creator \
  --serviceaccount=dev1:demo2-sa \
  -n dev1
rolebinding.rbac.authorization.k8s.io/demo2-sa-deplyment-binder created

$ kubectl auth can-i create deployment \
  --namespace=dev1 \
  --as=system:serviceaccount:dev1:demo2-sa
yes

$ TOKEN=$(kubectl create token demo2-sa -n dev1)
$ APISERVER=$(kubectl config view --minify -o jsonpath='{.clusters[0].cluster.server}')

# this gonna fail because sa only allow to create deployment
$ curl -k -X POST $APISERVER/api/v1/namespaces/dev1/secrets \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{
	  "apiVersion: "v1",
	  "kind": "Secret",
	  "metadata": {
		  "name": "demo-secret"
	  },
	  "data": {
		  "key": "'$SECRET_DATA'"
	  }
  }'
{
  "kind": "Status",
  "apiVersion": "v1",
  "metadata": {},
  "status": "Failure",
  "message": "secrets is forbidden: User \"system:serviceaccount:dev1:demo2-sa\" cannot create resource \"secrets\" in API group \"\" in the namespace \"dev1\"",
  "reason": "Forbidden",
  "details": {
    "kind": "secrets"
  },
  "code": 403
}

# try to create a deployment using the service-account
$ curl -k -X POST \
  $APISERVER/apis/apps/v1/namespaces/dev1/deployments \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{
  "apiVersion": "apps/v1",
  "kind": "Deployment",
  "metadata": {
	"name": "nginx-from-sa"
  },
  "spec": {
	"replicas": 1,
	"selector": {
	  "matchLabels": {
		"app": "nginx"
	  }
	},
	"template": {
	  "metadata": {
		"labels": {
		  "app": "nginx"
		}
	  },
	  "spec": {
		"containers": [
		  {
			"name": "nginx",
			"image": "nginx"
		  }
		]
	  }
	}
  }
}'
{
  "kind": "Deployment",
  "apiVersion": "apps/v1",
  "metadata": {
    "name": "nginx-from-sa",
    "namespace": "dev1",
    "uid": "54004de4-9d05-4dee-aead-2919d1cacfc2",
    "resourceVersion": "51121",
    "generation": 1,
    "creationTimestamp": "2026-11-28T14:25:54Z",
    "managedFields": [
      {
        "manager": "curl",
        "operation": "Update",
        "apiVersion": "apps/v1",
        "time": "2026-11-28T14:25:54Z",
        "fieldsType": "FieldsV1",
        "fieldsV1": {
          "f:spec": {
            "f:progressDeadlineSeconds": {},
            "f:replicas": {},
            "f:revisionHistoryLimit": {},
            "f:selector": {},
            "f:strategy": {
              "f:rollingUpdate": {
                ".": {},
                "f:maxSurge": {},
                "f:maxUnavailable": {}
              },
              "f:type": {}
            },
            "f:template": {
              "f:metadata": {
                "f:labels": {
                  ".": {},
                  "f:app": {}
                }
              },
              "f:spec": {
                "f:containers": {
                  "k:{\"name\":\"nginx\"}": {
                    ".": {},
                    "f:image": {},
                    "f:imagePullPolicy": {},
                    "f:name": {},
                    "f:resources": {},
                    "f:terminationMessagePath": {},
                    "f:terminationMessagePolicy": {}
                  }
                },
                "f:dnsPolicy": {},
                "f:restartPolicy": {},
                "f:schedulerName": {},
                "f:securityContext": {},
                "f:terminationGracePeriodSeconds": {}
              }
            }
          }
        }
      }
    ]
  },
  "spec": {
    "replicas": 1,
    "selector": {
      "matchLabels": {
        "app": "nginx"
      }
    },
    "template": {
      "metadata": {
        "labels": {
          "app": "nginx"
        }
      },
      "spec": {
        "containers": [
          {
            "name": "nginx",
            "image": "nginx",
            "resources": {},
            "terminationMessagePath": "/dev/termination-log",
            "terminationMessagePolicy": "File",
            "imagePullPolicy": "Always"
          }
        ],
        "restartPolicy": "Always",
        "terminationGracePeriodSeconds": 30,
        "dnsPolicy": "ClusterFirst",
        "securityContext": {},
        "schedulerName": "default-scheduler"
      }
    },
    "strategy": {
      "type": "RollingUpdate",
      "rollingUpdate": {
        "maxUnavailable": "25%",
        "maxSurge": "25%"
      }
    },
    "revisionHistoryLimit": 10,
    "progressDeadlineSeconds": 600
  },
  "status": {}
}

$ kubectl get deploy -n dev1
NAME            READY   UP-TO-DATE   AVAILABLE   AGE
nginx-from-sa   1/1     1            1           73s
```

```shell
$ kubectl apply -f sa
serviceaccount/deployment-manager created

$ kubectl apply -f role
role.rbac.authorization.k8s.io/deployment-creator created

$ kubectl apply -f rb
rolebinding.rbac.authorization.k8s.io/deployment-manager-binding created

$ kubectl auth can-i create deployment \
  --as=system:serviceaccount:default:deployment-manager
yes

$ kubectl auth can-i create secrets \
  --as=system:serviceaccount:default:deployment-manager
no

# Creating and binding a new secrets-manger role to service account
$ kubectl apply -f role1
role.rbac.authorization.k8s.io/secret-manager created

$ kubectl apply -f rb1
rolebinding.rbac.authorization.k8s.io/secret-manager-binding created

# now it says yes as the new role is assigned 
$ kubectl auth can-i create secrets \
  --as=system:serviceaccount:default:deployment-manager
yes

$ kubectl auth can-i create services \
  --as=system:serviceaccount:default:deployment-manager
no
```

##### Implement admission policy
```shell
$ kubectl apply -f admission.yaml
validatingadmissionpolicy.admissionregistration.k8s.io/limit-deployment-replicas created
validatingadmissionpolicybinding.admissionregistration.k8s.io/limit-replicas-prod-binding created

$ kubectl label ns default environment=test
namespace/default labeled

$ kubectl create deploy nginx --image=nginx --replicas=6
error: failed to create deployment: deployments.apps "nginx" is forbidden: ValidatingAdmissionPolicy 'limit-deployment-replicas' with binding 'limit-replicas-prod-binding' denied request: Deployments cannot exceed 5 replicas.
```

### Pods
Pods are the smallest deployable unit in kubernetes
![[kubernetes-pods|692]]

```shell
$ kubectl create ns demo
namespace/demo created

$ kubectl get pods -n demo
No resources found in demo namespace.

# imperative way to run a pod
$ kubectl run nginxdemo --image=nginx
pod/nginxdemo created

$ kubectl get pods -n demo
kubectl get pods -n demo              
NAME        READY   STATUS              RESTARTS   AGE
nginxdemo   0/1     ContainerCreating   0          2m38s

$ kubectl describe pod nginxdemo -n demo
Name:             nginxdemo
Namespace:        demo
Priority:         0
Service Account:  default
Node:             minikube/192.168.39.91
Start Time:       Sun, 29 Nov 2026 21:38:12 +0530
Labels:           run=nginxdemo
Annotations:      <none>
Status:           Pending
IP:               
IPs:              <none>
Containers:
  nginxdemo:
    Container ID:   
    Image:          nginx
    Image ID:       
    Port:           <none>
    Host Port:      <none>
    State:          Waiting
      Reason:       ContainerCreating
    Ready:          False
    Restart Count:  0
    Environment:    <none>
    Mounts:
      /var/run/secrets/kubernetes.io/serviceaccount from kube-api-access-sbz4k (ro)
Conditions:
  Type                        Status
  PodReadyToStartContainers   False 
  Initialized                 True 
  Ready                       False 
  ContainersReady             False 
  PodScheduled                True 
Volumes:
  kube-api-access-sbz4k:
    Type:                    Projected (a volume that contains injected data from multiple sources)
    TokenExpirationSeconds:  3607
    ConfigMapName:           kube-root-ca.crt
    Optional:                false
    DownwardAPI:             true
QoS Class:                   BestEffort
Node-Selectors:              <none>
Tolerations:                 node.kubernetes.io/not-ready:NoExecute op=Exists for 300s
                             node.kubernetes.io/unreachable:NoExecute op=Exists for 300s
Events:
  Type    Reason     Age   From               Message
  ----    ------     ----  ----               -------
  Normal  Scheduled  90s   default-scheduler  Successfully assigned demo/nginxdemo to minikube
  Normal  Pulling    89s   kubelet            spec.containers{nginxdemo}: Pulling image "nginx"
```

Declarative way to run a pod
```shell
$ kubectl 
```





02:34:34