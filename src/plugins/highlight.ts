import {regexPlugin} from './plugin-helper'

export const highlightPlugin = regexPlugin(/==([^=]+)==/, match => {
  return `<mark>${match[1]}</mark>`
})
