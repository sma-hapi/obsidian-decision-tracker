import {regexPlugin} from './plugin-helper'

export const tagPlugin = regexPlugin(/\#([^\s]+)/, (match: string[]) => {
  const [full, tag] = match
  return `<span data-tag="${tag}" data-type="tag">${full}</span>`
})
