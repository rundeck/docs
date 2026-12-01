---
redirectFrom: /administration/runner/runner-advancedsetup
title: "Custom Configuration"
---

## Proxying Runner connections

Runners can be configured to connect through a HTTP/HTTPS proxy. Proxies are commonly used to centralize and secure outbound traffic from the datacenter to internet services. The proxy configuration is optional and is added as java command line arguments when the runner process is started.

### Proxy configuration without proxy authentication

The following example will allow the runner to connect through the secure company proxy with address wp.acme.corp.

```
java -Dmicronaut.http.client.proxy-type=http -Dmicronaut.http.client.proxy-address=wp.acme.corp:443 -jar pd-runner.jar
```

1. `-Dmicronaut.http.client.proxy-type` is set to `http`
1. `-Dmicronaut.http.client.proxy-address` is set to the secure proxy company address.

### Proxy configuration with proxy authentication

The following example adds basic auth proxy configuration to the runner. The proxy-type and proxy-address settings are the same as the unauthenticated access example.

```
java -Dmicronaut.http.client.proxy-type=http -Dmicronaut.http.client.proxy-address=wp.acme.corp:443 -Dmicronaut.http.client.proxy-username=proxyUsernameString -Dmicronaut.http.client.proxy-password=proxyPassString -jar pd-runner.jar
```

1. `-Dmicronaut.http.client.proxy-username` is set to the user that is allowed to connect through the secure proxy.
1. `-Dmicronaut.http.client.proxy-password` is set to the secure proxy user password.

## Configure Java Heap Size

To configure the Java heap size for the Runner, add these parameters when starting it.

`-Xms` sets the initial Java heap size.

`-Xmx` sets the maximum Java heap size.

Example:
```
java -Xms4g -Xmx6g -jar pd-runner.jar
```

In this example, the Runner will start with an initial heap size of 4GB and can use a maximum of 6GB.

## Override temporary directory

To override the temporary directory used by the Runner, add these parameters when starting it.

`runner.rundeck.overrideTempDir:` 'true' to override the temporary directory, or 'false' to retain the default directory '/temp'.

`runner.dirs.tmp:` the new temporary directory.

Example:
```
java -Drunner.rundeck.overrideTempDir=true -Drunner.dirs.tmp=/your/custom/dir -jar pd-runner.jar
```

## Performance tuning for high-throughput Runners

When a Runner handles a large volume of concurrent operations, produces a large volume of log output, or polls an oversized invocation payload, the default configuration may not be sufficient. In that case, the server can emit the error:

```text
Failed: IOFailure: Runner did not deliver reports in the configured timeout period
```

This error means the server did not receive any status report from the Runner for a consecutive 10-minute window for an in-flight operation. It typically indicates either that the Runner is saturated under load or that the Runner's HTTP client failed while fetching a large invocation payload (see [HTTP client tuning](#http-client-tuning)), rather than that the operation itself hung.

The properties below are the main levers available to increase capacity and avoid this class of error. All of them can be passed as JVM system properties with `-D` on the Runner command line (or via `application.yml` and container environment variables, as shown in later sections).

:::tip
To confirm which bottleneck is causing the timeout before tuning, consult the [Runner Metrics Reference](/administration/runner/runner-management/runner-metrics.md). It documents the operation-queue and report-delivery metrics that show saturation building before the server times out.
:::

### Operation concurrency

The Runner runs each operation in a thread from a fixed-size pool. When the pool is full, additional operations wait in an unbounded queue, and no status reports are emitted for queued operations.

#### `runner.operations.maxRunning`

* **Default:** `50`
* **Purpose:** Maximum number of operations the Runner will execute in parallel.
* **When to increase:** If you regularly submit bursts of more than 50 operations and see operations sitting "Queued" for a long time, or if the server reports timeouts for operations that were sitting in the queue.
* **Caveats:** More concurrency means more threads, more memory and more concurrent log streams. Increase [`-Xmx`](#configure-java-heap-size) proportionally.

Example — double the default concurrency:

```
java -Drunner.operations.maxRunning=100 -Xmx8g -jar pd-runner.jar
```

### Report delivery

The Runner batches status reports in memory and flushes them to the server on a fixed interval. Under high log volume, the batch may fill before the interval elapses; if the flush rate is too slow, the in-memory queue grows and the server eventually times out waiting for a batch.

:::warning
Changing these values increases the rate and/or size of HTTP requests that reach the server. On busy deployments this can significantly raise CPU, memory and database load on the Rundeck server. **The default values are recommended.** Only tune these properties after confirming the Runner is the bottleneck, and validate the server's resource usage after each change.
:::

#### `runner.reporter.sendRate`

* **Default:** `2s`
* **Purpose:** How often the Runner flushes queued reports to the server.
* **When to decrease:** When operations produce heavy log output and reports accumulate in memory faster than they are sent. A lower value (e.g. `1s`) flushes more often but increases HTTP request rate.

#### `runner.reporter.sendBatchSize`

* **Default:** `1000`
* **Purpose:** Maximum number of reports sent in a single HTTP request.
* **When to increase:** When you see the Runner hitting the batch cap repeatedly (reports accumulate because each flush can only drain 1000 at a time). Larger batches are more efficient per request but produce larger payloads.

Example — flush faster with bigger batches:

```
java -Drunner.reporter.sendRate=1s -Drunner.reporter.sendBatchSize=2000 -jar pd-runner.jar
```

### HTTP client tuning

The Runner uses a Micronaut HTTP client to deliver reports and poll `/api/40/runner/invocations` for new operations. Under high concurrency or when jobs dispatch large invocation payloads, the default connection pool, response size limit, and read timeouts may be too small.

#### `micronaut.http.client.pool.max-connections`

* **Default:** `50`
* **Purpose:** Size of the HTTP connection pool used by the Runner to talk to the server.
* **When to increase:** When the Runner is running many concurrent operations (`runner.operations.maxRunning` increased) and you also increase the polling / reporting frequency. A good rule of thumb is to keep this greater than or equal to `maxRunning`.

#### `micronaut.http.client.pool.acquire-timeout`

* **Default:** `10s`
* **Purpose:** Maximum time a thread will wait for a free connection in the pool before failing.
* **When to increase:** When you see intermittent `HttpClientException` or "connection not available" errors under load. Increase together with `max-connections`.

#### `micronaut.http.client.max-content-length`

* **Default:** `10MB` (`10485760` bytes)
* **Purpose:** Maximum HTTP response body size the Runner accepts from the Rundeck server, including invocation payloads returned by `/api/40/runner/invocations`.
* **When to increase:** When workflow steps (`nodeStep: false`) or plugins target large node inventories, or include extensive node attributes or bundled Key Storage secrets, causing the invocation payload to exceed 10 MiB. When this limit is exceeded, the Runner logs `io.micronaut.http.client.exceptions.ContentLengthExceededException: ... The received length [...] exceeds the maximum allowed content length [10485760]`, the invocation is never executed, and the step fails on the server after 10 minutes with `IOFailure: Runner did not deliver reports in the configured timeout period`.
* **Caveats:** Raising `max-content-length` alone is usually not sufficient for large invocations because serializing and transferring a multi-megabyte payload can also exceed the default 60-second read timeouts. Increase [`micronaut.http.client.read-timeout`](#micronaut-http-client-read-timeout), [`micronaut.http.client.read-idle-timeout`](#micronaut-http-client-read-idle-timeout), and [`-Xmx`](#configure-java-heap-size) together. Accepts Micronaut size values (such as `50MB`) or raw byte counts (such as `52428800`).

#### `micronaut.http.client.read-timeout`

* **Default:** `60s`
* **Purpose:** Maximum time to wait for a single HTTP response from the server to complete.
* **When to increase:** When the network path to the server is slow, when the server is under heavy load and takes longer to acknowledge batched reports, or when polling large invocation payloads. If you raise `micronaut.http.client.max-content-length` for large invocations without also raising `read-timeout` and [`micronaut.http.client.read-idle-timeout`](#micronaut-http-client-read-idle-timeout) (for example, to `300s`), the Runner can still fail during polling with `io.micronaut.http.client.exceptions.ReadTimeoutException: Read Timeout` and trigger the 10-minute report timeout.

#### `micronaut.http.client.read-idle-timeout`

* **Default:** `60s`
* **Purpose:** Maximum time an open HTTP connection may remain idle while reading a response from the server before closing.
* **When to increase:** Increase together with [`micronaut.http.client.read-timeout`](#micronaut-http-client-read-timeout) (for example, to `300s`) and [`micronaut.http.client.max-content-length`](#micronaut-http-client-max-content-length) when tuning a Runner to fetch large invocation payloads so server-side serialization or transfer pauses do not close the polling connection prematurely.

#### `micronaut.http.client.connect-timeout`

* **Default:** `10s`
* **Purpose:** Maximum time to establish a TCP connection to the server.

Example — expand the HTTP pool for a high-concurrency Runner:

```bash
java \
  -Drunner.operations.maxRunning=100 \
  -Dmicronaut.http.client.pool.max-connections=120 \
  -Dmicronaut.http.client.pool.acquire-timeout=30s \
  -Xmx8g \
  -jar pd-runner.jar
```

Example — raise response size and read timeouts for large invocation payloads (over 10 MiB):

```bash
java \
  -Dmicronaut.http.client.max-content-length=50MB \
  -Dmicronaut.http.client.read-timeout=300s \
  -Dmicronaut.http.client.read-idle-timeout=300s \
  -Xmx6g \
  -jar pd-runner.jar
```

## Using custom YAML configuration

In addition to passing configuration via JVM system properties (`-D` flags), you can place a custom `application.yml` file alongside the Runner JAR. This file allows you to define all settings in a structured format, which can be easier to maintain than long command lines.

### Creating a custom YAML file

1. Create an `application.yml` file in the same directory as `pd-runner.jar`.
2. Add any configuration properties in YAML format:

```yaml
runner:
  operations:
    maxRunning: 100

micronaut:
  http:
    client:
      pool:
        max-connections: 120
      # Large invocation payloads (50 MiB limit and 300s read timeouts)
      max-content-length: 50MB
      read-timeout: 300s
      read-idle-timeout: 300s
      connect-timeout: 10s
```

3. Start the Runner with the `-Dmicronaut.config.files` flag pointing to your YAML file:

```bash
java -Dmicronaut.config.files=application.yml -jar pd-runner.jar
```

:::tip
You can combine YAML configuration with command-line properties. Command-line properties (`-D` flags) take precedence over values in `application.yml`, which is useful for overriding specific settings without modifying the file.
:::

### Docker configuration with environment variables

For Docker deployments, it's easier to use environment variables instead of mounting YAML files. Micronaut automatically maps environment variables to configuration properties using the following convention:

- Replace `.` and `-` with `_`
- Use uppercase letters
- Nested properties use `_` as separator

**Docker compose file**

```yaml
version: '3.9'
services:
  runner:
    image: 'rundeckpro/runner:6.3.0'
    environment:
      - RUNNER_RUNDECK_CLIENT_ID=<your-runner-id>
      - 'RUNNER_RUNDECK_SERVER_URL=https://<your-subdomain>.runbook.pagerduty.cloud'
      - RUNNER_RUNDECK_SERVER_TOKEN=<your-api-token>
      # Operation concurrency
      - RUNNER_OPERATIONS_MAXRUNNING=100
      # HTTP client pool
      - MICRONAUT_HTTP_CLIENT_POOL_MAX_CONNECTIONS=120
      # Large invocation payloads (50 MiB limit and 300s read timeouts)
      - MICRONAUT_HTTP_CLIENT_MAX_CONTENT_LENGTH=52428800
      - MICRONAUT_HTTP_CLIENT_READ_TIMEOUT=300s
      - MICRONAUT_HTTP_CLIENT_READ_IDLE_TIMEOUT=300s
```

**Docker run command**

```bash
docker run \
  --name runner \
  -e RUNNER_RUNDECK_CLIENT_ID=<your-runner-id> \
  -e RUNNER_RUNDECK_SERVER_URL=https://<your-subdomain>.runbook.pagerduty.cloud \
  -e RUNNER_RUNDECK_SERVER_TOKEN=<your-api-token> \
  -e RUNNER_OPERATIONS_MAXRUNNING=100 \
  -e MICRONAUT_HTTP_CLIENT_POOL_MAX_CONNECTIONS=120 \
  -e MICRONAUT_HTTP_CLIENT_MAX_CONTENT_LENGTH=52428800 \
  -e MICRONAUT_HTTP_CLIENT_READ_TIMEOUT=300s \
  -e MICRONAUT_HTTP_CLIENT_READ_IDLE_TIMEOUT=300s \
  rundeckpro/runner:6.3.0
```

## Configuring logging levels

You can adjust log levels in the `application.yml` file to increase visibility during troubleshooting or reduce noise in production.

Add a `logger.levels` section to your `application.yml`:

```yaml
---
# Custom configuration for Runner

# Logging configuration
logger:
  levels:
    # HTTP Client logging to monitor requests/responses
    io.micronaut.http.client: DEBUG
    io.micronaut.http.client.netty: DEBUG
    io.micronaut.http.client.netty.DefaultHttpClient: TRACE

    # Reporter logging
    com.rundeck.sidecar.agent.server.RESClient: DEBUG
    com.rundeck.sidecar.agent.operations.reporting.InMemoryOperationReporter: DEBUG
    com.rundeck.sidecar.agent.operations.reporting: INFO
    com.rundeck.sidecar.agent.operations.OperationService: INFO

# Runner configuration
runner:
  operations:
    maxRunning: 100
  reporter:
    sendRate: 1s
    sendBatchSize: 2000
```

Start the Runner with the configuration file:

```bash
java -Dmicronaut.config.files=application.yml -jar pd-runner.jar
```

### Common logging scenarios

**Debug HTTP requests to Rundeck server**

See all HTTP requests, responses, headers and bodies between Runner and server:

```yaml
logger:
  levels:
    io.micronaut.http.client: TRACE
    io.micronaut.http.client.netty.DefaultHttpClient: TRACE
```

**Debug operation execution and reporting**

```yaml
logger:
  levels:
    com.rundeck.sidecar.agent.operations: DEBUG
    com.rundeck.sidecar.agent.operations.OperationService: TRACE
    com.rundeck.sidecar.agent.operations.reporting: DEBUG
```

**Reduce noise in production**

```yaml
logger:
  levels:
    root: WARN
    com.rundeck.sidecar: INFO
```

### Quick command-line log level override

For quick testing, you can set log levels via system properties without modifying the YAML file:

```bash
# Set specific package to DEBUG
java -Dlogger.levels.io.micronaut.http.client=DEBUG -jar pd-runner.jar

# Multiple loggers
java \
  -Dlogger.levels.root=WARN \
  -Dlogger.levels.com.rundeck.sidecar=DEBUG \
  -Dlogger.levels.io.micronaut.http.client=TRACE \
  -jar pd-runner.jar
```

### Docker logging configuration

Use environment variables to set log levels in Docker:

**Docker compose file**

```yaml
version: '3.9'
services:
  runner:
    image: 'rundeckpro/runner:6.3.0'
    environment:
      - RUNNER_RUNDECK_CLIENT_ID=<your-runner-id>
      - 'RUNNER_RUNDECK_SERVER_URL=https://<your-subdomain>.runbook.pagerduty.cloud'
      - RUNNER_RUNDECK_SERVER_TOKEN=<your-api-token>
      # Enable HTTP client debug logging
      - LOGGER_LEVELS_IO_MICRONAUT_HTTP_CLIENT=DEBUG
      - LOGGER_LEVELS_IO_MICRONAUT_HTTP_CLIENT_NETTY=DEBUG
      # Enable reporter debug logging
      - LOGGER_LEVELS_COM_RUNDECK_SIDECAR_AGENT_OPERATIONS_REPORTING=DEBUG
```

**Docker run command**

```bash
docker run \
  --name runner \
  -e RUNNER_RUNDECK_CLIENT_ID=<your-runner-id> \
  -e RUNNER_RUNDECK_SERVER_URL=https://<your-subdomain>.runbook.pagerduty.cloud \
  -e RUNNER_RUNDECK_SERVER_TOKEN=<your-api-token> \
  -e LOGGER_LEVELS_IO_MICRONAUT_HTTP_CLIENT=DEBUG \
  -e LOGGER_LEVELS_COM_RUNDECK_SIDECAR_AGENT_OPERATIONS_REPORTING=DEBUG \
  rundeckpro/runner:6.3.0
```

## Runner APIs

[Runner APIs](/api/index.md#runner-management) are available to create, edit, download, and delete Runners.

## Runner configuration in a Docker container

You can configure java command line arguments properties by using the 'command' property in a docker compose file or docker run command.

This will override the default command on the container startup (`java -jar pd-runner.jar``) to the java command with the appropriated arguments.

Here is an example for a Proxy configuration on a Runner container:

**Docker compose file**

```
version: '3.9'
services:
    runner:
        image: 'rundeckpro/runner:6.3.0'
        environment:
            - RUNNER_RUNDECK_CLIENT_ID=<your-runner-id>
            - 'RUNNER_RUNDECK_SERVER_URL=https://<your-subdomain>.runbook.pagerduty.cloud'
            - RUNNER_RUNDECK_SERVER_TOKEN=<your-api-token>
        command: "java -Dmicronaut.http.client.proxy-type=http -Dmicronaut.http.client.proxy-address=proxysrv:443 -jar pd-runner.jar"
```

**Docker run command**

```
docker run \
  --name runner \
  -e RUNNER_RUNDECK_CLIENT_ID=<your-runner-id> \
  -e RUNNER_RUNDECK_SERVER_URL=https://<your-subdomain>.runbook.pagerduty.cloud \
  -e RUNNER_RUNDECK_SERVER_TOKEN=<your-api-token> \
  rundeckpro/runner:6.3.0 \
  java -Dmicronaut.http.client.proxy-type=http -Dmicronaut.http.client.proxy-address=proxysrv:443 -jar pd-runner.jar
```

## Runner configuration in a Kubernetes container

:::warning
Setting `HTTP_PROXY`, `HTTPS_PROXY`, or `NO_PROXY` as container environment variables has **no effect** on the Runner's connection to the Rundeck server. The Runner's HTTP client (Micronaut) does not read these standard environment variables the way tools like `curl` do — it only honors the `-Dmicronaut.http.client.proxy-*` JVM system properties described in [Proxying Runner connections](#proxying-runner-connections) above.

If only those environment variables are set and the cluster has no direct internet egress, the Runner will still attempt a direct connection to the Rundeck server, get no response, and fail at startup after about 10 seconds with:

```
Connecting to the rundeck server
io.micronaut.http.client.exceptions.ReadTimeoutException: Read Timeout
```
:::

As with Docker, pass the proxy properties by overriding the container's `command`/`args` in the Deployment manifest instead of relying on environment variables:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: runner
spec:
  replicas: 1
  selector:
    matchLabels:
      app: runner
  template:
    metadata:
      labels:
        app: runner
    spec:
      containers:
        - name: runner
          image: rundeckpro/runner:6.3.0
          command: ["java"]
          args:
            - "-Dmicronaut.http.client.proxy-type=http"
            - "-Dmicronaut.http.client.proxy-address=proxysrv:443"
            - "-jar"
            - "pd-runner.jar"
          env:
            - name: RUNNER_RUNDECK_CLIENT_ID
              value: "<your-runner-id>"
            - name: RUNNER_RUNDECK_SERVER_URL
              value: "https://<your-subdomain>.runbook.pagerduty.cloud"
            - name: RUNNER_RUNDECK_SERVER_TOKEN
              value: "<your-api-token>"
```

If the Runner still fails to connect after adding this, confirm that the network path actually requires a proxy (some clusters allow direct egress) and that the `proxy-address` above matches a proxy your cluster nodes can reach.
