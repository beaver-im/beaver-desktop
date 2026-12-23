<!--
  Copyright (c) 2024-2026 Beaver IM Team
  SPDX-License-Identifier: Apache-2.0
  Project: beaver-desktop
  https://github.com/beaver-im/beaver-desktop

  中文：
  本文件为海狸 IM（Beaver IM）开源项目源代码。
  版权所有 © 2024-2026 Beaver IM Team，基于 Apache-2.0 协议授权。
  禁止删除、篡改或替换本文件头部版权与许可声明。
  使用与商业授权说明：https://beaver-im.github.io/beaver-docs/community/license.html

  English:
  This file is part of the Beaver IM open-source project.
  Copyright (c) 2024-2026 Beaver IM Team. Licensed under the Apache License, Version 2.0.
  Do not remove, alter, or replace this copyright and license header.
  Usage & commercial licensing: https://beaver-im.github.io/beaver-docs/community/license.html
-->

<!--
  通讯录「通知」。
  列表直接拉好友验证与入群申请；同意 / 拒绝调 relation 域接口。
  通知域只负责把用户带到这一页。
-->
<template>
  <div class="notification-container">
    <div class="notification-header">
      通知
    </div>

    <div class="notification-scroll">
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
    </div>
  </div>
</template>

<script lang="ts">
import type { INotificationItem } from 'commonModule/type/view/notification'
import { Message } from '@beaver-im/beaver-ui'
import { getValidListApi, validateFriendApi } from 'renderModule/api/friend'
import { getGroupJoinRequestListApi, handleGroupJoinRequestApi } from 'renderModule/api/group'
import Logger from 'renderModule/utils/logger'
import { useRouterHelper } from 'renderModule/utils/router/index'
import { useFriendVerifyStore } from 'renderModule/windows/app/pinia/friend/friend-verify'
import { useGroupJoinRequestStore } from 'renderModule/windows/app/pinia/group/group-join-request'
import { useUserStore } from 'renderModule/windows/app/pinia/user/user'
import { useFriendViewStore } from 'renderModule/windows/app/pinia/view/friend'
import { useMessageViewStore } from 'renderModule/windows/app/pinia/view/message'
import { defineComponent, onMounted, ref, watch } from 'vue'
import {
  APPLY_LIST_LIMIT,
  presentFriendVerify,
  presentGroupJoinRequest,
} from './data'
import NotificationItem from './item.vue'

const logger = new Logger('NotificationContent')

export default defineComponent({
  name: 'NotificationContent',
  components: {
    NotificationItem,
  },
  setup() {
    const friendViewStore = useFriendViewStore()
    const messageViewStore = useMessageViewStore()
    const friendVerifyStore = useFriendVerifyStore()
    const groupJoinRequestStore = useGroupJoinRequestStore()
    const userStore = useUserStore()
    const routerHelper = useRouterHelper()

    const notifications = ref<INotificationItem[]>([])

    const reload = async () => {
      try {
        const [friendRes, groupRes] = await Promise.all([
          getValidListApi({ page: 1, limit: APPLY_LIST_LIMIT }),
          getGroupJoinRequestListApi({ page: 1, limit: APPLY_LIST_LIMIT }),
        ])
        if (friendRes?.code !== 0) {
          logger.error({ text: '拉取好友验证列表失败', data: { code: friendRes?.code, msg: friendRes?.msg } })
        }
        if (groupRes?.code !== 0) {
          logger.error({ text: '拉取入群申请列表失败', data: { code: groupRes?.code, msg: groupRes?.msg } })
        }

        const currentUserId = userStore.getUserId
        const friendItems = (friendRes?.result?.list || []).map(presentFriendVerify)
        const groupItems = (groupRes?.result?.list || []).map(row => presentGroupJoinRequest(row, currentUserId))
        notifications.value = [...friendItems, ...groupItems].sort((a, b) => b.createdAt - a.createdAt)

        friendVerifyStore.friendVerifyList = friendRes?.result?.list || []
        groupJoinRequestStore.groupJoinRequestList = groupRes?.result?.list || []
        groupJoinRequestStore.totalCount = groupRes?.result?.count || 0
      }
      catch (error) {
        logger.error({ text: '加载通知列表失败', data: { error: (error as Error)?.message } })
      }
    }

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
          if (msg.includes('已处理') || msg.includes('无法重复')) {
            await reload()
          }
          return
        }

        Message.success(status === 1 ? '已同意' : '已拒绝')
        await reload()
      }
      catch (error) {
        logger.error({ text: '处理申请失败', data: { kind: item.actionKind, refId: item.actionRefId, error } })
        Message.error('操作失败，请重试')
      }
    }

    const handleItemClick = (item: INotificationItem) => {
      if (!item.groupId || item.actionStatus === 2) {
        return
      }
      if (item.eventType === 'group_join_request' && item.actionStatus === 1) {
        messageViewStore.setCurrentChat(`group_${item.groupId}`)
        routerHelper.push('/message')
      }
    }

    watch(() => friendViewStore.notificationRefreshKey, () => {
      void reload()
    })

    onMounted(async () => {
      await reload()
    })

    return {
      notifications,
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
</style>
