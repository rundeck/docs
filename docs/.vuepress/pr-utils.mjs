/**
 * pr-utils.mjs
 * 
 * Shared utilities for fetching and processing GitHub Pull Requests
 * based on tag comparisons.
 */

/**
 * Parse the SaaS cut tag to extract commit SHAs
 * Tag format: rba/${vNum}-RBA-${vDate}-${coreSha}-${proSha}
 * Example: rba/5.18-RBA-20251030-2f39445-a6d9e14
 *
 * @param {string} tag - SaaS cut tag
 * @returns {Object} Object with vNum, rundeckSha and rundeckproSha, or null if parse fails
 */
export function parseSaasCutTag(tag) {
  // Tag format: rba/5.18-RBA-20251030-2f39445-a6d9e14
  //                    ^version  ^date    ^core   ^pro
  const match = tag.match(/^rba\/([\d.]+)-RBA-\d{8}-([a-fA-F0-9]+)-([a-fA-F0-9]+)$/);

  if (!match) {
    console.warn(`  Warning: Could not parse SaaS cut tag format: ${tag}`);
    return null;
  }

  return {
    vNum: match[1],           // e.g. "6.1" - next major version targeted by this cut
    rundeckSha: match[2],     // coreSha - rundeck submodule commit
    rundeckproSha: match[3]   // proSha - rundeckpro commit
  };
}

/**
 * Fetch PRs by milestone as a fallback for large commit ranges
 * @param {Object} octokit - Initialized Octokit instance
 * @param {string} owner - Repository owner
 * @param {string} repo - Repository name
 * @param {string} milestone - Milestone version (e.g., "6.0.0")
 * @param {Array<string>} includeLabels - Labels that PRs must have (empty array = all PRs)
 * @param {Array<string>} excludeLabels - Labels to exclude from results
 * @returns {Promise<Array>} Array of PR objects
 */
async function fetchPRsByMilestone(octokit, owner, repo, milestone, includeLabels = [], excludeLabels = []) {
  console.log(`  Using milestone-based search for ${owner}/${repo} milestone ${milestone}`);
  
  const prs = [];
  let page = 1;
  const perPage = 100;
  let hasMore = true;
  
  while (hasMore) {
    try {
      const { data: pullRequests } = await octokit.rest.pulls.list({
        owner,
        repo,
        state: 'closed',
        per_page: perPage,
        page: page,
        sort: 'updated',
        direction: 'desc'
      });
      
      if (pullRequests.length === 0) {
        hasMore = false;
        break;
      }
      
      for (const pr of pullRequests) {
        // Only include merged PRs
        if (!pr.merged_at) continue;
        
        // Check milestone if it exists
        if (pr.milestone && pr.milestone.title === milestone) {
          const prLabels = pr.labels.map(label => label.name);
          
          // Check exclude labels
          if (excludeLabels.length > 0 && excludeLabels.some(label => prLabels.includes(label))) {
            continue;
          }
          
          // Check include labels (empty = all PRs)
          if (includeLabels.length === 0 || includeLabels.some(label => prLabels.includes(label))) {
            prs.push({
              ...pr,
              _repoOwner: owner,
              _repoName: repo
            });
          }
        }
      }
      
      // GitHub's list PRs API paginates
      if (pullRequests.length < perPage) {
        hasMore = false;
      } else {
        page++;
      }
      
      // Safety limit
      if (page > 100) {
        console.log(`  ⚠ Reached pagination safety limit (${prs.length} PRs found)`);
        hasMore = false;
      }
    } catch (error) {
      console.warn(`  Warning: Error fetching PRs by milestone: ${error.message}`);
      hasMore = false;
    }
  }
  
  console.log(`  Found ${prs.length} PRs with milestone ${milestone}`);
  return prs;
}

/**
 * SHAs recorded by `git cherry-pick -x`.
 * Patch releases land these commits on the release branch, so the new SHA
 * is not part of the original pull request.
 * @param {string} message - Full commit message
 * @returns {string[]} Source SHAs, oldest first
 */
export function cherryPickSourceShas(message) {
  if (!message) return [];
  const shas = [];
  const re = /\(cherry picked from commit ([0-9a-f]{7,40})\)/gi;
  let match;
  while ((match = re.exec(message)) !== null) {
    shas.push(match[1]);
  }
  return shas;
}

/**
 * Pull request numbers GitHub appends to a squash-merge subject, e.g. `(#10830)`.
 * Only the subject line is scanned. Mentions in the body are not the merged PR.
 * @param {string} message - Full commit message
 * @returns {number[]}
 */
export function squashPrNumbersFromSubject(message) {
  if (!message) return [];
  const subject = message.split('\n', 1)[0];
  const numbers = [];
  const re = /\(#(\d+)\)/g;
  let match;
  while ((match = re.exec(subject)) !== null) {
    numbers.push(parseInt(match[1], 10));
  }
  return numbers;
}

/**
 * Merged pull requests that contain this commit SHA.
 * @param {Object} octokit - Initialized Octokit instance
 * @param {string} owner - Repository owner
 * @param {string} repo - Repository name
 * @param {string} sha - Commit SHA
 * @returns {Promise<number[]>}
 */
async function mergedPrNumbersForCommit(octokit, owner, repo, sha) {
  try {
    const { data: associatedPRs } = await octokit.rest.repos.listPullRequestsAssociatedWithCommit({
      owner,
      repo,
      commit_sha: sha
    });
    return associatedPRs.filter(pr => pr.merged_at).map(pr => pr.number);
  } catch (error) {
    console.debug(`    Debug: Could not fetch associated PRs for commit ${sha}: ${error.message}`);
    return [];
  }
}

/**
 * Fetch PRs merged between two tags using git comparison
 * @param {Object} octokit - Initialized Octokit instance
 * @param {string} owner - Repository owner
 * @param {string} repo - Repository name
 * @param {string} fromVersion - Starting version tag (e.g., "5.16.0")
 * @param {string} toVersion - Ending version tag (e.g., "5.17.0")
 * @param {Array<string>} includeLabels - Labels that PRs must have (empty array = all PRs)
 * @param {Array<string>} excludeLabels - Labels to exclude from results
 * @param {string} headRef - Optional head reference (defaults to trying the toVersion tag)
 * @param {string} milestoneFallback - Optional milestone title to use for the large-range fallback
 *   (defaults to toVersion, which is only a valid milestone title when toVersion is a real
 *   version like "6.1.0" rather than a commit SHA)
 * @returns {Promise<Array>} Array of PR objects
 */
export async function fetchPRsBetweenTags(octokit, owner, repo, fromVersion, toVersion, includeLabels = [], excludeLabels = [], headRef = null, milestoneFallback = null) {
  // PRs cherry-picked onto the fromVersion release branch already shipped in fromVersion,
  // but their original commits on main still fall in the comparison range when the tags diverge
  excludeLabels = [...excludeLabels, `rc-backport-${fromVersion}-applied`];

  // Try different tag naming conventions for base (from) tag
  const baseTagFormats = [`v${fromVersion}`, fromVersion, `V${fromVersion}`];
  
  // Try different tag naming conventions for head (to) tag
  const headTagFormats = headRef ? [headRef] : [`v${toVersion}`, toVersion, `V${toVersion}`];
  
  let comparison = null;
  let baseTagUsed = null;
  let headTagUsed = null;
  
  // Try to find valid base tag (silently try different formats)
  for (const baseTag of baseTagFormats) {
    for (const headTag of headTagFormats) {
      try {
        // Compare base tag to head tag/ref
        comparison = await octokit.rest.repos.compareCommits({
          owner,
          repo,
          base: baseTag,
          head: headTag
        });
        baseTagUsed = baseTag;
        headTagUsed = headTag;
        console.log(`  ✓ Found tags ${baseTag}...${headTag}, ${comparison.data.ahead_by} commits ahead`);
        break;
      } catch (error) {
        if (error.status === 404) {
          continue; // Try next format silently
        }
        throw error;
      }
    }
    if (comparison) break;
  }
  
  if (!comparison) {
    console.log(`  ⚠ Tags ${fromVersion}...${toVersion} not found - skipping ${owner}/${repo}`);
    return [];
  }
  
  const totalCommits = comparison.data.total_commits || comparison.data.commits.length;
  
  // GitHub's compareCommits API has a 250 commit limit
  // For large ranges, we need a different approach
  if (totalCommits > 250) {
    const milestone = milestoneFallback || toVersion;
    console.log(`  ⚠ Large commit range (${totalCommits} commits) - using milestone/search fallback`);
    return await fetchPRsByMilestone(octokit, owner, repo, milestone, includeLabels, excludeLabels);
  }
  
  // Extract PR numbers from merge commits, squash merges, and cherry-picks.
  // Patch branches receive `git cherry-pick -x` commits. Those SHAs are not part of
  // the original PR, so resolve `(cherry picked from commit <sha>)` back to it.
  const prNumbers = new Set();
  for (const commit of comparison.data.commits) {
    const message = commit.commit.message || '';
    const mergeMatch = message.match(/Merge pull request #(\d+)/);
    if (mergeMatch) {
      prNumbers.add(parseInt(mergeMatch[1], 10));
      continue;
    }

    const sourceShas = cherryPickSourceShas(message);
    let resolved = [];
    if (sourceShas.length > 0) {
      for (const sha of sourceShas) {
        resolved.push(...await mergedPrNumbersForCommit(octokit, owner, repo, sha));
      }
      if (resolved.length === 0) {
        // Source commit has no merged PR. The cherry-pick itself may belong to a
        // merged backport PR, which GitHub associates with this SHA.
        resolved = await mergedPrNumbersForCommit(octokit, owner, repo, commit.sha);
      }
      if (resolved.length === 0) {
        // Both SHAs were rewritten. The squash subject still names the PR.
        resolved = squashPrNumbersFromSubject(message);
      }
      if (resolved.length > 0) {
        const unique = [...new Set(resolved)].map(n => `#${n}`).join(', ');
        console.log(`    Cherry-pick ${commit.sha.slice(0, 9)} resolved to ${unique}`);
      }
    } else {
      resolved = await mergedPrNumbersForCommit(octokit, owner, repo, commit.sha);
    }

    for (const number of resolved) {
      prNumbers.add(number);
    }
  }
  
  console.log(`  Found ${prNumbers.size} unique PRs (including squash merges and cherry-picks)`);
  
  // Fetch full PR data and filter by labels
  // Use batched parallel requests to improve performance and respect rate limits
  // Processing 10 PRs at a time provides a good balance between speed and API courtesy
  const BATCH_SIZE = 10;
  const prNumbersArray = Array.from(prNumbers);
  const prs = [];
  
  for (let i = 0; i < prNumbersArray.length; i += BATCH_SIZE) {
    const batch = prNumbersArray.slice(i, i + BATCH_SIZE);
    
    // Fetch batch in parallel
    const batchResults = await Promise.allSettled(
      batch.map(prNumber =>
        octokit.rest.pulls.get({
          owner,
          repo,
          pull_number: prNumber
        })
      )
    );
    
    // Process results and filter by labels
    batchResults.forEach((result, idx) => {
      if (result.status === 'fulfilled') {
        const pr = result.value.data;
        const prLabels = pr.labels.map(label => label.name);
        
        // Check exclude labels first
        if (excludeLabels.length > 0 && excludeLabels.some(label => prLabels.includes(label))) {
          return;
        }
        
        // Check if PR has required labels (empty array means no filtering)
        if (includeLabels.length === 0 || includeLabels.some(label => prLabels.includes(label))) {
          prs.push({
            ...pr,
            _repoOwner: owner,
            _repoName: repo
          });
        }
      } else {
        const prNumber = batch[idx];
        console.warn(`  Warning: Could not fetch PR #${prNumber} from ${owner}/${repo}: ${result.reason?.message || 'Unknown error'}`);
      }
    });
  }
  
  console.log(`  After label filtering: ${prs.length} PRs with required labels`);
  
  return prs;
}

/**
 * Clean PR title by removing the Jira prefix in either format:
 * - Old format: `RUN-123: `
 * - New format: `[RUN-123]` or `[RUN-123]: `
 * Titles without this prefix are left unchanged so non-compliant titles surface as-is.
 * @param {string} title - PR title
 * @returns {string} Cleaned title
 */
export function cleanPRTitle(title) {
  if (!title) return '';
  return title.replace(/^(?:\[?RUN-[0-9]+\]?\s*:?\s*)+/, '').trim();
}

/**
 * Extract a specific section from PR body
 * Looks for sections like "## Customer Summary" or "### Release Notes"
 * Strips markdown reference-style links (e.g., [RUN-123]: https://...) from the output
 * @param {string} body - PR body text
 * @param {string} sectionName - Section header to look for (case insensitive)
 * @returns {string|null} Section content or null if not found
 */
export function extractPRSection(body, sectionName) {
  if (!body) return null;
  
  // Match section headers like "## Customer Summary" or "### Release Notes"
  const sectionRegex = new RegExp(
    `^#+\\s*${sectionName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`,
    'im'
  );
  
  const lines = body.split('\n');
  let inSection = false;
  let sectionContent = [];
  let sectionLevel = 0;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    if (sectionRegex.test(line)) {
      // Found the section header
      inSection = true;
      sectionLevel = line.match(/^#+/)[0].length;
      continue;
    }
    
    if (inSection) {
      // Check if we've hit another section at same or higher level
      const headerMatch = line.match(/^(#+)\s/);
      if (headerMatch && headerMatch[1].length <= sectionLevel) {
        break; // End of our section
      }
      sectionContent.push(line);
    }
  }
  
  let content = sectionContent.join('\n').trim();
  
  // Remove markdown reference-style links (e.g., [RUN-123]: https://...)
  // These are typically at the end and should not appear in release notes output
  content = content.replace(/^\[.+?\]:\s*https?:\/\/.+$/gm, '').trim();

  // Remove HTML comments (e.g., PR template placeholder instructions)
  content = content.replace(/<!--[\s\S]*?(-->|$)/g, '').trim();

  return content || null;
}

/**
 * Auto-decrement version to get previous version
 * Examples:
 *   5.17.0 -> 5.16.0
 *   5.17.1 -> 5.17.0
 *   5.0.0 -> 4.17.0 (assumes previous major version ended at .17.0)
 * 
 * @param {string} version - Current version (e.g., "5.17.0")
 * @returns {string} Previous version
 */
export function getPreviousVersion(version) {
  const parts = version.split('.').map(Number);
  
  if (parts.length !== 3) {
    throw new Error(`Invalid version format: ${version}. Expected format: X.Y.Z`);
  }
  
  let [major, minor, patch] = parts;
  
  // If patch > 0, decrement patch
  if (patch > 0) {
    return `${major}.${minor}.${patch - 1}`;
  }
  
  // If minor > 0, decrement minor
  if (minor > 0) {
    return `${major}.${minor - 1}.0`;
  }
  
  // Major bump (e.g. 6.0.0 → prior line). Old releases used a fixed minor; use
  // resolveNotesFromVersion() with docs RUNDECK_VERSION instead for accurate PR ranges.
  if (major > 0) {
    return `${major - 1}.17.0`;
  }

  throw new Error(`Cannot decrement version: ${version}`);
}

/**
 * Resolve the "from" version for release-notes PR scraping.
 * For a new major (X.0.0), if docs still track the previous major in setup (RUNDECK_VERSION),
 * use that value so notes span 5.20.0 → 6.0.0 instead of a stale hardcoded 5.17.0.
 *
 * @param {string} toVersion - Milestone (e.g. "6.0.0")
 * @param {string} docsRundeckVersion - Typically setup.rundeckVersion from the docs build
 * @param {string|null|undefined} explicitFrom - CLI --from-version when set
 * @returns {string}
 */
export function resolveNotesFromVersion(toVersion, docsRundeckVersion, explicitFrom) {
  if (explicitFrom) {
    return explicitFrom;
  }
  const tp = toVersion.split('.').map(Number);
  if (tp.length !== 3 || tp.some((n) => Number.isNaN(n))) {
    throw new Error(`Invalid milestone: ${toVersion}. Expected X.Y.Z`);
  }
  const [maj, min, pat] = tp;
  const sp = String(docsRundeckVersion || '')
    .split('.')
    .map(Number);
  const isMajorMilestone = min === 0 && pat === 0;
  const docsLooksPriorLine = sp.length === 3 && !sp.some(Number.isNaN) && sp[0] === maj - 1;
  if (isMajorMilestone && docsLooksPriorLine) {
    return docsRundeckVersion;
  }
  return getPreviousVersion(toVersion);
}

