# Node Metrics Reference

Rundeck 7.1.0 adds per-project node metrics on the modern monitoring endpoint (`/monitoring/prometheus`), so you can alert on a project whose node count drops, or whose node sources stop loading, directly from Prometheus and Grafana.

These metrics are registered directly on the Micrometer registry, so they follow standard Prometheus naming: dots become underscores.

::: warning Not the same as the loadNodes timers
Series named `rundeck_services_NodeService_project_<name>_loadNodes_*` are timers for how often and how long node loading runs. `_count` is the number of loads, and the other values are load durations. They are not node counts. Use the metrics on this page for node counts.
:::

## Where these metrics are exposed

All metrics on this page are served at `/monitoring/prometheus`, the same endpoint documented in [Using monitoring data](/administration/monitoring/monitoring.md). No separate endpoint or exporter is required.

Scraping never calls a node source. Values are set after each node load and read from memory, so a slow cloud or plugin source does not slow down a scrape.

## Metrics

### Gauges

| Metric | Tags | Description |
|---|---|---|
| `rundeck_project_nodes` | `project` | Number of nodes in the most recently loaded node set. After a load where some node sources failed, this is the partial set, the same set the node list in the UI shows. |
| `rundeck_project_nodes_source_errors` | `project` | Number of node sources that failed in the most recent load. A source counts as failed if it did not load, did not initialize, or fell back to its cached nodes. `0` means every source loaded. |
| `rundeck_project_nodes_last_load_timestamp_seconds` | `project` | Unix time, in seconds, of the most recent completed load, also when some node sources failed. An old value means the project's nodes are no longer being reloaded. Use `rundeck_project_nodes_source_errors` to see failing sources. |

Rundeck loads a project's nodes the first time they are needed, so a project has no series until its nodes have been loaded once. Each project produces three series. The metrics are per instance. In a cluster, each instance reports the nodes it loaded.

::: tip When the error state is unknown
If a load cannot report its source errors, the node count and `rundeck_project_nodes_last_load_timestamp_seconds` still update, and `rundeck_project_nodes_source_errors` keeps its previous value.
:::

## Configuration

Node metrics are on by default. To turn them off:

```properties
rundeck.metrics.project.nodes.enabled=false
```

This can also be set from **System Configuration** in the admin UI and takes effect without a restart. The next node load of each project removes its registered series.

When a project is deleted, its series are removed from the live registry. History already scraped into Prometheus is kept for as long as Prometheus retention allows.

## Example queries

**Node count by project:**
```promql
rundeck_project_nodes
```

**Projects with no nodes:**
```promql
rundeck_project_nodes == 0
```

**Projects where a node source is failing:**
```promql
rundeck_project_nodes_source_errors > 0
```

**Projects whose nodes have not been loaded in the last hour:**
```promql
time() - rundeck_project_nodes_last_load_timestamp_seconds > 3600
```

**Node count dropped by half compared with an hour ago:**
```promql
rundeck_project_nodes < 0.5 * (rundeck_project_nodes offset 1h)
```

The last-load query depends on how often the project's nodes are reloaded. A project with a long node source cache interval only reloads that often.
