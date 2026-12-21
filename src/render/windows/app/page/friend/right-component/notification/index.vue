<!--
  Copyright (c) 2024-2026 Beaver IM Team
  SPDX-License-Identifier: MIT
  Project: beaver-desktop
  https://github.com/beaver-im/beaver-desktop

  中文：
  本文件为海狸 IM（Beaver IM）开源项目源代码。
  版权所有 © 2024-2026 Beaver IM Team，基于 MIT 协议授权。
  禁止删除、篡改或替换本文件头部版权与许可声明。
  使用与商业授权说明：https://beaver-im.github.io/beaver-docs/community/license.html

  English:
  This file is part of the Beaver IM open-source project.
  Copyright (c) 2024-2026 Beaver IM Team. Licensed under the MIT License.
  Do not remove, alter, or replace this copyright and license header.
  Usage & commercial licensing: https://beaver-im.github.io/beaver-docs/community/license.html
-->

<!--
  通知页。

  点开通知入口时只请求 notification 域的「最近通知列表」接口，列表就是接口返回的事件流；
  好友申请、入群申请作为提醒事件出现在流里，点「同意 / 拒绝」直接调 relation 域接口，
  通知域不存任何业务状态。
-->
<template>
  <div class="notification-container">
    <div class="notification-header">
      通知
    </div>

    <div class="notification-scroll" @scroll="handleScroll">
      <NotificationItem
        v-for="row in notifications"
        :key="row.id"
        :item="row"
        @click="handleItemClick"
        @approve="handleRequest($event, 1)"
        @reject="handleRequest($event, 2)"
      />

      <div v-if="!notifications.length" class="empty-state">
        <div class="empty-text">
          暂无通知
        </div>
      </div>
      <div v-else-if="!hasMore" class="list-tip">
        没有更多了
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import type { IInboxListItem } from 'commonModule/type/ajax/notification'
import type { INotificationItem } from 'commonModule/type/view/notification'
import { Message } from '@beaver-im/beaver-ui'
import { validateFriendApi } from 'renderModule/api/friend'
import { handleGroupJoinRequestApi } from 'renderModule/api/group'
import { getInboxListApi } from 'renderModule/api/notification'
import Logger from 'renderModule/utils/logger'
import { useRouterHelper } from 'renderModule/utils/router/index'
import { useContactStore } from 'renderModule/windows/app/pinia/contact/contact'
import { useGroupStore } from 'renderModule/windows/app/pinia/group/group'
import { useNotificationStore } from 'renderModule/windows/app/pinia/notification/notification'
import { useFriendViewStore } from 'renderModule/windows/app/pinia/view/friend'
import { useMessageViewStore } from 'renderModule/windows/app/pinia/view/message'
import { computed, defineComponent, onMounted, ref, watch } from 'vue'
import {
  formatEventTime,
  isRequestEvent,
  NOTIFICATION_CATEGORIES,
  NOTIFICATION_PAGE_SIZE,
  parsePayload,
  presentEvent,
  SCROLL_LOAD_THRESHOLD,
} from './data'
import NotificationItem from './item.vue'

const logger = new Logger('NotificationContent')

export default defineComponent({
  name: 'NotificationContent',
  components: {
    NotificationItem,
  },
  setup() {
    const contactStore = useContactStore()
    const groupStore = useGroupStore()
    const notificationStore = useNotificationStore()
    const friendViewStore = useFriendViewStore()
    const messageViewStore = useMessageViewStore()
    const routerHelper = useRouterHelper()

    const notifications = ref<INotificationItem[]>([])
    // 仅用于滚动加载防重入，不参与视图渲染
    let fetching = false
    const hasMore = ref(true)
    // 游标：上一页最后一条收件箱行 id，新通知写入不影响翻页
    const cursor = ref(0)

    const groupMap = computed(() => {
      const map = new Map<string, { title: string, avatar: string }>()
      for (const group of groupStore.getGroupList) {
        map.set(group.groupId, { title: group.title, avatar: group.avatar })
      }
      return map
    })

    /**
     * 服务端返回的一行（收件箱状态 + 事件明细已合并）→ 列表一行。
     */
    const toItem = (row: IInboxListItem): INotificationItem => {
      const payload = parsePayload(row.payload)
      const groupId = row.targetType === 'group' ? (row.targetId || '') : (payload.groupId || '')
      const group = groupId ? groupMap.value.get(groupId) : undefined
      const presentation = presentEvent(row, payload, group?.title || payload.groupName)
      const contact = row.fromUserId ? contactStore.getContact(row.fromUserId) : null

      let actionKind: INotificationItem['actionKind']
      let actionRefId: INotificationItem['actionRefId']
      if (row.eventType === 'friend_request') {
        const verifyId = payload.verifyId || row.targetId || ''
        if (verifyId) {
          actionKind = 'friend'
          actionRefId = verifyId
        }
      }
      else if (row.eventType === 'group_join_request') {
        const requestId = Number(payload.requestId)
        if (!Number.isNaN(requestId) && requestId > 0) {
          actionKind = 'group'
          actionRefId = requestId
        }
      }

      return {
        id: row.eventId,
        eventType: row.eventType,
        category: row.category,
        name: contact?.nickName || '',
        avatar: contact?.avatar || '',
        title: presentation.title,
        desc: presentation.desc,
        time: formatEventTime(row.createdAt || 0),
        groupId,
        actionKind,
        actionRefId,
        actionStatus: actionKind ? 0 : undefined,
      }
    }

    const loadPage = async () => {
      if (fetching || !hasMore.value) {
        return
      }
      fetching = true

      try {
        const res = await getInboxListApi({
          categories: NOTIFICATION_CATEGORIES,
          limit: NOTIFICATION_PAGE_SIZE,
          beforeId: cursor.value || undefined,
        })
        if (res?.code !== 0) {
          logger.error({ text: '拉取最近通知失败', data: { code: res?.code, msg: res?.msg } })
          return
        }

        const rows = res.result?.items || []
        cursor.value = res.result?.nextCursor || cursor.value
        hasMore.value = res.result?.hasMore === true

        if (!rows.length) {
          return
        }

        // 触发方可能还不是好友，联系人缓存里没有他；先按 userId 批量补齐再组装，
        // 否则列表会出现一行只有文案、没有昵称头像的空壳。
        const unknownUserIds = [...new Set(
          rows
            .map(row => row.fromUserId)
            .filter((userId): userId is string => !!userId && !contactStore.getContact(userId).userId),
        )]
        if (unknownUserIds.length) {
          await contactStore.updateContactsByIds(unknownUserIds)
        }

        const existingIds = new Set(notifications.value.map(item => item.id))
        const nextItems = rows
          .filter(row => !existingIds.has(row.eventId))
          .map(toItem)
        notifications.value.push(...nextItems)
      }
      catch (error) {
        logger.error({ text: '加载通知列表失败', data: { error: (error as Error)?.message } })
      }
      finally {
        fetching = false
      }
    }

    const handleScroll = (evt: Event) => {
      const el = evt.target as HTMLElement
      if (!el || fetching || !hasMore.value) {
        return
      }
      if (el.scrollTop + el.clientHeight >= el.scrollHeight - SCROLL_LOAD_THRESHOLD) {
        void loadPage()
      }
    }

    /**
     * 处理申请：直接调 relation 域接口，成功后只更新页面内状态。
     * 通知域不参与，也不需要回写任何通知状态。
     */
    const handleRequest = async (item: INotificationItem, status: 1 | 2) => {
      if (item.actionStatus !== 0 || !item.actionKind || item.actionRefId === undefined) {
        return
      }

      try {
        const res = item.actionKind === 'friend'
          ? await validateFriendApi({ verifyId: String(item.actionRefId), status })
          : await handleGroupJoinRequestApi({ requestId: Number(item.actionRefId), status })

        if (res?.code !== 0) {
          const msg = res?.msg || '操作失败，请重试'
          logger.error({ text: '处理申请被拒绝', data: { kind: item.actionKind, refId: item.actionRefId, code: res?.code, msg } })
          Message.error(msg)
          // 申请已在其他端处理过时，接口报「已处理/无法重复」，收敛为已处理避免按钮一直可点
          if (msg.includes('已处理') || msg.includes('无法重复')) {
            item.actionStatus = -1
          }
          return
        }

        item.actionStatus = status
        Message.success(status === 1 ? '已同意' : '已拒绝')
      }
      catch (error) {
        logger.error({ text: '处理申请失败', data: { kind: item.actionKind, refId: item.actionRefId, error } })
        Message.error('操作失败，请重试')
      }
    }

    const handleItemClick = (item: INotificationItem) => {
      // 申请类事件在列表内直接处理，不跳转会话
      if (isRequestEvent(item.eventType)) {
        return
      }
      if (!item.groupId) {
        return
      }
      // 被拒绝入群时用户不在群里，不跳转会话
      if (item.eventType === 'group_join_reject') {
        return
      }
      messageViewStore.setCurrentChat(`group_${item.groupId}`)
      routerHelper.push('/message')
    }

    /** 重新拉取最新通知列表（清空游标与已有数据） */
    const reload = async () => {
      notifications.value = []
      cursor.value = 0
      hasMore.value = true
      await loadPage()
    }

    // 点击通知入口（含已停留在通知页时重复点击）→ 重新请求最新列表
    watch(() => friendViewStore.notificationRefreshKey, () => {
      void reload()
    })

    // 页面打开期间收到通知推送（收件箱有更新）→ 重新请求最新列表
    watch(() => notificationStore.inboxRefreshTick, () => {
      void reload()
    })

    onMounted(async () => {
      await reload()
    })

    return {
      notifications,
      hasMore,
      handleScroll,
      handleRequest,
      handleItemClick,
    }
  },
})
</script>

<style lang="less" scoped>
.notification-container {
  flex: 1;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #FFFFFF;
  min-height: 0;
}

.notification-header {
  flex-shrink: 0;
  height: 56px;
  display: flex;
  align-items: center;
  padding: 0 24px;
  font-size: 15px;
  font-weight: 500;
  color: #2D3436;
  border-bottom: 1px solid #EBEEF5;
}

.notification-scroll {
  flex: 1;
  overflow-y: auto;
  padding: 8px 24px 24px;
  min-height: 0;

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-thumb {
    background-color: rgba(0, 0, 0, 0.12);
    border-radius: 3px;
  }
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48px 0;
  color: #B2BEC3;
}

.empty-text {
  font-size: 14px;
}

.list-tip {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px 0;
  font-size: 12px;
  color: #B2BEC3;
}
</style>
