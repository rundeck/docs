export default [{
  text: 'Administration Guide',
  collapsible: false,
  children: [
        {
          text: 'Rundeck / Runbook Automation',
          collapsible: true,
          children: [
              {
                text: 'Installation',
                collapsible: true,
                link: '/administration/install/index',
                children: [
                  '/administration/install/index',
                  '/administration/install/system-requirements',
                  '/administration/install/jar',
                  '/administration/install/linux-deb',
                  '/administration/install/linux-rpm',
                  '/administration/install/aws',
                  '/administration/install/windows',
                  '/administration/install/source',
                  '/administration/install/docker',
                  '/administration/install/signingkeys'
                ]
              },
              {
                text: 'Upgrading',
                collapsible: true,
                link: '/upgrading/',
                children: [
                  '/upgrading/',
                  '/upgrading/upgrading',
                  '/upgrading/upgrading-to-6.0.md',
                  '/upgrading/upgrading-to-5.0.md',
                  '/upgrading/upgrading-to-4.8.md',
                  '/upgrading/upgrading-to-4.1.md',
                  '/upgrading/upgrading-to-4.md',
                  '/upgrading/upgrading-to-rundeck-3.4.md',
                  '/upgrading/upgrading-to-rundeck-3.3.4.md',
                  '/upgrading/upgrading-to-rundeck-3.3.md',
                  '/upgrading/upgrading-to-rundeck-3.2.md',
                  '/upgrading/upgrading-to-rundeck-3.1.md',
                  '/upgrading/upgrading-to-rundeck3'
                ]
              },
              {
                text: 'Licensing',
                collapsible: true,
                link: '/administration/license',
              },
              {
                text: 'Enterprise Runner',
                collapsible: true,
                link: '/administration/runner/',
                children: [
                  {link:'/administration/runner/', text: 'Runner Overview'},
                  {link: '/administration/runner/concepts.md', text: "Concepts & Architecture"},
                  {
                    text: 'Runner Installation',
                    collapsible: true,
                    children: [
                      '/administration/runner/runner-installation/creating-runners.md',
                      {text:'Advanced Installation Options',link:'/administration/runner/runner-installation/runner-install.md'},
                    ]
                  },
                  {
                    text: "Runner Management",
                    collapsible: true,
                    children: [
                      '/administration/runner/runner-management/managing-runners.md',
                      '/administration/runner/runner-management/node-dispatch.md',
                      '/administration/runner/runner-management/managing-replicas.md',
                      '/administration/runner/runner-management/monitoring-runners.md',
                      {link:'/administration/runner/runner-management/runner-metrics.md',text:"Runner Metrics Reference"},
                      '/administration/runner/runner-management/runner-logging.md',
                      '/administration/runner/runner-management/upgrading-runners.md',
                      {link:'/administration/runner/runner-management/runner-high-availability.md',text:"Runner High Availability"}
                    ]
                  },
                  {
                    text: 'Using Runners',
                    collapsible: true,
                    children: [
                        '/administration/runner/using-runners/project-dispatch-configuration.md',
                      {link:'/administration/runner/using-runners/runner-using.md',text: "Job Execution"},
                      '/administration/runner/using-runners/runners-for-node-discovery.md',
                      {link:'/administration/runner/using-runners/runners-with-key-storage.md',text: "Key Storage"},
                    ]
                  },
                  {
                    text: 'Plugins on Runners',
                    collapsible: true,
                    children: [
                      '/administration/runner/runner-plugins/runner-plugins.md',
                      {link:'/administration/runner/runner-plugins/restricting-plugin-execution.md',text: "Restricting Plugin Execution"},
                      {link:'/administration/runner/runner-plugins/custom-plugins.md',text: "Custom Plugins"}
                    ]
                  },
                  {
                      text: 'Troubleshooting',
                        collapsible: true,
                        children: [
                            '/administration/runner/runner-troubleshooting/troubleshooting-runners.md'
                        ]
                  },
                {
                  text: 'Advanced Configuration',
                  collapsible: true,
                  link: '/administration/runner/runner-config'
                }
                ]
              },
              {
                text: 'Configuration',
                collapsible: true,
                link: '/administration/configuration/',
                children: [
                  '/administration/configuration/',
                  {
                    text: 'Database',
                    collapsible: true,
                    children: [
                      '/administration/configuration/database/',
                      '/administration/configuration/database/mysql',
                      '/administration/configuration/database/mssql',
                      '/administration/configuration/database/secure_mssql',
                      '/administration/configuration/database/oracle',
                      '/administration/configuration/database/postgres'

                    ]
                  },
                  {
                    text: 'Docker',
                    collapsible: true,
                    children: [
                      {link: '/administration/configuration/docker', text: 'Configuration Reference'},
                      {link: '/administration/configuration/docker/extending-configuration.md', text: 'Extending Configuration'}
                    ]
                  },
                  '/administration/configuration/hashicorp-consul',
                  '/administration/configuration/email-settings',
                  '/administration/configuration/gui-customization',
                  '/administration/configuration/localization',
                  '/administration/configuration/config-file-reference',
                  '/administration/configuration/system-properties',
                  '/administration/configuration/encryptable-properties',
                  {
                    text: 'Plugins',
                    collapsible: true,
                    children: ['/administration/configuration/plugins/',
                      '/administration/configuration/plugins/installing',
                      '/administration/configuration/plugins/plugin-types',
                      '/administration/configuration/plugins/configuring',
                      '/administration/configuration/plugins/bundled-plugins'
                    ]
                  },
                  '/administration/configuration/storage-facility',
                  '/administration/configuration/repository'
                ]
              },
              {
                text: 'Maintenance',
                collapsible: true,
                link: '/administration/maintenance/',
                children: [
                  '/administration/maintenance/',
                  '/administration/maintenance/startup',
                  '/administration/maintenance/logs',
                  '/administration/maintenance/backup',
                  '/administration/maintenance/tuning-rundeck',
                  '/administration/maintenance/canada-timezone-2026'
                ]
              },
              {
                text: 'Clustering',
                collapsible: true,
                link: '/administration/cluster/',
                children: [
                  '/administration/cluster/',
                  '/administration/cluster/cluster-manager.md',
                  {
                    text: 'Load Balancer',
                    collapsible: true,
                    children: [
                      '/administration/cluster/loadbalancer/',
                      '/administration/cluster/loadbalancer/health-check',
                      '/administration/cluster/loadbalancer/aws-alb',
                      '/administration/cluster/loadbalancer/aws-elb',
                      '/administration/cluster/loadbalancer/haproxy',
                      '/administration/cluster/loadbalancer/iis',
                      '/administration/cluster/loadbalancer/NGINX'
                    ]
                  },
                  {
                    text: 'Log Store',
                    collapsible: true,
                    children: [
                      '/administration/cluster/logstore/',
                      '/administration/cluster/logstore/azure',
                      '/administration/cluster/logstore/s3'
                    ]
                  },
                  '/administration/cluster/autotakeover/',
                  '/administration/cluster/loadbalancer/reverse_proxies',
                  '/administration/configuration/remote-job-execution',
                  '/administration/cluster/replication/'
                ]
              },
              {
                text: 'Monitoring',
                collapsible: true,
                link: '/administration/monitoring/',
                children: [
                  '/administration/monitoring/',
                  '/administration/monitoring/configuration.md',
                  '/administration/monitoring/monitoring.md',
                  '/administration/monitoring/execution-metrics.md',
                  '/administration/monitoring/node-metrics.md'
                ]
              }
            ]},
    {
      text: 'Security',
      collapsible: true,
      link: '/administration/security/',
      children: [
        '/administration/security/',
        '/administration/security/default-users',
        '/administration/security/authentication',
        '/administration/security/authorization',
        '/administration/security/acl-policy-editor',
        '/administration/security/ssl',
        {
          text: 'SSO',
          collapsible: true,
          link: '/administration/security/sso/',
          children: [
              '/administration/security/sso/index.md',
              '/administration/security/sso/azure-sso.md',
              '/administration/security/sso/okta.md',
              '/administration/security/sso/ping.md'
          ]
        },
        '/administration/security/webapp-http-headers',
        '/administration/security/password-security',
        '/administration/security/ratelimiting',
        '/administration/security/blocklist',
        '/administration/security/audit-trail',
        '/administration/security/audit-stream-plugin'
      ]
    }
  ]
}]
