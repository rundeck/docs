# Managing Replicas

Runners are composed of one or more Replicas.  To view the Replicas of a Runner, go to the **Runners** page and select the Runner you want to view. The **Replicas** tab will show you the list of Replicas for that Runner.

![View Replicas of a Runner](/assets/img/runner-replicas-list.png)<br>

For more details on the concept of Replicas and Runners, read through the [Concepts & Architecture](/administration/runner/concepts.md).

Replicas can also be managed from within a Project: navigate to the Project, select **Runner Management** from the left navbar, select the Runner and open its **Replicas** tab.

## Permissions

System administrators can view, add and remove Replicas without additional ACL policies. Users whose Runner permissions apply only to a specific Project need the policies below.

<details>
    <summary><u>ACL Permissions for Viewing Replicas at <strong>Project</strong> level</u></summary>

To view the Replicas of a Runner assigned to a Project, users need `read` on Runners within that Project:

```acl
by:
  group: my-user-group-name
description: View Runners and their Replicas within Project
for:
  runner:
  - allow:
    - read
  resource:
  - allow:
    - read
    equals:
      kind: runner
context:
  project: my-project-name
```

- Change **`my-user-group-name`** and **`my-project-name`** in the above ACL policy to the user group and Project that need these permissions.
- The Runner must be assigned to the Project. Replicas of Runners from other Projects are not listed.

:::warning Versions prior to 7.1
Before version 7.1, viewing Replicas from a Project also required application-level `read` on Runners. On those versions, add this read-only policy as a workaround:

```acl
by:
  group: my-user-group-name
description: Application-level read on Runners (required before 7.1)
for:
  resource:
  - allow:
    - read
    equals:
      kind: runner
context:
  application: rundeck
```
:::

</details>
<br>
<details>
    <summary><u>ACL Permissions for Adding Replicas at <strong>Project</strong> level</u></summary>

Adding a Replica creates an API token for it, so users need `create` on Runners within the Project and the same restricted application-level API token permissions used to [create Runners](/administration/runner/runner-installation/creating-runners.md#permissions). API token permissions can only be granted in the application context, so they are required even when the Runner permissions apply only to a specific Project.

```acl
by:
  group: my-user-group-name
description: Add Replicas to Runners within Project
for:
  runner:
  - allow:
    - read
    - create
  resource:
  - allow:
    - read
    - admin
    - create
    equals:
      kind: runner
context:
  project: my-project-name
---
by:
  group: my-user-group-name
description: Allow creation of Replica API tokens with restricted usernames and roles
for:
  apitoken:
  - allow:
    - create
    match:
      username: '(_runner|_replica)'
    subset:
      roles: [_runner, _replica]
context:
  application: rundeck
---
by:
  group: my-user-group-name
description: Allow service token generation for Replica creation
for:
  resource:
  - allow:
    - generate_service_token
    equals:
      kind: apitoken
context:
  application: rundeck
```

- Change **`my-user-group-name`** and **`my-project-name`** in the above ACL policy to the user group and Project that need these permissions.
- Keep the `match` and `subset` restrictions on `apitoken`. See [API Token Authorization](/administration/security/authorization.md#api-token-authorization).

</details>
<br>
<details>
    <summary><u>ACL Permissions for Removing Replicas at <strong>Project</strong> level</u></summary>

To remove a Replica from a Project, users need `delete` on Runners within that Project:

```acl
by:
  group: my-user-group-name
description: Remove Replicas of Runners within Project
for:
  runner:
  - allow:
    - read
    - delete
  resource:
  - allow:
    - read
    equals:
      kind: runner
context:
  project: my-project-name
```

- Change **`my-user-group-name`** and **`my-project-name`** in the above ACL policy to the user group and Project that need these permissions.
- Replicas can only be removed at the Project level when the Runner is assigned to that Project only. Replicas of Runners shared with other Projects must be removed at the System level.

</details>

## Adding Replicas

:::tip Ephemeral vs Persistent Replicas
Replicas can only be added via the GUI or API on an ad-hoc basis if the Runner is configured to _not_ treat its Replicas as Ephemeral.
More details on this are explained in the [**Ephemeral vs. Persistent Replicas**](/administration/runner/concepts.md#ephemeral-vs-persistent-replicas) section.
:::

To add a Replica to a Runner, go to the **Replicas** tab of the Runner and click on the **Add Replica** button:

![Add Replica Button](/assets/img/add-replica-button.png)<br>

This will open a popup that provides the various methods for downloading the Replica package:

![Add Replica Popup](/assets/img/add-replica-modal.png)<br>

Follow the instructions in the popup, or for more details see the [**Creating Runners**](/administration/runner/runner-installation/creating-runners.md) section.

##  Removing Replicas

:::tip Ephemeral vs Persistent Replicas
Replicas can only be deleted via the GUI or API on an ad-hoc basis if the Runner is configured to _not_ treat its Replicas as Ephemeral.
More details on this are explained in the [**Ephemeral vs. Persistent Replicas**](/administration/runner/concepts.md#ephemeral-vs-persistent-replicas) section.
:::

To remove a Replica from a Runner, go to the **Replicas** tab of the Runner and click on the **Actions** dropdown. Click on **Delete** and then click on **Ok** to confirm the deletion.

![Delete Replica Button](/assets/img/delete-replica.png)<br>