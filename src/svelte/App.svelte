<script lang="ts">
  import type { App } from 'obsidian'
  import type { LookAndFeel, DecisionGroup } from 'src/_types'
  import type { DecisionSettings } from 'src/settings'
  import DecisionGroupView from './DecisionGroup.svelte'
  import Header from './Header.svelte'

  export let decisionTags: string[]
  export let lookAndFeel: LookAndFeel
  export let _collapsedSections: string[]
  export let _hiddenTags: string[]
  export let updateSetting: (updates: Partial<DecisionSettings>) => Promise<void>
  export let onSearch: (str: string) => void
  export let app: App
  export let decisionGroups: DecisionGroup[] = []

  const visibleTags = decisionTags.filter((t) => !_hiddenTags.includes(t))

  const toggleGroup = (id: string) => {
    const newCollapsedSections = _collapsedSections.includes(id)
      ? _collapsedSections.filter((e) => e !== id)
      : [..._collapsedSections, id]
    updateSetting({ _collapsedSections: newCollapsedSections })
  }

  const updateTagStatus = (tag: string, status: boolean) => {
    const newHiddenTags = _hiddenTags.filter((t) => t !== tag)
    if (!status) newHiddenTags.push(tag)
    updateSetting({ _hiddenTags: newHiddenTags })
  }
</script>

<div class="decision-tracker-main markdown-preview-view">
  <Header
    disableSearch={decisionGroups.length === 0}
    {decisionTags}
    hiddenTags={_hiddenTags}
    onTagStatusChange={updateTagStatus}
    {onSearch}
  />
  {#if decisionGroups.length === 0}
    <div class="empty">
      {#if _hiddenTags.length === decisionTags.length}
        All decision tags set to hidden
      {:else if visibleTags.length}
        No decisions found for tag{visibleTags.length > 1 ? 's' : ''}: {visibleTags.map((e) => `#${e}`).join(' ')}
      {:else}
        No tagged decisions found in matching files
      {/if}
    </div>
  {:else}
    {#each decisionGroups as group}
      <DecisionGroupView
        {group}
        {app}
        {lookAndFeel}
        isCollapsed={_collapsedSections.includes(group.id)}
        onToggle={toggleGroup}
      />
    {/each}
  {/if}
</div>

<style>
  .empty {
    color: var(--text-faint);
    text-align: center;
    margin-top: 32px;
    font-style: italic;
  }

  .decision-tracker-main {
    padding: initial;
    width: initial;
    height: initial;
    position: initial;
    overflow-y: initial;
    overflow-wrap: initial;
  }
</style>
