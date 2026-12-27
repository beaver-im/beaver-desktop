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

<template>
  <div
    ref="dropdownRef"
    class="beaver-dropdown"
    @click="handleTriggerClick"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
  >
    <slot />

    <Transition name="beaver-dropdown-fade">
      <div
        v-show="visible && !disabled"
        class="beaver-dropdown__menu"
        :class="[`beaver-dropdown__menu--${placement}`]"
        @click.stop
      >
        <div
          v-for="(item, index) in items"
          :key="String(item.command ?? index)"
          class="beaver-dropdown__item"
          :class="{
            'is-disabled': item.disabled,
            'is-divided': item.divided,
          }"
          @click="handleItemClick(item)"
        >
          <img
            v-if="item.icon"
            class="beaver-dropdown__item-icon"
            :src="item.icon"
            :alt="item.label"
          >
          <span class="beaver-dropdown__item-label">{{ item.label }}</span>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script lang="ts">
import { Logger } from '@beaver-im/beaver/renderer'
import { defineComponent, onBeforeUnmount, onMounted, ref } from 'vue'

const logger = new Logger('BeaverDropdown')

export interface DropdownItem {
  command: string | number
  label: string
  icon?: string
  disabled?: boolean
  divided?: boolean
}

export type DropdownTrigger = 'click' | 'hover'
export type DropdownPlacement = 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end'

export default defineComponent({
  name: 'BeaverDropdown',
  props: {
    /** 菜单项数据，command 为点击时回传的指令值 */
    items: {
      type: Array as () => DropdownItem[],
      default: () => [],
    },
    /** 触发方式：click 点击触发，hover 悬停触发 */
    trigger: {
      type: String as () => DropdownTrigger,
      default: 'click',
    },
    /** 菜单相对触发器的对齐位置 */
    placement: {
      type: String as () => DropdownPlacement,
      default: 'bottom-end',
    },
    /** 点击菜单项后是否自动收起 */
    hideOnClick: {
      type: Boolean,
      default: true,
    },
    /** 禁用后不响应任何触发 */
    disabled: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['command', 'visible-change'],
  setup(props, { emit }) {
    const dropdownRef = ref<HTMLElement | null>(null)
    const visible = ref(false)

    const setVisible = (value: boolean) => {
      if (visible.value === value) {
        return
      }
      visible.value = value
      emit('visible-change', value)
    }

    const handleTriggerClick = () => {
      if (props.trigger !== 'click' || props.disabled) {
        return
      }
      setVisible(!visible.value)
    }

    const handleMouseEnter = () => {
      if (props.trigger === 'hover' && !props.disabled) {
        setVisible(true)
      }
    }

    const handleMouseLeave = () => {
      if (props.trigger === 'hover') {
        setVisible(false)
      }
    }

    const handleItemClick = (item: DropdownItem) => {
      if (item.disabled) {
        return
      }
      logger.info({ text: '点击下拉菜单项', data: { command: item.command } })
      emit('command', item.command, item)
      if (props.hideOnClick) {
        setVisible(false)
      }
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (!visible.value) {
        return
      }
      const target = event.target as HTMLElement
      if (dropdownRef.value && !dropdownRef.value.contains(target)) {
        setVisible(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && visible.value) {
        setVisible(false)
      }
    }

    onMounted(() => {
      document.addEventListener('click', handleClickOutside)
      document.addEventListener('keydown', handleKeyDown)
    })

    onBeforeUnmount(() => {
      document.removeEventListener('click', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    })

    return {
      dropdownRef,
      visible,
      handleTriggerClick,
      handleMouseEnter,
      handleMouseLeave,
      handleItemClick,
    }
  },
})
</script>

<style lang="less" scoped>
.beaver-dropdown {
  position: relative;
  display: inline-flex;
}

.beaver-dropdown__menu {
  position: absolute;
  min-width: 180px;
  padding: 4px 0;
  background: #FFFFFF;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  z-index: 10;
  overflow: hidden;

  &--bottom-start {
    top: calc(100% + 4px);
    left: 0;
  }

  &--bottom-end {
    top: calc(100% + 4px);
    right: 0;
  }

  &--top-start {
    bottom: calc(100% + 4px);
    left: 0;
  }

  &--top-end {
    bottom: calc(100% + 4px);
    right: 0;
  }

  .beaver-dropdown__item {
    height: 40px;
    display: flex;
    align-items: center;
    padding: 0 16px;
    font-size: 13px;
    color: #2D3436;
    white-space: nowrap;
    cursor: pointer;
    transition: background 0.2s;

    &:hover:not(.is-disabled) {
      background: #F9FAFB;
    }

    &.is-disabled {
      color: #B2BEC3;
      cursor: not-allowed;
    }

    &.is-divided {
      border-top: 1px solid #EBEEF5;
    }

    .beaver-dropdown__item-icon {
      width: 16px;
      height: 16px;
      margin-right: 8px;
      flex-shrink: 0;
    }
  }
}

.beaver-dropdown-fade-enter-active,
.beaver-dropdown-fade-leave-active {
  transition: opacity 0.2s;
}

.beaver-dropdown-fade-enter-from,
.beaver-dropdown-fade-leave-to {
  opacity: 0;
}
</style>
