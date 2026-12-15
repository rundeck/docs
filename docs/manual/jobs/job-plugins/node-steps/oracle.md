#  Oracle Cloud Infrastructure Node Steps

## Getting Started

:::tip
It is helpful to configure the Oracle Cloud Infrastructure (OCI) resource model plugin before using these steps: [Oracle Cloud Resource Model](/manual/projects/resource-model-sources/oracle.md)
:::

[Oracle Cloud Infrastructure](https://www.oracle.com/cloud/) is a cloud service in wide use for dynamic infrastructure; it is easy to start up and shut down Node "Instances" in the cloud.  Use these Rundeck steps to automate common OCI Virtual Machine actions.

To configure Authentication use this page as a reference: [Create Credential for OCI Authentication](https://docs.oracle.com/en/cloud/paas/management-cloud/logcs/create-credentials-oci-authentication.html)

::: warning
When setting up the node for your Oracle instance, make the compartment ID the same as the tenant ID if you are getting an error and your root tenant doesn't have any compartments.
:::

**Tenant ID**
: The OCID of the tenant.

This setting can be configured using _System Configuration_ using `oracle.tenant_id` or project specific using `project.oracle.tenant_id`

**User ID**
: The OCID of the user.

This setting can be configured using _System Configuration_ using `oracle.user_id` or project specific using `project.oracle.user_id`

**Fingerprint**
: The fingerprint for the RSA key pair that you're using to access OCI. It looks something like this: `12:34:56:78:90:ab:cd:ef:12:34:56:78:90:ab:cd:ef`. When generating credentials on Oracle, it will first have you make a private key, generate a public key from this private key, and then upload this public key back to Oracle. Use the fingerprint from this second, public key.

This setting can be configured using _System Configuration_ using `oracle.fingerprint` or project specific using `project.oracle.fingerprint`

**Private Key Path**
: The private key in the RSA key pair should be stored in the Rundeck Key Storage. The RSA key pair is generated from OCI in PEM format (minimum 2048 bits).  This "path" is the path to the key in Key Storage.  Example: `keys/project/oracle-test/connection.pem`

This setting can be configured using _System Configuration_ using `oracle.private_key_path` or project specific using `project.oracle.private_key_path`

**Region**
: Specify the region for the node.  If using the OCI Node Source it's possible to use `${node.region}` and the region will be dynamically populated with the region for that node.

This setting can be configured using _System Configuration_ using `oracle.region` or project specific using `project.oracle.region`

## OCI VM Node Steps (Enterprise Only)

Each of these steps has the same **Connection** fields: **Tenant Id**, **User Id**, **Fingerprint**, **Private Key Path** and **Region**, as described in [Getting Started](#getting-started). Leave a field blank to use the project or system setting.

### Oracle / VM / Start

Start the VM instance.

![Oracle VM Start step configuration](/assets/img/oracle-vm-start.png)

### Oracle / VM / Stop

Stop the VM instance.

![Oracle VM Stop step configuration](/assets/img/oracle-vm-stop.png)

### Oracle / VM / Restart

Restart the VM instance.

![Oracle VM Restart step configuration](/assets/img/oracle-vm-restart.png)

### Oracle / VM / Terminate

Terminate the VM instance.

![Oracle VM Terminate step configuration](/assets/img/oracle-vm-terminate.png)

In the step list, this step is currently shown as **Oracle / VM / Teminate** (spelled that way).

:::danger
 Be very careful when using this step.  It would be possible to remove a lot of instances by mistake if the node filter is too broad.
:::
