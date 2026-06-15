<script lang="ts">
  import { clickOutside } from './clickOutside.directive'
  import Icon from './Icon.svelte'

  export let decisionTags: string[]
  export let hiddenTags: string[]
  export let disableSearch: boolean
  export let onTagStatusChange: (tag: string, status: boolean) => void
  export let onSearch: (str: string) => void

  let showPopover = false
  let search = ''
</script>

<div class="container">
  <input
    disabled={disableSearch && !search}
    class="search"
    placeholder="Search decisions"
    bind:value={search}
    on:input={() => onSearch(search)}
  />
  <div class="settings-container">
    <Icon
      name="settings"
      style="button"
      on:click={() => {
        showPopover = !showPopover
      }}
    />
    {#if showPopover}
      <div
        use:clickOutside
        on:click_outside={() => {
          showPopover = false
        }}
        class="popover"
      >
        <section>
          <div class="section-title">Show Tags?</div>
          {#each decisionTags as tag}
            <div class="checkbox-item">
              <label
                ><input
                  type="checkbox"
                  checked={!hiddenTags.includes(tag)}
                  on:click|preventDefault={() => onTagStatusChange(tag, hiddenTags.includes(tag))}
                /><span class="hash">#</span>{tag}</label
              >
            </div>
          {/each}
          {#if decisionTags.length === 0}
            <div class="empty">No tags specified</div>
          {/if}
        </section>
      </div>
    {/if}
  </div>
</div>

<style>
  .empty {
    color: var(--text-faint);
    text-align: center;
    margin-top: 32px;
    font-style: italic;
  }

  .container {
    height: 32px;
    margin-bottom: 12px;
    display: flex;
    flex-direction: row;
    gap: 12px;
    align-items: center;
  }

  .search {
    flex: 1;
    background: var(--decision-searchBackground);
    border: none;
    font-size: var(--decision-contentFontSize);
    border-radius: var(--decision-listItemBorderRadius);
    padding: 0px 8px;
    color: var(--decision-textColor);
    height: 100%;
  }

  .search:focus {
    box-shadow: 0 0 0 2px var(--decision-accentColor);
  }

  .settings-container {
    flex-shrink: 1;
    display: flex;
    align-items: center;
    position: relative;
  }

  .popover {
    position: absolute;
    top: 32px;
    right: 0px;
    width: 300px;
    padding: 12px;
    border-radius: var(--decision-listItemBorderRadius);
    background: var(--decision-searchBackground);
    box-shadow: 0 2px 4px var(--background-modifier-cover);
    z-index: 10;
  }

  .section-title {
    font-weight: bold;
    margin-bottom: 8px;
  }

  section {
    margin-bottom: 24px;
  }

  .checkbox-item label {
    gap: 4px;
    display: flex;
    align-items: center;
    height: 28px;
  }

  .hash {
    color: var(--decision-tagBaseColor);
  }
</style>
