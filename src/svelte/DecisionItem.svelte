<script lang="ts">
  import type { App } from 'obsidian'

  import type { LookAndFeel, DecisionItem } from 'src/_types'
  import { navToFile } from 'src/utils'

  export let item: DecisionItem
  export let lookAndFeel: LookAndFeel
  export let app: App

  let contentDiv: HTMLDivElement

  const handleClick = (ev: MouseEvent, item?: DecisionItem) => {
    const target: HTMLElement = ev.target as any
    if (target.tagName === 'A') {
      ev.stopPropagation()
      if (target.dataset.type === 'link') {
        navToFile(app, target.dataset.filepath, ev, item?.line)
      }
    } else {
      navToFile(app, item.filePath, ev, item?.line)
    }
  }
  $: {
    if (contentDiv) contentDiv.innerHTML = item.rawHTML
  }
</script>

<li class={`${lookAndFeel}`}>
  <div bind:this={contentDiv} on:click={(ev) => handleClick(ev, item)} class="content" />
</li>

<style>
  li {
    display: flex;
    align-items: stretch;
    background-color: var(--decision-listItemBackground);
    border-radius: var(--decision-listItemBorderRadius);
    margin: var(--decision-listItemMargin);
    cursor: pointer;
    transition: background-color 100ms ease-in-out;
  }
  li:hover {
    background-color: var(--decision-listItemBackground--hover);
  }
  .content {
    padding: var(--decision-contentPadding);
    flex: 1;
    font-size: var(--decision-contentFontSize);
  }
  .compact {
    bottom: var(--decision-listItemMargin--compact);
  }
  .compact > .content {
    padding: var(--decision-contentPadding--compact);
  }
</style>
