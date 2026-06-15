import {App, PluginSettingTab, Setting} from 'obsidian'

import type DecisionPlugin from './main'
import type {GroupByType, LookAndFeel, SortDirection} from './_types'

export interface DecisionSettings {
  decisionTagName: string
  showAllDecisions: boolean
  showOnlyActiveFile: boolean
  autoRefresh: boolean
  groupBy: GroupByType
  subGroups: boolean
  sortDirectionItems: SortDirection
  sortDirectionGroups: SortDirection
  sortDirectionSubGroups: SortDirection
  includeFiles: string
  lookAndFeel: LookAndFeel
  _collapsedSections: string[]
  _hiddenTags: string[]
}

export const DEFAULT_SETTINGS: DecisionSettings = {
  decisionTagName: 'decision',
  showAllDecisions: false,
  showOnlyActiveFile: false,
  autoRefresh: true,
  subGroups: false,
  groupBy: 'page',
  sortDirectionItems: 'new->old',
  sortDirectionGroups: 'new->old',
  sortDirectionSubGroups: 'new->old',
  includeFiles: '',
  lookAndFeel: 'classic',
  _collapsedSections: [],
  _hiddenTags: [],
}

export class DecisionSettingTab extends PluginSettingTab {
  constructor(
    app: App,
    private plugin: DecisionPlugin,
  ) {
    super(app, plugin)
  }

  display(): void {
    this.containerEl.empty()
    this.containerEl.createEl('h3', {
      text: 'Decision Tracker Settings',
    })
    this.buildSettings()
  }

  private buildSettings() {
    new Setting(this.containerEl).setName('General')

    new Setting(this.containerEl)
      .setName('Tag name')
      .setDesc(
        'e.g. "decision" will match #decision. You may add multiple tags separated by a newline. Leave empty to capture all tagged paragraphs.',
      )
      .addTextArea(text =>
        text
          .setPlaceholder('decision')
          .setValue(this.plugin.getSettingValue('decisionTagName'))
          .onChange(async value => {
            await this.plugin.updateSettings({
              decisionTagName: value,
            })
          }),
      )

    new Setting(this.containerEl)
      .setName('Show all tagged paragraphs in file?')
      .setDesc(
        'Show all extracted entries in a file if a matching tag is present anywhere, or only entries attached to matching tag blocks. Only has an effect if Tag Name is not empty.',
      )
      .addToggle(toggle => {
        toggle.setValue(this.plugin.getSettingValue('showAllDecisions'))
        toggle.onChange(async value => {
          await this.plugin.updateSettings({showAllDecisions: value})
        })
      })

    new Setting(this.containerEl)
      .setName('Show only in currently active file?')
      .setDesc('Show only decisions present in currently active file?')
      .addToggle(toggle => {
        toggle.setValue(this.plugin.getSettingValue('showOnlyActiveFile'))
        toggle.onChange(async value => {
          await this.plugin.updateSettings({showOnlyActiveFile: value})
        })
      })

    new Setting(this.containerEl).setName('Grouping & Sorting')

    new Setting(this.containerEl).setName('Group By').addDropdown(dropdown => {
      dropdown.addOption('page', 'Page')
      dropdown.addOption('tag', 'Tag')
      dropdown.setValue(this.plugin.getSettingValue('groupBy'))
      dropdown.onChange(async (value: GroupByType) => {
        await this.plugin.updateSettings({groupBy: value})
      })
    })

    new Setting(this.containerEl)
      .setName('Item Sort')
      .addDropdown(dropdown => {
        dropdown.addOption('a->z', 'A -> Z')
        dropdown.addOption('z->a', 'Z -> A')
        dropdown.addOption('new->old', 'New -> Old')
        dropdown.addOption('old->new', 'Old -> New')
        dropdown.setValue(this.plugin.getSettingValue('sortDirectionItems'))
        dropdown.onChange(async (value: SortDirection) => {
          await this.plugin.updateSettings({
            sortDirectionItems: value,
          })
        })
      })
      .setDesc(
        'Time sorts are based on last time the file for a particular item was edited',
      )

    new Setting(this.containerEl)
      .setName('Group Sort')
      .addDropdown(dropdown => {
        dropdown.addOption('a->z', 'A -> Z')
        dropdown.addOption('z->a', 'Z -> A')
        dropdown.addOption('new->old', 'New -> Old')
        dropdown.addOption('old->new', 'Old -> New')
        dropdown.setValue(this.plugin.getSettingValue('sortDirectionGroups'))
        dropdown.onChange(async (value: SortDirection) => {
          await this.plugin.updateSettings({
            sortDirectionGroups: value,
          })
        })
      })
      .setDesc(
        'Time sorts are based on last time the file for the newest or oldest item in a group was edited',
      )

    new Setting(this.containerEl).setName('Styling')

    new Setting(this.containerEl)
      .setName('Look and Feel')
      .addDropdown(dropdown => {
        dropdown.addOption('classic', 'Classic')
        dropdown.addOption('compact', 'Compact')
        dropdown.setValue(this.plugin.getSettingValue('lookAndFeel'))
        dropdown.onChange(async (value: LookAndFeel) => {
          await this.plugin.updateSettings({lookAndFeel: value})
        })
      })

    new Setting(this.containerEl).setName('Advanced')

    new Setting(this.containerEl)
      .setName('Include Files')
      .setDesc(
        'Include all files that match this glob pattern. Leave empty to check all files.',
      )
      .setTooltip('**/*')
      .addText(text =>
        text
          .setValue(this.plugin.getSettingValue('includeFiles'))
          .onChange(async value => {
            await this.plugin.updateSettings({
              includeFiles: value,
            })
          }),
      )

    new Setting(this.containerEl)
      .setName('Auto Refresh List?')
      .addToggle(toggle => {
        toggle.setValue(this.plugin.getSettingValue('autoRefresh'))
        toggle.onChange(async value => {
          await this.plugin.updateSettings({autoRefresh: value})
        })
      })
      .setDesc(
        'Recommended to leave this on unless you experience performance issues due to a large vault. You can then reload manually using the refresh command.',
      )
  }
}
