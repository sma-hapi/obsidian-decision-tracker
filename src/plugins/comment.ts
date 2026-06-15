import {regexPlugin} from './plugin-helper'

export const commentPlugin = regexPlugin(/%%([^%]+)%%/, () => '')
