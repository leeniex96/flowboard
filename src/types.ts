export type ColumnId = 'todo' | 'in-progress' | 'in-review' | 'done'
export type Priority = 'High' | 'Medium' | 'Low'

export interface CardData {
  id: string
  boardId: string
  title: string
  description: string
  assignee: string
  priority: Priority
  dueDate: string
  column: ColumnId
}

export interface BoardData {
  id: string
  name: string
  createdAt: string
}

export const COLUMNS: { id: ColumnId; label: string }[] = [
  { id: 'todo', label: 'To Do' },
  { id: 'in-progress', label: 'In Progress' },
  { id: 'in-review', label: 'In Review' },
  { id: 'done', label: 'Done' },
]

export const PRIORITIES: Priority[] = ['High', 'Medium', 'Low']

/** Values the card modal edits. */
export type CardValues = Pick<CardData, 'title' | 'description' | 'assignee' | 'priority' | 'dueDate' | 'column'>
