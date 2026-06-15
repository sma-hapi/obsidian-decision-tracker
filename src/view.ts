import {ItemView, WorkspaceLeaf} from 'obsidian'

import {DECISION_VIEW_TYPE} from './constants'
import App from './svelte/App.svelte'
import {groupDecisions, parseDecisions} from './utils'

import type {DecisionSettings} from './settings'
import type DecisionPlugin from './main'
import type {DecisionGroup, DecisionItem} from './_types'

export default class DecisionListView extends ItemView {
  private _app: App
  private lastRerender = 0
  private groupedItems: DecisionGroup[] = []
  private itemsByFile = new Map<string, DecisionItem[]>()
  private searchTerm = ''

  constructor(
    leaf: WorkspaceLeaf,
    private plugin: DecisionPlugin,
  ) {
    super(leaf)
  }

  getViewType(): string {
    return DECISION_VIEW_TYPE
  }

  getDisplayText(): string {
    return 'Decision Tracker'
  }

  getIcon(): string {
    return 'list-collapse'
  }

  get decisionTagArray() {
    return this.plugin
      .getSettingValue('decisionTagName')
      .trim()
      .split('\n')
      .map(e => e.toLowerCase())
      .filter(e => e)
  }

  get visibleDecisionTagArray() {
    return this.decisionTagArray.filter(
      t => !this.plugin.getSettingValue('_hiddenTags').includes(t),
    )
  }

  async onClose() {
    this._app?.$destroy()
  }

  async onOpen(): Promise<void> {
    this._app = new App({
      target: (this as any).contentEl,
      props: this.props(),
    })
    this.registerEvent(
      this.app.metadataCache.on('resolved', async () => {
        if (!this.plugin.getSettingValue('autoRefresh')) return
        await this.refresh()
      }),
    )
    this.registerEvent(
      this.app.workspace.on('active-leaf-change', async () => {
        if (!this.plugin.getSettingValue('showOnlyActiveFile')) return
        await this.refresh()
      }),
    )
    this.registerEvent(
      this.app.vault.on('delete', file => this.deleteFile(file.path)),
    )
    this.refresh()
  }

  async refresh(all = false) {
    if (all) {
      this.lastRerender = 0
      this.itemsByFile.clear()
    }
    await this.calculateAllItems()
    this.groupItems()
    this.renderView()
    this.lastRerender = +new Date()
  }

  rerender() {
    this.renderView()
  }

  private deleteFile(path: string) {
    this.itemsByFile.delete(path)
    this.groupItems()
    this.renderView()
  }

  private props() {
    return {
      decisionTags: this.decisionTagArray,
      lookAndFeel: this.plugin.getSettingValue('lookAndFeel'),
      subGroups: this.plugin.getSettingValue('subGroups'),
      _collapsedSections: this.plugin.getSettingValue('_collapsedSections'),
      _hiddenTags: this.plugin.getSettingValue('_hiddenTags'),
      app: this.app,
      decisionGroups: this.groupedItems,
      updateSetting: (updates: Partial<DecisionSettings>) =>
        this.plugin.updateSettings(updates),
      onSearch: (val: string) => {
        this.searchTerm = val
        this.refresh()
      },
    }
  }

  private async calculateAllItems() {
    const decisionsForUpdatedFiles = await parseDecisions(
      this.app.vault.getMarkdownFiles(),
      this.decisionTagArray.length === 0 ? ['*'] : this.visibleDecisionTagArray,
      this.app.metadataCache,
      this.app.vault,
      this.plugin.getSettingValue('includeFiles'),
      this.plugin.getSettingValue('showAllDecisions'),
      this.lastRerender,
    )
    for (const [file, decisions] of decisionsForUpdatedFiles) {
      this.itemsByFile.set(file.path, decisions)
    }
  }

  private groupItems() {
    const flattenedItems = Array.from(this.itemsByFile.values()).flat()
    const viewOnlyOpen = this.plugin.getSettingValue('showOnlyActiveFile')
    const openFile = this.app.workspace.getActiveFile()
    const filteredItems =
      viewOnlyOpen && openFile
        ? flattenedItems.filter(i => i.filePath === openFile.path)
        : flattenedItems
    const searchedItems = filteredItems.filter(e =>
      `${e.originalText} ${e.fileLabel}`.toLowerCase().includes(this.searchTerm.toLowerCase()),
    )
    this.groupedItems = groupDecisions(
      searchedItems,
      this.plugin.getSettingValue('groupBy'),
      this.plugin.getSettingValue('sortDirectionGroups'),
      this.plugin.getSettingValue('sortDirectionItems'),
      this.plugin.getSettingValue('subGroups'),
      this.plugin.getSettingValue('sortDirectionSubGroups'),
    )
  }

  private renderView() {
    this._app.$set(this.props())
  }
}
