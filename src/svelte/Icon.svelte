<script lang="ts">
  import type { Icon } from 'src/_types'
  import { createEventDispatcher } from 'svelte'

  export let name: Icon
  export let direction: 'up' | 'down' | 'left' | 'right' = 'down'
  export let style: 'static' | 'button' = 'static'

  const onClickDispatcher = createEventDispatcher()

  const onClick = (ev: any) => {
    onClickDispatcher('click', ev)
  }
</script>

{#if name === 'chevron'}
  <svg
    focusable="false"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 256 512"
    class={`svg ${direction} ${style}`}
    on:click={onClick}
    ><path
      d="M119.5 326.9L3.5 209.1c-4.7-4.7-4.7-12.3 0-17l7.1-7.1c4.7-4.7 12.3-4.7 17 0L128 287.3l100.4-102.2c4.7-4.7 12.3-4.7 17 0l7.1 7.1c4.7 4.7 4.7 12.3 0 17L136.5 327c-4.7 4.6-12.3 4.6-17-.1z"
    /></svg
  >
{:else if name === 'settings'}
  <svg viewBox="0 0 100 100" width="18" height="18" class={`svg settings ${style}`} on:click={onClick}
    ><path
      d="M44.4,4c-1,0-1.8,0.7-2,1.7l-1.9,11.9c-2.3,0.7-4.6,1.6-6.7,2.7l-9.8-7c-0.8-0.6-1.9-0.5-2.6,0.2l-7.8,7.8 c-0.7,0.7-0.8,1.8-0.2,2.6l6.9,9.9c-1.2,2.1-2.1,4.4-2.8,6.7l-11.9,2c-1,0.2-1.7,1-1.7,2v11.1c0,1,0.7,1.8,1.7,2l11.9,1.9 c0.7,2.3,1.6,4.6,2.8,6.7l-6.9,9.9c-0.6,0.8-0.5,1.9,0.2,2.6l7.8,7.8c0.7,0.7,1.8,0.8,2.6,0.2l9.8-7c2.1,1.2,4.4,2.1,6.7,2.8l1.9,11.9 c0.2,1,1,1.7,2,1.7h11.1c1,0,1.8-0.7,2-1.7l1.9-11.9c2.3-0.7,4.6-1.6,6.7-2.8l9.8,7c0.8,0.6,1.9,0.5,2.6-0.2l7.8-7.8 c0.7-0.7,0.8-1.8,0.2-2.6l-6.9-9.9c1.2-2.1,2.1-4.4,2.8-6.7l11.9-1.9c1-0.2,1.7-1,1.7-2V46.4c0-1-0.7-1.8-1.7-2l-11.9-2 c-0.7-2.3-1.6-4.6-2.8-6.7l6.9-9.9c0.6-0.8,0.5-1.9-0.2-2.6l-7.8-7.8c-0.7-0.7-1.8-0.8-2.6-0.2l-9.8,7c-2.1-1.2-4.4-2.1-6.7-2.7L57.5,5.7 c-0.2-1-1-1.7-2-1.7H44.4z M50,65.5c-8.6,0-15.5-6.9-15.5-15.5S41.4,34.5,50,34.5S65.5,41.4,65.5,50S58.6,65.5,50,65.5z"
    /></svg
  >
{/if}

<style>
  .svg {
    width: var(--decision-iconSize);
    height: var(--decision-iconSize);
    transition: transform 150ms ease;
    cursor: pointer;
  }

  .up {
    transform: rotate(180deg);
  }
  .down {
    transform: rotate(0deg);
  }
  .left {
    transform: rotate(90deg);
  }
  .right {
    transform: rotate(270deg);
  }

  .button {
    fill: var(--decision-iconFill--accent);
    transition: fill 150ms ease;
  }

  .button:hover {
    fill: var(--decision-textColor);
  }

  .static {
    fill: var(--decision-iconFill);
  }
</style>
