import { viteBundler } from '@vuepress/bundler-vite';
import { defineUserConfig, Page } from 'vuepress';
import { hopeTheme } from "vuepress-theme-hope";
import { containerPlugin } from '@vuepress/plugin-container';
import { getDirname, path } from '@vuepress/utils';
import { openGraphPlugin } from 'vuepress-plugin-open-graph';
import { registerComponentsPlugin } from '@vuepress/plugin-register-components';
import { dateSorter } from "@vuepress/helper";
import { removePwaPlugin } from '@vuepress/plugin-remove-pwa';

// sidebars
import sidebarAdmin from './sidebar-menus/administration'
import sidebarUserGuide from './sidebar-menus/user-guide'
import sidebarCommandLineTools from './sidebar-menus/command-line-tools'
import sidebarDeveloper from './sidebar-menus/plugin-development'
import sidebarLearning from './sidebar-menus/learning'
import sidebarHistory from './sidebar-menus/history'
import sidebarAbout from './sidebar-menus/about'
import sidebarMcp from './sidebar-menus/mcp'

import apiMenu from './sidebar-menus/api'


import markdownItInclude from 'markdown-it-include'
import markdownItDeflist from 'markdown-it-deflist'
import markdownItImplicitFigures from 'markdown-it-implicit-figures'

// navbars
import navbarAbout from './navbar-menus/about'
import navbarUserGuide from './navbar-menus/user-guide'
import navbarLearning from './navbar-menus/learning'
import navbarAdmin from './navbar-menus/administration'
import navbarDevelopment from './navbar-menus/development'
import markdownItReplaceVars from './markdown-it-replace-vars'

//Get setup variables
const __dirname = getDirname(import.meta.url);
import setup from './setup';
console.log(setup)

export default defineUserConfig({
  bundler: viteBundler({
    viteOptions: {
      css: {
        preprocessorOptions: {
          scss: {
            charset: false
          }
        }
      },
      optimizeDeps: {
        include: ['@docsearch/js', 'openapi-explorer'],
        exclude: ['@vuepress/theme-hope']
      }
    },
    vuePluginOptions: {
      template: {
        compilerOptions: {
          isCustomElement: (tag) => ['openapi-explorer'].includes(tag)
        }
      }
    },
  }),
  debug: false,
  title: '',
  description: '',
  shouldPrefetch: false,
  base: `/${setup.base ? setup.base + '/' : ''}`,
  head: [
    [
      "meta",
      {
        name: "google-site-verification",
        content: "utXi1RM2yQqO53MmK-4lfqR8Vcbfng5f6sIs_FUXAOU"
      }
    ]
  ],
  extendsMarkdown: md => {
    md.use(markdownItReplaceVars, 'custom_token_replace', function (content: string) {
      return content.replace(/(?:\{\{|%7B%7B)\s*\$(\w+)\s*(?:\}\}|%7D%7D)/g, (match: string, varName: string) => {
        return varName && setup[varName] || match
      });
    })
    md.use(markdownItInclude, {
      root: path.resolve(__dirname, "../")
    });
    md.use(markdownItDeflist);
    md.use(markdownItImplicitFigures, {
      figcaption: true
    });
  },
  define: {
    API_VERSION: setup.apiVersion,
    API_DEP_VERSION: setup.apiDepVersion,
    API_DEP_RELEASE: setup.apiDepRelease,
    API_MIN_VERSION: setup.apiMinVersion,
    VERSION: setup.rundeckVersion,
    VERSION_FULL: setup.rundeckVersionFull,
    CLI_VERSION: setup.cliVersion
  },

  //Theme Config
  theme: hopeTheme({
    debug: process.env.NODE_ENV === 'development',
    logo: '/images/RundeckbyPagerDuty.svg',
    repo: 'rundeck/docs',
    docsDir: 'docs',
    docsBranch: setup.branch,
    repoDisplay: true,
    darkmode: 'toggle',
    prevLink: false,
    nextLink: false,
    lastUpdated: true,
    pageInfo: false,
    contributors: false,
    plugins: {
      search: false,
      // @vuepress/plugin-active-header-links rc.138 (pinned by theme-hope rc.111)
      // predates VuePress rc.32's ScrollRestoration: its hash updates trigger
      // scroll restores, so pages bounce between headings after scrolling back
      // to the top. Re-enable once theme-hope ships active-header-links >= rc.142.
      activeHeaderLinks: false,
      seo: {
        hostname: "https://docs.rundeck.com/",
        author: {
          name: "PagerDuty | Rundeck",
          url: "https://www.pagerduty.com/automation"
        },
        autoDescription: true,
        twitterID: "pagerduty",
        canonical: "https://docs.rundeck.com/docs/"
      },
      docsearch: {
        appId: 'GRSXNRCDRG',
        apiKey: 'c463f74d6f36a5af808650e0f69aadfa',
        indices: [
          {
            name: 'prod_rundeck_docs',
            searchParameters: {
              hitsPerPage: 100,
              facetFilters: [`version:${setup.base}`],
              facets: ['tags']
            },
          },
        ],
        maxResultsPerGroup: 20,
        locales: {
          '/': {
            placeholder: 'Search Documentation',
            translations: {
              button: {
                buttonText: 'Search',
              },
            },
          },
        },
        disableUserPersonalization: true,
        initialQuery: '',
        injectStyles: true,
      },
      redirect: {
        config: {
          '/privacy-policy.html': 'https://www.pagerduty.com/privacy-policy/',
          '/history/cves/2025-06-05-runnersecurity.html' : '/history/cves/2025-06-runner-security.html',
          '/manual/01-introduction.html': '/introduction/introduction.html',
          '/developer/01-plugin-development.html': '/developer/',
          '/developer/02-plugin-annotations.html': '/developer/java-plugin-development.html',
          '/developer/03-step-plugins.html': '/developer/step-plugins.html',
          '/developer/03-model-source-plugins.html': '/developer/resource-model-source-plugins.html',
          '/developer/03-model-source-format-parser-generator-plugins.html': '/developer/resource-model-format-plugins.html',
          '/developer/04-node-execution-plugins.html': '/developer/node-executor-plugins.html',
          '/developer/04-file-copier-plugins.html': '/developer/file-copier-plugins.html',
          '/developer/05-notification-plugins.html': '/developer/notification-plugins.html',
          '/developer/06-logging-plugins.html': '/developer/logging-plugins.html',
          '/developer/07-storage-plugin.html': '/developer/storage-plugins.html',
          '/developer/08-storage-converter-plugins.html': '/developer/storage-converter-plugins.html',
          '/developer/09-orchestrator-plugin.html': '/developer/orchestrator-plugins.html',
          '/developer/10-scm-plugins.html': '/manual/projects/scm/index.html',
          '/developer/11-ui-plugins.html': '/developer/ui-plugins.html',
          '/developer/12-option-values-plugins.html': '/developer/option-values-plugins.html',
          '/developer/13-user-group-source-plugin.html': '/developer/user-group-source-plugins.html',
          '/developer/14-file-upload-plugins.html': '/developer/file-upload-plugins.html',
          '/developer/16-webhook-plugins.html': '/developer/webhook-plugins.html',
          '/manual/03-getting-started.html': '/learning/index.html',
          '/manual/02-getting-help.html': '/introduction/getting-help.html',
          '/manual/04-jobs.html': '/manual/jobs.html',
          '/administration/configuration/license.html': '/administration/license.html',
          '/manual/servicenow-app.html': '/manual/integrations/servicenow-app.html',
          '/administration/security/key-storage.html': '/manual/key-storage/key-storage.html',
          '/administration/key-storage/key-storage.html': '/manual/key-storage/key-storage.html',
          '/administration/security/project-acl.html': '/administration/security/authorization.html',
          '/administration/security/storage-plugins.html': '/manual/key-storage/key-plugins.html',
          '/administration/key-storage/storage-plugins.html': '/manual/key-storage/key-plugins.html',
          '/administration/security/storage-plugins/cyberark-storage.html': '/manual/key-storage/storage-plugins/cyberark-storage.html',
          '/administration/key-storage/storage-plugins/cyberark-storage.html': '/manual/key-storage/storage-plugins/cyberark-storage.html',
          '/administration/security/storage-plugins/thycotic-storage.html': '/manual/key-storage/storage-plugins/thycotic-storage.html',
          '/administration/key-storage/storage-plugins/thycotic-storage.html': '/manual/key-storage/storage-plugins/thycotic-storage.html',
          '/administration/security/storage-plugins/vault.html': '/manual/key-storage/storage-plugins/vault.html',
          '/manual/command-line-tools/index.html': '/rd-cli/index.html',
          '/manual/command-line-tools/rd.html': '/rd-cli/index.html',
          '/manual/command-line-tools/rd-acl.html': '/rd-cli/rd-ext-acl.html',
          '/introduction/introduction.html': '/about/introduction.html',
          '/administration/architecture-and-deployment/system-architecture.html': '/about/enterprise/index.html',
          '/administration/architecture-and-deployment/aws.html': '/administration/install/aws.html',
          '/administration/projects/': '/manual/projects/',
          '/manual/12-webhooks.html': '/manual/webhooks.html',
          '/history/4_0_x/version-4.0.0.html': '/history/4_x/version-4.0.0.html',
          '/manual/workflow-steps/aws-athena': '/manual/workflow-steps/amazon-athena.html',
          '/enterprise/quickstart.html': '/enterprise/index.html',
          '/learning/solutions/automated-diagnostics/solution-overview.html': '/learning/solutions/automated-diagnostics/index.html',
          '/manual/plugins/plugins-overview.html': '/manual/plugins/index.html',
          '/administration/install/installing-rundeck': '/administration/install/index',
          '/learning/tutorial/preparing.html': '/learning/tutorial/index.html',
          '/learning/howto/overview.html': '/learning/howto/index.html',
          '/learning/howto/rundeck-exporter.html': '/learning/howto/legacy-community-metrics-exporter.html',
          '/learning/getting-started/overview.html': '/learning/getting-started/index.html',
          '/plugins/': '/manual/plugins/full-list',
          '/learning/getting-started/rba/rba-welcome-overview.html': '/learning/getting-started/rba/index.html',
          '/learning/getting-started/jobs/overview.html': '/learning/getting-started/jobs/index.html',
          '/manual/key-storage/key-storage.html': '/manual/key-storage/index.html',
          '/api/rundeck-api.html': '/api/index.html',
          '/introduction/getting-help.html/manual/job-options.html': '/manual/job-options.html#option-model-provider',
          '/introduction/getting-help.html/administration/maintenance/tuning-rundeck.html': '/administration/maintenance/tuning-rundeck.html#quartz-job-threadcount',
          '/administration/security/sso.html': '/administration/security/sso/index.html',
          '/manual/creating-jobs.html': '/manual/jobs/creating-jobs.html',
          '/manual/jobs.md': '/manual/jobs/index.md',
          '/manual/job-options.html': '/manual/jobs/job-options.html',
          '/manual/node-steps/aws.html': '/manual/jobs/job-plugins/node-steps/aws.html',
          '/manual/node-steps/azure.html': '/manual/jobs/job-plugins/node-steps/azure.html',
          '/manual/node-steps/builtin.html': '/manual/jobs/job-plugins/node-steps/builtin.html',
          '/manual/node-steps/datadog.html': '/manual/jobs/job-plugins/node-steps/datadog.html',
          '/manual/node-steps/gcp.html': '/manual/jobs/job-plugins/node-steps/gcp.html',
          '/manual/node-steps/jira.html': '/manual/jobs/job-plugins/node-steps/jira.html',
          '/manual/node-steps/kubernetes-debug-plugins.html': '/manual/jobs/job-plugins/node-steps/kubernetes-debug-plugins.html',
          '/manual/node-steps/kubernetes-deployment-plugins.html': '/manual/jobs/job-plugins/node-steps/kubernetes-deployment-plugins.html',
          '/manual/node-steps/kubernetes-job-plugins.html': '/manual/jobs/job-plugins/node-steps/kubernetes-job-plugins.html',
          '/manual/node-steps/kubernetes-pod-plugins.html': '/manual/jobs/job-plugins/node-steps/kubernetes-pod-plugins.html',
          '/manual/node-steps/kubernetes-service-plugins.html': '/manual/jobs/job-plugins/node-steps/kubernetes-service-plugins.html',
          '/manual/node-steps/kubernetes-statefulset-plugins.html': '/manual/jobs/job-plugins/node-steps/kubernetes-statefulset-plugins.html',
          '/manual/node-steps/loop-plugins.html': '/manual/jobs/job-plugins/node-steps/loop-plugins.html',
          '/manual/node-steps/oracle.html': '/manual/jobs/job-plugins/node-steps/oracle.html',
          '/manual/node-steps/sensu.html': '/manual/jobs/job-plugins/node-steps/sensu.html',
          '/manual/node-steps/sqlrunner.html': '/manual/jobs/job-plugins/node-steps/sqlrunner.html',
          '/manual/node-steps/vmware.html': '/manual/jobs/job-plugins/node-steps/vmware.html',
          '/manual/workflow-steps/amazon-athena.html': '/manual/jobs/job-plugins/workflow-steps/amazon-athena.html',
          '/manual/workflow-steps/aws-cloudwatch.html': '/manual/jobs/job-plugins/workflow-steps/aws-cloudwatch.html',
          '/manual/workflow-steps/aws-ecs-fargate.html': '/manual/jobs/job-plugins/workflow-steps/aws-ecs-fargate.html',
          '/manual/workflow-steps/aws-elb-workflow-plugin.html': '/manual/jobs/job-plugins/workflow-steps/aws-elb-workflow-plugin.html',
          '/manual/workflow-steps/aws-lambda.html': '/manual/jobs/job-plugins/workflow-steps/aws-lambda.html',
          '/manual/workflow-steps/aws-rds.html': '/manual/jobs/job-plugins/workflow-steps/aws-rds.html',
          '/manual/workflow-steps/aws.html': '/manual/jobs/job-plugins/workflow-steps/aws.html',
          '/manual/workflow-steps/azure.html': '/manual/jobs/job-plugins/workflow-steps/azure.html',
          '/manual/workflow-steps/builtin.html': '/manual/jobs/job-plugins/workflow-steps/builtin.html',
          '/manual/workflow-steps/datadog.html': '/manual/jobs/job-plugins/workflow-steps/datadog.html',
          '/manual/workflow-steps/file-transfer.html': '/manual/jobs/job-plugins/workflow-steps/file-transfer.html',
          '/manual/workflow-steps/gcp.html': '/manual/jobs/job-plugins/workflow-steps/gcp.html',
          '/manual/workflow-steps/github.html': '/manual/jobs/job-plugins/workflow-steps/github.html',
          '/manual/workflow-steps/jira.html': '/manual/jobs/job-plugins/workflow-steps/jira.html',
          '/manual/workflow-steps/loop-plugins.html': '/manual/jobs/job-plugins/workflow-steps/loop-plugins.html',
          '/manual/workflow-steps/oracle.html': '/manual/jobs/job-plugins/workflow-steps/oracle.html',
          '/manual/workflow-steps/pagerduty.html': '/manual/jobs/job-plugins/workflow-steps/pagerduty.html',
          '/manual/workflow-steps/progress-badge.html': '/manual/jobs/job-plugins/workflow-steps/progress-badge.html',
          '/manual/workflow-steps/rss-feed-plugin.html': '/manual/jobs/job-plugins/workflow-steps/rss-feed-plugin.html',
          '/manual/workflow-steps/sensu.html': '/manual/jobs/job-plugins/workflow-steps/sensu.html',
          '/manual/workflow-steps/servicenow-project-specs.html': '/manual/jobs/job-plugins/workflow-steps/servicenow-project-specs.html',
          '/manual/workflow-steps/servicenow.html': '/manual/jobs/job-plugins/workflow-steps/servicenow.html',
          '/manual/workflow-steps/sumo-logic.html': '/manual/jobs/job-plugins/workflow-steps/sumo-logic.html',
          '/manual/workflow-steps/vmware.html': '/manual/jobs/job-plugins/workflow-steps/vmware.html',
          '/manual/execution-lifecycle/job-resume.html': '/manual/jobs/job-resume.html',
          '/manual/execution-lifecycle/job-retry-failed-nodes.html': '/manual/jobs/job-retry-failed-nodes.html',
          '/manual/job-workflows.html': '/manual/jobs/job-workflows.html',
          '/manual/execution-lifecycle/result-data.html': '/manual/jobs/result-data.html',
          '/manual/execution-lifecycle/roi-metrics.html': '/manual/jobs/roi-metrics.html',
          '/manual/workflow-strategies.html': '/manual/jobs/workflow-strategies.html',
          '/manual/workflow-strategies/ruleset.html': '/manual/jobs/workflow-strategies/ruleset.html',
          '/learning/solutions/automated-diagnostics/examples/kubernetes.html': '/learning/solutions/containers/kubernetes.html',
          '/learning/solutions/automated-diagnostics/getting-started.html': '/learning/solutions/getting-started.html',
          '/administration/runner/runner-setup.html': '/administration/runner/index.html',
          '/administration/runner/runner-overview.html': '/administration/runner/index.html',
          '/administration/runner/runner-management/project-dispatch-configuration.html': '/administration/runner/using-runners/project-dispatch-configuration.html'
        }
      },
      sitemap: {
        hostname: "https://docs.rundeck.com",
        changefreq: "weekly",
      },
      feed: {
        hostname: 'https://docs.rundeck.com',
        rss: true,
        json: true,
        filter: ({ frontmatter, filePathRelative }: Page): boolean => !(frontmatter.feed === undefined || frontmatter.home || !filePathRelative || frontmatter.article === false || frontmatter.feed === false),
        sorter: (
          pageA: Page,
          pageB: Page,
        ): number =>
          dateSorter(pageA.frontmatter.date, pageB.frontmatter.date)
      },
      icon: {
        assets: "fontawesome-with-brands",
      },
      media: {
        pdf: true,
        embeds: ["youtube"],
      }
    },
    navbar: [
      {
        text: 'About',
        children: navbarAbout
      },
      {
        text: 'User Guide',
        children: navbarUserGuide
      },
      {
        text: 'Administration',
        children: navbarAdmin
      },
      {
        text: 'Learning',
        children: navbarLearning
      },
      {
        text: 'Development',
        children: navbarDevelopment
      }
    ],
    sidebar: {
      '/about/': sidebarAbout,
      '/administration/': sidebarAdmin,
      '/upgrading/': sidebarAdmin,
      '/rd-cli/': sidebarCommandLineTools,
      '/manual/document-format-reference/': sidebarDeveloper,
      '/manual/': sidebarUserGuide,
      '/learning/': sidebarLearning,
      '/developer/': sidebarDeveloper,
      '/mcp/': sidebarMcp,
      '/history/': sidebarHistory,
      '/api/': apiMenu,
      '/': [
        ''
      ]
    },
    markdown: {
      tabs: true,
      codeTabs: true,
      highlighter: {
        type: 'prismjs',
        collapsedLines: false,
        themes: { light: 'coldark-cold', dark: 'dracula' },
      }
    }
  },
    { custom: true },
  ),
  //Plugins Config
  plugins: [
    removePwaPlugin({
      cachePrefix: 'workbox',
      swLocation: 'service-worker.js'
    }),
    registerComponentsPlugin({
      components: {
        RundeckSwaggerUi: path.resolve(__dirname, './components/RundeckSwaggerUI.vue'),
      },
    }),
    openGraphPlugin({
      host: 'https://docs.rundeck.com',
      twitterSite: 'pagerduty',
    }),
    containerPlugin(
      {
        type: 'deprecated',
        locales: {
          '/': {
            defaultInfo: 'Deprecation Warning',
          }
        }
      }
    ),
    containerPlugin(
      {
        type: 'enterprise',
        locales: {
          '/': {
            defaultInfo: 'Available in PagerDuty Runbook Automation Commercial products.',
          }
        }
      }
    ),
    containerPlugin(
      {
        type: 'tutorial',
        locales: {
          '/': {
            defaultInfo: 'This tutorial is based on example code in the Welcome Projects.',
          }
        }
      },
    ),
    containerPlugin(
      {
        type: 'incubating',
        locales: {
          '/': {
            defaultInfo: 'Incubating: This feature or API is new! We may still have a few bugs or change some functionality in the future.',
          }
        }
      }
    ),
    containerPlugin(
      {
        type: 'betafeature',
        locales: {
          '/': {
            defaultInfo: 'BETA FEATURE',
          }
        }
      }
    ),
    registerComponentsPlugin({
      componentsDir: path.resolve(__dirname, './components'),
    })
  ],
})
