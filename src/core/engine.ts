import { createHash, randomBytes } from 'node:crypto'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import path from 'node:path'

export type ActionStatus = 'open' | 'done' | 'blocked' | 'dropped'

export interface ActionItem {
  actionId: string
  series: string
  title: string
  owner: string
  dueDate: string
  status: ActionStatus
  firstSeenMeeting: string
  lastSeenMeeting: string
  reassignedFrom?: string
  slippedCount: number
}

interface LedgerFile {
  schemaVersion: 1
  aliases: Record<string, string>
  items: Record<string, ActionItem>
  meetings: Array<{ series: string; meetingDate: string; actionIds: string[] }>
}

async function atomicWrite(targetPath: string, content: string): Promise<void> {
  await mkdir(path.dirname(targetPath), { recursive: true, mode: 0o700 })
  const tmp = `${targetPath}.${process.pid}.${randomBytes(4).toString('hex')}.tmp`
  await writeFile(tmp, content, { encoding: 'utf8', mode: 0o600 })
  await rename(tmp, targetPath)
}

export class ActionLedgerStore {
  private readonly storePath: string

  constructor(baseDir: string) {
    this.storePath = path.join(path.resolve(baseDir), 'action-ledger.json')
  }

  async load(): Promise<LedgerFile> {
    try {
      const raw = await readFile(this.storePath, 'utf8')
      const parsed = JSON.parse(raw) as Partial<LedgerFile>
      if (parsed.schemaVersion === 1) {
        return { schemaVersion: 1, aliases: parsed.aliases ?? {}, items: parsed.items ?? {}, meetings: parsed.meetings ?? [] }
      }
    } catch {
      // Fresh ledger.
    }
    return { schemaVersion: 1, aliases: {}, items: {}, meetings: [] }
  }

  async save(data: LedgerFile): Promise<void> {
    await atomicWrite(this.storePath, JSON.stringify(data, null, 2))
  }

  private normalizeOwner(raw: string, aliases: Record<string, string>): string {
    const clean = raw.trim().replace(/^@/, '')
    return aliases[clean.toLowerCase()] ?? clean
  }

  async registerAliases(aliasMap: Record<string, string>): Promise<void> {
    const data = await this.load()
    for (const [alias, canonical] of Object.entries(aliasMap)) {
      data.aliases[alias.trim().replace(/^@/, '').toLowerCase()] = canonical.trim()
    }
    await this.save(data)
  }

  async ingestMinutes(params: {
    series: string
    meetingDate: string
    items: Array<{ title: string; owner: string; dueDate: string; status?: ActionStatus }>
  }): Promise<{ added: number; updated: number; reassigned: string[]; slipped: string[] }> {
    const data = await this.load()
    let added = 0
    let updated = 0
    const reassigned: string[] = []
    const slipped: string[] = []
    const meetingActionIds: string[] = []

    for (const raw of params.items) {
      const normTitle = raw.title.trim()
      const owner = this.normalizeOwner(raw.owner, data.aliases)
      const actionId = `act_${createHash('sha256').update(`${params.series}|${normTitle.toLowerCase()}`).digest('hex').slice(0, 12)}`
      meetingActionIds.push(actionId)

      const existing = data.items[actionId]
      if (!existing) {
        data.items[actionId] = {
          actionId,
          series: params.series,
          title: normTitle,
          owner,
          dueDate: raw.dueDate.trim().slice(0, 10),
          status: raw.status ?? 'open',
          firstSeenMeeting: params.meetingDate,
          lastSeenMeeting: params.meetingDate,
          slippedCount: 0,
        }
        added += 1
      } else {
        if (existing.owner !== owner) {
          reassigned.push(`${normTitle}: ${existing.owner} -> ${owner}`)
          existing.reassignedFrom = existing.owner
          existing.owner = owner
        }
        const newDue = raw.dueDate.trim().slice(0, 10)
        if (newDue > existing.dueDate) {
          existing.slippedCount += 1
          slipped.push(`${normTitle}: ${existing.dueDate} -> ${newDue} (slipped ${existing.slippedCount}x)`)
          existing.dueDate = newDue
        }
        if (raw.status) existing.status = raw.status
        existing.lastSeenMeeting = params.meetingDate
        updated += 1
      }
    }

    data.meetings.push({ series: params.series, meetingDate: params.meetingDate, actionIds: meetingActionIds })
    await this.save(data)
    return { added, updated, reassigned, slipped }
  }

  async diffPrevious(series: string): Promise<{ closed: string[]; stillOpen: string[]; reassigned: string[]; chronicSlipped: string[] }> {
    const data = await this.load()
    const list = Object.values(data.items).filter((i) => i.series === series)
    return {
      closed: list.filter((i) => i.status === 'done').map((i) => `${i.title} (${i.owner})`),
      stillOpen: list.filter((i) => i.status === 'open' || i.status === 'blocked').map((i) => `${i.title} (${i.owner}, due ${i.dueDate})`),
      reassigned: list.filter((i) => i.reassignedFrom).map((i) => `${i.title}: ${i.reassignedFrom} -> ${i.owner}`),
      chronicSlipped: list.filter((i) => i.slippedCount >= 1).map((i) => `${i.title} (slipped ${i.slippedCount}x, due ${i.dueDate})`),
    }
  }

  async listOverdue(asOfDate: string, series?: string): Promise<ActionItem[]> {
    const data = await this.load()
    return Object.values(data.items)
      .filter((i) => (!series || i.series === series) && (i.status === 'open' || i.status === 'blocked') && i.dueDate < asOfDate)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
  }

  async updateStatus(actionId: string, status: ActionStatus): Promise<ActionItem> {
    const data = await this.load()
    const item = data.items[actionId]
    if (!item) throw new Error(`Action item not found: ${actionId}`)
    item.status = status
    await this.save(data)
    return item
  }
}
