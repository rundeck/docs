# ServiceNow&reg; Notification Plugins
::: enterprise
:::
<!---
Original:
http://support.rundeck.com/customer/en/portal/articles/2915300-servicenow-plugins)
--->

To configure authentication with ServiceNow for these notification plugins, follow the steps outlined in [ServiceNow Plugins Overview](/manual/plugins/servicenow-plugins-overview.md)
 to set credentials at either a System or Project level.

## ServiceNow / Incident / Comment

Notification plugin to comment an incident.

### Usage

To use the plugin, configure this mandatory input:

- incident key: ServiceNow incident ID.
- Comment: Comment to add.

## ServiceNow / Incident / Create

Notification plugin that creates an incident.

### Usage

To use the plugin, configure this mandatory input:

- caller: the username of the assigned Caller field of the Incident.

These inputs are optional and if left empty the default value of Service now it's going to be used

- urgency: A number representing the urgency of the incident (usually being 1 the most urgent)
- impact: A number representing the impact of the incident (usually being 1 the higher urgent)
- priority: A number representing the priority of the incident (calculated from urgency and impact)
- Assignment Group: Assignment Group. If not set, no value will be sent
- Description: Description to be used
- Custom Fields: Any additional data to send in the payload. Click **Add Custom Field**, enter a **Field Key** (for example `environment`, which must be unique in the list), and optionally a **Field Label** (if left blank, the key is shown as the label) and a **Description** (if left blank, one is generated from the key). Then enter a value for each field you added.

## ServiceNow / Change / Create

Notification plugin to create a ServiceNow Change.

### Usage

To use the plugin, configure this mandatory input:

- assignment group: ServiceNow&reg; incident ID.
- state: State code. If not set, the change will be in New status.

## ServiceNow / Change / Note

Notification plugin to add a note to a ServiceNow Change Request.

### Usage

To use the plugin, configure this mandatory input:

- Change Request: ServiceNow Change Request number.
- Note: Note to add.
