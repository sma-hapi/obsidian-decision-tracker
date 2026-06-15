import MD from 'markdown-it'
import minimatch from 'minimatch'

import {commentPlugin} from '../plugins/comment'
import {highlightPlugin} from '../plugins/highlight'
import {linkPlugin} from '../plugins/link'
import {tagPlugin} from '../plugins/tag'
import {
  getAllLinesFromFile,
  getAllTagsFromMetadata,
  getFileLabelFromName,
  getFrontmatterTags,
  getTagMeta,
  mapLinkMeta,
  removeTagFromText,
  retrieveTag,
} from './helpers'

import type {
  LinkCache,
  MetadataCache,
  TagCache,
  TFile,
  Vault,
} from 'obsidian'
import type {DecisionItem, FileInfo, TagMeta} from 'src/_types'

export const parseDecisions = async (
  files: TFile[],
  decisionTags: string[],
  cache: MetadataCache,
  vault: Vault,
  includeFiles: string,
  showAllDecisions: boolean,
  lastRerender: number,
): Promise<Map<TFile, DecisionItem[]>> => {
  const includePattern = includeFiles.trim()
    ? includeFiles.trim().split('\n')
    : ['**/*']
  const filesWithCache = await Promise.all(
    files
      .filter(file => {
        if (file.stat.mtime < lastRerender) return false
        if (!includePattern.some(p => minimatch(file.path, p))) return false
        if (decisionTags.length === 1 && decisionTags[0] === '*') return true
        const fileCache = cache.getFileCache(file)
        const allTags = getAllTagsFromMetadata(fileCache)
        const tagsOnPage = allTags.filter(tag =>
          decisionTags.includes(retrieveTag(getTagMeta(tag)).toLowerCase()),
        )
        return tagsOnPage.length > 0
      })
      .map<Promise<FileInfo>>(async file => {
        const fileCache = cache.getFileCache(file)
        const tagsOnPage =
          fileCache?.tags?.filter(e =>
            decisionTags.includes(retrieveTag(getTagMeta(e.tag)).toLowerCase()),
          ) ?? []
        const frontMatterTags = getFrontmatterTags(fileCache, decisionTags)
        const hasFrontMatterTag = frontMatterTags.length > 0
        const parseEntireFile =
          decisionTags[0] === '*' || hasFrontMatterTag || showAllDecisions
        const content = await vault.cachedRead(file)
        return {
          content,
          cache: fileCache,
          validTags: tagsOnPage.map(e => ({
            ...e,
            tag: e.tag.toLowerCase(),
          })),
          file,
          parseEntireFile,
          frontmatterTag: decisionTags.length ? frontMatterTags[0] : undefined,
        }
      }),
  )

  const decisionsForUpdatedFiles = new Map<TFile, DecisionItem[]>()
  for (const fileInfo of filesWithCache) {
    const decisions = findAllDecisionsInFile(fileInfo)
    decisionsForUpdatedFiles.set(fileInfo.file, dedupeDecisions(decisions))
  }

  return decisionsForUpdatedFiles
}

const dedupeDecisions = (items: DecisionItem[]) => {
  const seen = new Set<string>()
  return items.filter(item => {
    const key = `${item.filePath}:${item.line}:${item.originalText}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

const findAllDecisionsInFile = (file: FileInfo): DecisionItem[] => {
  if (!file.content) return []

  if (!file.parseEntireFile)
    return file.validTags.flatMap(tag => findDecisionFromTagBlock(file, tag))

  const fileLines = getAllLinesFromFile(file.content)
  const links = collectLinks(file)
  const tagMeta = file.frontmatterTag ? getTagMeta(file.frontmatterTag) : undefined

  const decisions: DecisionItem[] = []
  for (let i = 0; i < fileLines.length; i++) {
    const line = fileLines[i]
    if (line.length === 0) continue
    const extracted = extractBlockAtLine(fileLines, i)
    if (!extracted) continue
    if (!containsDecisionTag(extracted.text, file.validTags.map(t => t.tag), tagMeta?.main))
      continue
    decisions.push(formDecision(extracted.text, file, links, extracted.start, tagMeta))
    i = extracted.end
  }

  return decisions
}

const findDecisionFromTagBlock = (file: FileInfo, tag: TagCache) => {
  if (!file.content) return []
  const fileLines = getAllLinesFromFile(file.content)
  const links = collectLinks(file)
  const tagMeta = getTagMeta(tag.tag)
  const extracted = extractBlockAtLine(fileLines, tag.position.start.line)
  if (!extracted) return []
  return [formDecision(extracted.text, file, links, extracted.start, tagMeta)]
}

const collectLinks = (file: FileInfo) => {
  const links: LinkCache[] = []
  if (file.cache?.links) links.push(...file.cache.links)
  if (file.cache?.embeds) links.push(...file.cache.embeds)
  return links
}

const isBlank = (line: string) => line.trim().length === 0
const isBullet = (line: string) => /^(\s*)([-*]|\d+\.)\s+/.test(line)
const indentation = (line: string) => line.match(/^\s*/)?.[0].length ?? 0

const extractBlockAtLine = (lines: string[], lineIndex: number) => {
  const line = lines[lineIndex]
  if (!line || isBlank(line)) return null

  if (isBullet(line)) {
    const baseIndent = indentation(line)
    let start = lineIndex
    let end = lineIndex
    while (start > 0) {
      const prev = lines[start - 1]
      if (isBlank(prev)) break
      if (!isBullet(prev)) break
      if (indentation(prev) !== baseIndent) break
      start--
    }
    while (end + 1 < lines.length) {
      const next = lines[end + 1]
      if (isBlank(next)) break
      if (isBullet(next) && indentation(next) <= baseIndent) break
      end++
    }
    const text = lines.slice(start, end + 1).join('\n').trim()
    return {start, end, text}
  }

  let start = lineIndex
  let end = lineIndex
  while (start > 0 && !isBlank(lines[start - 1])) start--
  while (end + 1 < lines.length && !isBlank(lines[end + 1])) end++
  const text = lines.slice(start, end + 1).join('\n').trim()
  return {start, end, text}
}

const containsDecisionTag = (
  text: string,
  blockTags: string[],
  frontmatterTag?: string,
) => {
  const lower = text.toLowerCase()
  if (frontmatterTag) return true
  return blockTags.some(tag => lower.includes(tag.toLowerCase()))
}

const formDecision = (
  text: string,
  file: FileInfo,
  links: LinkCache[],
  lineNum: number,
  tagMeta?: TagMeta,
): DecisionItem => {
  const relevantLinks = links
    .filter(link => link.position.start.line >= lineNum)
    .map(link => ({filePath: link.link, linkName: link.displayText}))
  const linkMap = mapLinkMeta(relevantLinks)
  const stripped = removeTagFromText(text, tagMeta?.main)
  const md = new MD()
    .use(commentPlugin)
    .use(linkPlugin(linkMap))
    .use(tagPlugin)
    .use(highlightPlugin)
  return {
    mainTag: tagMeta?.main,
    subTag: tagMeta?.sub,
    filePath: file.file.path,
    fileName: file.file.name,
    fileLabel: getFileLabelFromName(file.file.name),
    fileCreatedTs: file.file.stat.ctime,
    rawHTML: md.render(stripped),
    line: lineNum,
    fileInfo: file,
    originalText: stripped,
  }
}
