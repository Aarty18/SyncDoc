import { useEditorState } from '@tiptap/react'
import Icon from './Icon'

const GROUPS = [
  [
    { icon: 'h1', label: 'Heading 1', run: (c) => c.toggleHeading({ level: 1 }), active: (e) => e.isActive('heading', { level: 1 }) },
    { icon: 'h2', label: 'Heading 2', run: (c) => c.toggleHeading({ level: 2 }), active: (e) => e.isActive('heading', { level: 2 }) },
  ],
  [
    { icon: 'bold', label: 'Bold', run: (c) => c.toggleBold(), active: (e) => e.isActive('bold') },
    { icon: 'italic', label: 'Italic', run: (c) => c.toggleItalic(), active: (e) => e.isActive('italic') },
    { icon: 'underline', label: 'Underline', run: (c) => c.toggleUnderline(), active: (e) => e.isActive('underline') },
    { icon: 'strike', label: 'Strikethrough', run: (c) => c.toggleStrike(), active: (e) => e.isActive('strike') },
    { icon: 'highlight', label: 'Highlight', run: (c) => c.toggleHighlight(), active: (e) => e.isActive('highlight') },
    { icon: 'code', label: 'Code', run: (c) => c.toggleCode(), active: (e) => e.isActive('code') },
  ],
  [
    { icon: 'list', label: 'Bullet list', run: (c) => c.toggleBulletList(), active: (e) => e.isActive('bulletList') },
    { icon: 'ordered', label: 'Numbered list', run: (c) => c.toggleOrderedList(), active: (e) => e.isActive('orderedList') },
    { icon: 'quote', label: 'Quote', run: (c) => c.toggleBlockquote(), active: (e) => e.isActive('blockquote') },
  ],
  [
    { icon: 'undo', label: 'Undo', run: (c) => c.undo(), active: () => false },
    { icon: 'redo', label: 'Redo', run: (c) => c.redo(), active: () => false },
  ],
]

export default function Toolbar({ editor }) {
  // Re-render only when the formatting under the cursor changes.
  const activeKey = useEditorState({
    editor,
    selector: ({ editor: e }) =>
      GROUPS.flat()
        .map((b) => (b.active(e) ? '1' : '0'))
        .join(''),
  })

  const offsets = GROUPS.map((_, gi) => GROUPS.slice(0, gi).reduce((n, g) => n + g.length, 0))
  return (
    <div className="toolbar" role="toolbar" aria-label="Text formatting">
      {GROUPS.map((group, gi) => (
        <div className="tool-group" key={gi}>
          {group.map((b, bi) => {
            const on = activeKey[offsets[gi] + bi] === '1'
            return (
              <button
                key={b.label}
                type="button"
                className={'tool-btn' + (on ? ' on' : '')}
                aria-label={b.label}
                aria-pressed={on}
                title={b.label}
                onMouseDown={(ev) => ev.preventDefault()}
                onClick={() => b.run(editor.chain().focus()).run()}
              >
                <Icon name={b.icon} size={17} />
              </button>
            )
          })}
        </div>
      ))}
    </div>
  )
}
