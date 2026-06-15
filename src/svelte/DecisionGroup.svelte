<script lang="ts">
  import type { App } from 'obsidian'

  import type { LookAndFeel, DecisionGroup } from 'src/_types'
  import { navToFile } from 'src/utils'
  import DecisionItem from './DecisionItem.svelte'
  import Icon from './Icon.svelte'

  export let group: DecisionGroup
  export let isCollapsed: boolean
  export let lookAndFeel: LookAndFeel
  export let app: App
  export let onToggle: (id: string) => void

  function clickTitle(ev: MouseEvent) {
    if (group.type === 'page') navToFile(app, group.id, ev)
  }
</script>

<section class="group {group.className}">
  <header class={`group-header ${group.type}`}>
    <div class="title" on:click={clickTitle}>
      {#if group.type === 'page'}
        {group.pageName}
      {:else if group.mainTag}
        <span class="tag-base">#</span>
        <span class={group.subTags == null ? 'tag-sub' : 'tag-base'}
          >{`${group.mainTag}${group.subTags != null ? '/' : ''}`}</span
        >
        {#if group.subTags != null}
          <span class="tag-sub">{group.subTags}</span>
        {/if}
      {:else}
        <span class="tag-base">All Tags</span>
      {/if}
    </div>
    <div class="space" />
    <div class="count">{group.items.length}</div>
    <button class="collapse" on:click={() => onToggle(group.id)} title="Toggle Group">
      <Icon name="chevron" direction={isCollapsed ? 'left' : 'down'} />
    </button>
  </header>
  {#if !isCollapsed}
    <ul>
      {#each group.items as item}
        <DecisionItem {item} {lookAndFeel} {app} />
      {/each}
    </ul>
  {/if}
</section>

<style>
  .page {
    margin: var(--decision-pageMargin);
    color: var(--decision-textColor);
    transition: opacity 150ms ease-in-out;
    cursor: pointer;
  }

  .file-link:hover {
    opacity: 0.8;
  }

  header {
    font-weight: var(--decision-headerFontWeight);
    font-size: var(--decision-headerFontSize);
    margin: var(--decision-headerMargin);
    display: flex;
    gap: var(--decision-headerGap);
    align-items: center;
  }

  .space {
    flex: 1;
  }
  button,
  .count,
  .title {
    flex-shrink: 1;
  }
  .count {
    padding: var(--decision-countPadding);
    background: var(--decision-countBackground);
    border-radius: var(--decision-countBorderRadius);
    font-size: var(--decision-countFontSize);
  }
  .title {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    display: flex;
  }
  button {
    display: flex;
    padding: var(--decision-buttonPadding);
    background: transparent;
    box-shadow: var(--decision-buttonBoxShadow);
  }

  .tag-base {
    color: var(--decision-tagBaseColor);
  }
  .tag-sub {
    color: var(--decision-tagSubColor);
  }

  ul {
    list-style: none;
    padding: 0;
    margin: 0;
    padding-inline-start: initial !important;
  }

  .group {
    margin-bottom: var(--decision-groupMargin);
  }

  .collapse {
    width: initial;
  }
</style>
