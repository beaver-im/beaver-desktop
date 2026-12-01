/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: MIT
 * Project: beaver-desktop
 * https://github.com/beaver-im/beaver-desktop
 *
 * beaver-desktop-header-v2
 */

import type { ICommonHeader } from '@beaver-im/beaver'
import { Logger } from '@beaver-im/beaver/main'
import { DataAiCommand } from '../../../../../common/type/ipc/database'
import type { IDBAiArtifact, IDBAiChat, IDBAiMessage } from '../../../../../common/type/database/db/ai'
import aiArtifactService from '../../../../database/services/ai/artifact'
import aiChatService from '../../../../database/services/ai/chat'
import aiMessageService from '../../../../database/services/ai/message'

const logger = new Logger('ai-db-handler')

class AiDatabaseHandler {
  async handle(
    _event: Electron.IpcMainInvokeEvent,
    command: DataAiCommand,
    data: any,
    header: ICommonHeader,
  ): Promise<any> {
    logger.info({ text: '处理 AI 库命令', data: { command } })
    if (!header?.userId) {
      logger.warn({ text: '未登录，AI 库命令终止' })
      throw new Error('用户未登录')
    }

    switch (command) {
      case DataAiCommand.LIST_CHATS:
        return { list: await aiChatService.listChats() }

      case DataAiCommand.GET_CHAT: {
        const chatId = String(data?.chatId || '')
        if (!chatId)
          throw new Error('chatId required')
        const chat = await aiChatService.getChat(chatId)
        if (!chat)
          return { chat: null, messages: [], artifacts: [] }
        const [messages, artifacts] = await Promise.all([
          aiMessageService.listByChat(chatId),
          aiArtifactService.listByChat(chatId),
        ])
        return { chat, messages, artifacts }
      }

      case DataAiCommand.UPSERT_CHAT: {
        const chat = data as IDBAiChat
        if (!chat?.chatId)
          throw new Error('chatId required')
        await aiChatService.upsertChat(chat)
        return { ok: true }
      }

      case DataAiCommand.DELETE_CHAT: {
        const chatId = String(data?.chatId || '')
        if (!chatId)
          throw new Error('chatId required')
        await aiMessageService.deleteByChat(chatId)
        await aiArtifactService.deleteByChat(chatId)
        await aiChatService.deleteChat(chatId)
        return { ok: true }
      }

      case DataAiCommand.LIST_MESSAGES: {
        const chatId = String(data?.chatId || '')
        if (!chatId)
          throw new Error('chatId required')
        return { list: await aiMessageService.listByChat(chatId) }
      }

      case DataAiCommand.UPSERT_MESSAGE: {
        const msg = data as IDBAiMessage
        if (!msg?.messageId || !msg?.chatId)
          throw new Error('messageId/chatId required')
        await aiMessageService.upsertMessage(msg)
        return { ok: true }
      }

      case DataAiCommand.DELETE_MESSAGES_BY_CHAT: {
        const chatId = String(data?.chatId || '')
        if (!chatId)
          throw new Error('chatId required')
        await aiMessageService.deleteByChat(chatId)
        return { ok: true }
      }

      case DataAiCommand.LIST_ARTIFACTS: {
        const chatId = String(data?.chatId || '')
        if (!chatId)
          throw new Error('chatId required')
        return { list: await aiArtifactService.listByChat(chatId) }
      }

      case DataAiCommand.UPSERT_ARTIFACT: {
        const item = data as IDBAiArtifact
        if (!item?.artifactId || !item?.chatId)
          throw new Error('artifactId/chatId required')
        await aiArtifactService.upsertArtifact(item)
        return { ok: true }
      }

      case DataAiCommand.DELETE_ARTIFACT: {
        const artifactId = String(data?.artifactId || '')
        if (!artifactId)
          throw new Error('artifactId required')
        await aiArtifactService.deleteArtifact(artifactId)
        return { ok: true }
      }

      default:
        throw new Error(`未知 AI 数据库命令: ${command}`)
    }
  }
}

export default new AiDatabaseHandler()
