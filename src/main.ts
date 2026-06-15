import {Plugin} from 'obsidian'

import {DECISION_VIEW_TYPE} from './constants'
import {
  DEFAULT_SETTINGS,
  DecisionSettings,
  DecisionSettingTab,
} from './settings'
import DecisionListView from './view'

export default class DecisionPlugin extends Plugin {
  private settings: DecisionSettings

  get view() {
    return this.app.workspace.getLeavesOfType(DECISION_VIEW_TYPE)[0]
      ?.view as DecisionListView
  }

  async onload() {
    await this.loadSettings()

    this.addSettingTab(new DecisionSettingTab(this.app, this))
    this.addCommand({
      id: 'show-decision-view',
      name: 'Show Decision Tracker Pane',
      callback: () => {
        const workspace = this.app.workspace
        const views = workspace.getLeavesOfType(DECISION_VIEW_TYPE)
        if (views.length === 0) {
          workspace
            .getRightLeaf(false)
            .setViewState({
              type: DECISION_VIEW_TYPE,
              active: true,
            })
            .then(() => {
              const leaf = workspace.getLeavesOfType(DECISION_VIEW_TYPE)[0]
              workspace.revealLeaf(leaf)
              workspace.setActiveLeaf(leaf, true, true)
            })
        } else {
          views[0].setViewState({
            active: true,
            type: DECISION_VIEW_TYPE,
          })
          workspace.revealLeaf(views[0])
          workspace.setActiveLeaf(views[0], true, true)
        }
      },
    })
    this.addCommand({
      id: 'refresh-decision-view',
      name: 'Refresh Decision Tracker',
      callback: () => {
        this.view.refresh()
      },
    })
    this.registerView(DECISION_VIEW_TYPE, leaf => {
      return new DecisionListView(leaf, this)
    })

    if (this.app.workspace.layoutReady) this.initLeaf()
    else this.app.workspace.onLayoutReady(() => this.initLeaf())
  }

  initLeaf(): void {
    if (this.app.workspace.getLeavesOfType(DECISION_VIEW_TYPE).length) return

    this.app.workspace.getRightLeaf(false).setViewState({
      type: DECISION_VIEW_TYPE,
      active: true,
    })
  }

  async onunload() {
    this.app.workspace.getLeavesOfType(DECISION_VIEW_TYPE)[0]?.detach()
  }

  async loadSettings() {
    const loadedData = await this.loadData()
    this.settings = {...DEFAULT_SETTINGS, ...loadedData}
  }

  async updateSettings(updates: Partial<DecisionSettings>) {
    Object.assign(this.settings, updates)
    await this.saveData(this.settings)
    const onlyRepaintWhenChanges = ['autoRefresh', 'lookAndFeel', '_collapsedSections']
    const onlyReGroupWhenChanges = [
      'subGroups',
      'groupBy',
      'sortDirectionGroups',
      'sortDirectionSubGroups',
      'sortDirectionItems',
    ]
    if (onlyRepaintWhenChanges.includes(Object.keys(updates)[0])) this.view.rerender()
    else this.view.refresh(!onlyReGroupWhenChanges.includes(Object.keys(updates)[0]))
  }

  getSettingValue<K extends keyof DecisionSettings>(setting: K): DecisionSettings[K] {
    return this.settings[setting]
  }
}
