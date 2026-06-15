import {classifyString, sortGenericItemsInplace} from './helpers'

import type {
  DecisionItem,
  DecisionGroup,
  GroupByType,
  SortDirection,
} from 'src/_types'

export const groupDecisions = (
  items: DecisionItem[],
  groupBy: GroupByType,
  sortGroups: SortDirection,
  sortItems: SortDirection,
  subGroups: boolean,
  subGroupSort: SortDirection,
): DecisionGroup[] => {
  const groups: DecisionGroup[] = []
  for (const item of items) {
    const itemKey =
      groupBy === 'page'
        ? item.filePath
        : `#${[item.mainTag, item.subTag].filter(e => e != null).join('/')}`
    let group = groups.find(g => g.id === itemKey)
    if (!group) {
      const newGroup: DecisionGroup = {
        id: itemKey,
        sortName: '',
        className: '',
        type: groupBy,
        items: [],
        oldestItem: Infinity,
        newestItem: 0,
      }

      if (newGroup.type === 'page') {
        newGroup.pageName = item.fileLabel
        newGroup.sortName = item.fileLabel
        newGroup.className = classifyString(item.fileLabel)
      } else if (newGroup.type === 'tag') {
        newGroup.mainTag = item.mainTag
        newGroup.subTags = item.subTag
        newGroup.sortName = item.mainTag + (item.subTag ?? '0')
        newGroup.className = classifyString(
          (newGroup.mainTag ?? '') + (newGroup.subTags ?? ''),
        )
      }
      groups.push(newGroup)
      group = newGroup
    }
    if (group.newestItem < item.fileCreatedTs) group.newestItem = item.fileCreatedTs
    if (group.oldestItem > item.fileCreatedTs) group.oldestItem = item.fileCreatedTs

    group.items.push(item)
  }

  const nonEmptyGroups = groups.filter(g => g.items.length > 0)

  sortGenericItemsInplace(
    nonEmptyGroups,
    sortGroups,
    'sortName',
    sortGroups === 'new->old' ? 'newestItem' : 'oldestItem',
  )

  if (!subGroups)
    for (const g of groups)
      sortGenericItemsInplace(
        g.items,
        sortItems,
        'originalText',
        'fileCreatedTs',
      )
  else
    for (const g of nonEmptyGroups)
      g.groups = groupDecisions(
        g.items,
        groupBy === 'page' ? 'tag' : 'page',
        subGroupSort,
        sortItems,
        false,
        null,
      )

  return nonEmptyGroups
}
