import type { Plugin } from "@opencode-ai/plugin"

const TARGET_BRANCH = "dev"
const LOG_SERVICE = "config-update-notifier"
// When run immediately, the toast doesn't show
const STARTUP_DELAY = 1_000
// Set OPENCODE_PBK_DISABLE_UPDATE_NOTIFIER=true to disable
const DISABLE_ENV_KEY = "OPENCODE_PBK_DISABLE_UPDATE_NOTIFIER"

export const ConfigUpdateNotifier: Plugin = async ({ client, $ }) => {

  const checkForUpdates = async () => {
    try {
      if (process.env[DISABLE_ENV_KEY] === "true") {
        return
      }

      const configDir = (await client.path.get()).data?.config
      if (!configDir) {
        throw new Error("Failed to get config directory path")
      }
      const $config = $.cwd(configDir)

      const remoteResult = await $config`git config --get branch.${TARGET_BRANCH}.remote`.quiet()
      const remoteName = remoteResult.text().trim()

      if (!remoteName) {
        throw new Error("Failed to parse remote name")
      }

      await $config`git fetch ${remoteName} ${TARGET_BRANCH} --quiet`.quiet()

      const countResult = await $config`git rev-list --count ${TARGET_BRANCH}..${remoteName}/${TARGET_BRANCH}`.quiet().nothrow()
      const commitCount = parseInt(countResult.text().trim())
      const updateAvailable = commitCount > 0

      if (updateAvailable) {
        await client.tui.showToast({
          body: {
            message: "New version of configuration is available, you can pull it",
            variant: "info"
          }
        })
      }
    } catch (error) {
      await client.app.log({
        body: {
          service: LOG_SERVICE,
          level: "debug",
          message: "Failed to check upstream updates",
          extra: {
            error: error instanceof Error ? error.message : String(error),
            branch: TARGET_BRANCH
          }
        }
      })
    }
  }

  setTimeout(checkForUpdates, STARTUP_DELAY)
  return {}
}
