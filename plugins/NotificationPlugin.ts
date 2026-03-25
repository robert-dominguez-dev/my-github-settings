import type { Plugin } from "@opencode-ai/plugin"
import notifier from 'node-notifier'

const getTimestamp = (): string => {
  const now = new Date()
  const hours = now.getHours().toString().padStart(2, '0')
  const minutes = now.getMinutes().toString().padStart(2, '0')
  return `${hours}:${minutes}`
}

const notify = (title: string, message: string) =>
  notifier.notify({
    title: `${getTimestamp()} ${title}`,
    message,
    timeout: false,
    sound: true,
  })

export const NotificationPlugin: Plugin = async ({ project, client, $, directory, worktree }) => {
  return {
    event: async ({ event }) => {
      if (event.type === "session.idle") {
        const session = await client.session.get({ path: { id: event.properties.sessionID } })
        if (!session.data) return
        if (session.data.parentID !== undefined) return

        notify(
          "Agent stopped",
          session.data.title,
        )
      }

      // @ts-expect-error
      if (event.type === "permission.asked") {
        // @ts-expect-error
        const session = await client.session.get({ path: { id: event.properties.sessionID } })
        if (!session.data) return

        notify(
          `Asked for permission`,
          session.data.title,
        )
      }

      // @ts-expect-error
      if (event.type === "question.asked") {
        // @ts-expect-error
        const session = await client.session.get({ path: { id: event.properties.sessionID } })
        if (!session.data) return
        if (session.data.parentID !== undefined) return

        notify(
          "Question asked",
          session.data.title,
        )
      }
    },
  }
}
